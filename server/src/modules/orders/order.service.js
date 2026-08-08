const mongoose = require('mongoose');
const Order = require('./order.model');
const Cart = require('../cart/cart.model');
const Product = require('../catalog/product.model');
const Promotion = require('../engagement/promotion.model');
const AppError = require('../../shared/AppError');
const { calculateTotals } = require('../../shared/pricing');
const { makeOrderNumber } = require('../../shared/orderNumber');
const { requireFields } = require('../../shared/validators');

async function validPromotion(code, subtotal) {
  if (!code) return null;
  const now = new Date();
  const promotion = await Promotion.findOne({
    code: String(code).trim().toUpperCase(), active: true,
    startsAt: { $lte: now }, endsAt: { $gte: now }, minimumSubtotal: { $lte: subtotal }
  }).lean();
  if (!promotion) throw new AppError('Promotion code is invalid, expired or does not meet the minimum basket value.', 400);
  return promotion;
}

async function buildOrder(userId, payload) {
  requireFields(payload, ['shippingAddress', 'paymentMethod']);
  const address = payload.shippingAddress || {};
  requireFields(address, ['fullName', 'line1', 'city', 'postcode', 'country']);
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart?.items?.length) throw new AppError('Your basket is empty.', 400);
  const products = await Product.find({ _id: { $in: cart.items.map((item) => item.product) }, active: true }).lean();
  const map = new Map(products.map((item) => [String(item._id), item]));
  const lines = cart.items.map((item) => {
    const product = map.get(String(item.product));
    if (!product) throw new AppError('A perfume in your basket is no longer available.', 409);
    if (product.stock < item.quantity) throw new AppError(`${product.name} has only ${product.stock} unit(s) available.`, 409);
    return {
      product: product._id, sku: product.sku, name: product.name, image: product.image,
      unitPrice: product.price, quantity: item.quantity,
      lineTotal: Math.round(product.price * item.quantity * 100) / 100
    };
  });
  const provisionalSubtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const promotion = await validPromotion(payload.promotionCode, provisionalSubtotal);
  const totals = calculateTotals(lines, promotion);
  return {
    orderNumber: makeOrderNumber(), user: userId, items: lines, ...totals,
    promotionCode: promotion?.code || '',
    paymentMethod: payload.paymentMethod,
    shippingAddress: {
      fullName: String(address.fullName).trim(), line1: String(address.line1).trim(),
      line2: String(address.line2 || '').trim(), city: String(address.city).trim(),
      postcode: String(address.postcode).trim(), country: String(address.country).trim()
    }
  };
}

async function createWithTransaction(orderData) {
  const session = await mongoose.startSession();
  let created;
  try {
    await session.withTransaction(async () => {
      for (const item of orderData.items) {
        const result = await Product.updateOne(
          { _id: item.product, active: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { session }
        );
        if (result.modifiedCount !== 1) throw new AppError(`${item.name} no longer has enough stock.`, 409);
      }
      [created] = await Order.create([orderData], { session });
      await Cart.updateOne({ user: orderData.user }, { $set: { items: [] } }, { session });
    });
    return created;
  } finally {
    await session.endSession();
  }
}

async function createWithCompensation(orderData) {
  const reduced = [];
  let order = null;
  try {
    for (const item of orderData.items) {
      const product = await Product.findOneAndUpdate(
        { _id: item.product, active: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!product) throw new AppError(`${item.name} no longer has enough stock.`, 409);
      reduced.push(item);
    }
    order = await Order.create(orderData);
    await Cart.updateOne({ user: orderData.user }, { $set: { items: [] } });
    return order;
  } catch (error) {
    if (!order && reduced.length) {
      await Product.bulkWrite(reduced.map((item) => ({ updateOne: { filter: { _id: item.product }, update: { $inc: { stock: item.quantity } } } })));
    }
    if (order) {
      console.error('[checkout] order saved but cart cleanup failed; returning the confirmed order to avoid duplicate checkout', error);
      return order;
    }
    throw error;
  }
}

async function checkout(userId, payload) {
  const data = await buildOrder(userId, payload);
  try {
    return await createWithTransaction(data);
  } catch (error) {
    const unsupported = /Transaction numbers are only allowed|replica set|mongos/i.test(error.message || '');
    if (!unsupported) throw error;
    return createWithCompensation(data);
  }
}

async function listForUser(userId) {
  return Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
}

async function getForUser(userId, id) {
  const order = await Order.findOne({ _id: id, user: userId }).lean();
  if (!order) throw new AppError('Order not found.', 404);
  return order;
}

async function restoreStock(order) {
  if (order.stockRestored) return;
  await Product.bulkWrite(order.items.map((item) => ({
    updateOne: { filter: { _id: item.product }, update: { $inc: { stock: item.quantity } } }
  })));
  order.stockRestored = true;
}

async function cancelByCustomer(userId, id) {
  const order = await Order.findOne({ _id: id, user: userId });
  if (!order) throw new AppError('Order not found.', 404);
  if (!['processing', 'packed'].includes(order.status)) throw new AppError('This order can no longer be cancelled online.', 409);
  await restoreStock(order);
  order.status = 'cancelled';
  await order.save();
  return order;
}

async function updateStatusAsAdmin(id, status) {
  const allowed = ['processing', 'packed', 'dispatched', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) throw new AppError('Invalid order status.', 400);
  const order = await Order.findById(id);
  if (!order) throw new AppError('Order not found.', 404);
  if (status === 'cancelled') await restoreStock(order);
  if (order.status === 'cancelled' && status !== 'cancelled') throw new AppError('A cancelled order cannot be reopened.', 409);
  order.status = status;
  await order.save();
  return order;
}

module.exports = { checkout, listForUser, getForUser, cancelByCustomer, updateStatusAsAdmin };
