const Cart = require('./cart.model');
const Product = require('../catalog/product.model');
const Promotion = require('../engagement/promotion.model');
const AppError = require('../../shared/AppError');
const { positiveInteger } = require('../../shared/validators');
const { calculateTotals } = require('../../shared/pricing');

function guestItems(req) {
  if (!Array.isArray(req.session.cart)) req.session.cart = [];
  return req.session.cart;
}

async function persistedItems(userId) {
  const cart = await Cart.findOne({ user: userId }).lean();
  return cart?.items || [];
}

async function rawItems(req) {
  return req.session?.userId ? persistedItems(req.session.userId) : guestItems(req);
}

async function resolvePromotion(code, subtotal) {
  if (!code) return null;
  const now = new Date();
  const promotion = await Promotion.findOne({
    code: String(code).trim().toUpperCase(),
    active: true,
    startsAt: { $lte: now },
    endsAt: { $gte: now },
    minimumSubtotal: { $lte: subtotal }
  }).lean();
  if (!promotion) throw new AppError('Promotion code is invalid, expired or does not meet the minimum basket value.', 400);
  return promotion;
}

async function presentCart(req, promotionCode = '') {
  const items = await rawItems(req);
  const ids = items.map((item) => item.product || item.productId);
  const products = await Product.find({ _id: { $in: ids }, active: true }).populate('family', 'name slug').lean();
  const productMap = new Map(products.map((product) => [String(product._id), product]));
  const lines = items.map((item) => {
    const productId = String(item.product || item.productId);
    const product = productMap.get(productId);
    if (!product) return null;
    const quantity = Number(item.quantity);
    return {
      product,
      quantity,
      lineTotal: Math.round(product.price * quantity * 100) / 100,
      stockAvailable: product.stock >= quantity
    };
  }).filter(Boolean);
  const provisionalSubtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const promotion = await resolvePromotion(promotionCode, provisionalSubtotal);
  const totals = calculateTotals(lines.map((line) => ({ unitPrice: line.product.price, quantity: line.quantity })), promotion);
  return {
    items: lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    promotion: promotion ? { code: promotion.code, name: promotion.name, description: promotion.description } : null,
    ...totals
  };
}

async function add(req, productId, requestedQuantity) {
  const quantity = positiveInteger(requestedQuantity || 1);
  const product = await Product.findOne({ _id: productId, active: true });
  if (!product) throw new AppError('The selected perfume is unavailable.', 404);
  if (product.stock < 1) throw new AppError('This perfume is currently out of stock.', 409);

  if (req.session?.userId) {
    const cart = await Cart.findOneAndUpdate({ user: req.session.userId }, { $setOnInsert: { user: req.session.userId, items: [] } }, { new: true, upsert: true });
    const line = cart.items.find((item) => String(item.product) === String(productId));
    const nextQuantity = (line?.quantity || 0) + quantity;
    if (nextQuantity > product.stock || nextQuantity > 20) throw new AppError(`Only ${Math.min(product.stock, 20)} unit(s) can be added.`, 409);
    if (line) line.quantity = nextQuantity;
    else cart.items.push({ product: productId, quantity });
    await cart.save();
  } else {
    const items = guestItems(req);
    const line = items.find((item) => String(item.productId) === String(productId));
    const nextQuantity = (line?.quantity || 0) + quantity;
    if (nextQuantity > product.stock || nextQuantity > 20) throw new AppError(`Only ${Math.min(product.stock, 20)} unit(s) can be added.`, 409);
    if (line) line.quantity = nextQuantity;
    else items.push({ productId: String(productId), quantity, addedAt: new Date().toISOString() });
  }
  return presentCart(req);
}

async function update(req, productId, requestedQuantity) {
  const quantity = positiveInteger(requestedQuantity);
  const product = await Product.findOne({ _id: productId, active: true });
  if (!product) throw new AppError('The selected perfume is unavailable.', 404);
  if (quantity > product.stock || quantity > 20) throw new AppError(`Only ${Math.min(product.stock, 20)} unit(s) are available.`, 409);

  if (req.session?.userId) {
    const cart = await Cart.findOne({ user: req.session.userId });
    const line = cart?.items.find((item) => String(item.product) === String(productId));
    if (!line) throw new AppError('This perfume is not in your basket.', 404);
    line.quantity = quantity;
    await cart.save();
  } else {
    const line = guestItems(req).find((item) => String(item.productId) === String(productId));
    if (!line) throw new AppError('This perfume is not in your basket.', 404);
    line.quantity = quantity;
  }
  return presentCart(req);
}

async function remove(req, productId) {
  if (req.session?.userId) {
    await Cart.updateOne({ user: req.session.userId }, { $pull: { items: { product: productId } } });
  } else {
    req.session.cart = guestItems(req).filter((item) => String(item.productId) !== String(productId));
  }
  return presentCart(req);
}

async function clear(req) {
  if (req.session?.userId) await Cart.updateOne({ user: req.session.userId }, { $set: { items: [] } });
  else req.session.cart = [];
  return presentCart(req);
}

async function mergeGuestCartIntoUser(req, userId) {
  const guest = Array.isArray(req.session.cart) ? req.session.cart : [];
  if (!guest.length) return;
  const cart = await Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId, items: [] } }, { new: true, upsert: true });
  const products = await Product.find({ _id: { $in: guest.map((item) => item.productId) }, active: true }).select('_id stock');
  const stockMap = new Map(products.map((item) => [String(item._id), item.stock]));
  for (const guestLine of guest) {
    const stock = stockMap.get(String(guestLine.productId));
    if (!stock) continue;
    const existing = cart.items.find((item) => String(item.product) === String(guestLine.productId));
    const merged = Math.min(20, stock, (existing?.quantity || 0) + Number(guestLine.quantity || 0));
    if (existing) existing.quantity = merged;
    else if (merged > 0) cart.items.push({ product: guestLine.productId, quantity: merged });
  }
  await cart.save();
  req.session.cart = [];
}

module.exports = { presentCart, add, update, remove, clear, mergeGuestCartIntoUser, rawItems };
