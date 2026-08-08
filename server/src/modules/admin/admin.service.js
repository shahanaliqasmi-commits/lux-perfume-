const Product = require('../catalog/product.model');
const FragranceFamily = require('../catalog/family.model');
const Order = require('../orders/order.model');
const Review = require('../engagement/review.model');
const ContactMessage = require('../engagement/contact.model');
const NewsletterSubscriber = require('../engagement/subscriber.model');
const User = require('../auth/user.model');
const orderService = require('../orders/order.service');
const AppError = require('../../shared/AppError');
const { requireFields } = require('../../shared/validators');

function normaliseProductPayload(payload) {
  requireFields(payload, ['sku', 'name', 'slug', 'family', 'brand', 'concentration', 'sizeMl', 'gender', 'price', 'stock', 'image', 'intensity', 'shortDescription', 'description']);
  return {
    sku: String(payload.sku).trim().toUpperCase(),
    name: String(payload.name).trim(),
    slug: String(payload.slug).trim().toLowerCase(),
    family: payload.family,
    brand: String(payload.brand).trim(),
    concentration: String(payload.concentration).trim(),
    sizeMl: Number(payload.sizeMl),
    gender: payload.gender,
    price: Number(payload.price),
    compareAtPrice: payload.compareAtPrice ? Number(payload.compareAtPrice) : null,
    stock: Number(payload.stock),
    lowStockThreshold: Number(payload.lowStockThreshold ?? 8),
    image: String(payload.image).trim(),
    gallery: Array.isArray(payload.gallery) ? payload.gallery.map(String) : [String(payload.image).trim()],
    featured: Boolean(payload.featured),
    active: payload.active !== false,
    intensity: payload.intensity,
    occasions: Array.isArray(payload.occasions) ? payload.occasions.map((v) => String(v).toLowerCase().trim()).filter(Boolean) : [],
    seasons: Array.isArray(payload.seasons) ? payload.seasons.map((v) => String(v).toLowerCase().trim()).filter(Boolean) : [],
    notes: {
      top: Array.isArray(payload.notes?.top) ? payload.notes.top.map(String) : [],
      heart: Array.isArray(payload.notes?.heart) ? payload.notes.heart.map(String) : [],
      base: Array.isArray(payload.notes?.base) ? payload.notes.base.map(String) : []
    },
    shortDescription: String(payload.shortDescription).trim(),
    description: String(payload.description).trim()
  };
}

async function dashboard() {
  const [users, products, orders, pendingReviews, newMessages, activeSubscribers, revenueAgg, statusAgg, bestSellers, familyInventory, lowStock] = await Promise.all([
    User.countDocuments({ role: 'customer', active: true }),
    Product.countDocuments({ active: true }),
    Order.countDocuments(),
    Review.countDocuments({ status: 'pending' }),
    ContactMessage.countDocuments({ status: 'new' }),
    NewsletterSubscriber.countDocuments({ active: true }),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$total' }, averageOrder: { $avg: '$total' } } }
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, units: { $sum: '$items.quantity' }, revenue: { $sum: '$items.lineTotal' } } },
      { $sort: { units: -1 } },
      { $limit: 5 }
    ]),
    Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: '$family', productCount: { $sum: 1 }, stockUnits: { $sum: '$stock' }, inventoryValue: { $sum: { $multiply: ['$stock', '$price'] } } } },
      { $lookup: { from: 'fragrancefamilies', localField: '_id', foreignField: '_id', as: 'family' } },
      { $unwind: '$family' },
      { $project: { _id: 0, family: '$family.name', productCount: 1, stockUnits: 1, inventoryValue: 1 } },
      { $sort: { inventoryValue: -1 } }
    ]),
    Product.find({ active: true, $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
      .select('name sku stock lowStockThreshold image')
      .sort({ stock: 1 })
      .lean()
  ]);
  return {
    totals: {
      customers: users,
      products,
      orders,
      pendingReviews,
      newMessages,
      activeSubscribers,
      revenue: Math.round((revenueAgg[0]?.revenue || 0) * 100) / 100,
      averageOrder: Math.round((revenueAgg[0]?.averageOrder || 0) * 100) / 100
    },
    ordersByStatus: statusAgg.map((row) => ({ status: row._id, count: row.count })),
    bestSellers,
    familyInventory,
    lowStock
  };
}

async function listProducts(query = {}) {
  const filter = {};
  if (query.q) filter.$text = { $search: String(query.q).trim() };
  if (query.active === 'true') filter.active = true;
  if (query.active === 'false') filter.active = false;
  return Product.find(filter).populate('family', 'name slug').sort({ updatedAt: -1 }).lean();
}

async function getProduct(id) {
  const product = await Product.findById(id).populate('family', 'name slug').lean();
  if (!product) throw new AppError('Perfume not found.', 404);
  return product;
}

async function createProduct(payload) {
  const data = normaliseProductPayload(payload);
  if (!(await FragranceFamily.exists({ _id: data.family, active: true }))) throw new AppError('Selected fragrance family does not exist.', 400);
  return Product.create(data);
}

async function updateProduct(id, payload) {
  const data = normaliseProductPayload(payload);
  if (!(await FragranceFamily.exists({ _id: data.family, active: true }))) throw new AppError('Selected fragrance family does not exist.', 400);
  const product = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!product) throw new AppError('Perfume not found.', 404);
  return product;
}

async function archiveProduct(id) {
  const product = await Product.findByIdAndUpdate(id, { active: false, featured: false }, { new: true });
  if (!product) throw new AppError('Perfume not found.', 404);
  return product;
}

async function adjustStock(id, amount, reason = '') {
  const delta = Number(amount);
  if (!Number.isInteger(delta) || delta === 0) throw new AppError('Stock adjustment must be a non-zero whole number.', 400);
  const product = await Product.findOneAndUpdate(
    { _id: id, $expr: { $gte: [{ $add: ['$stock', delta] }, 0] } },
    { $inc: { stock: delta } },
    { new: true, runValidators: true }
  );
  if (!product) throw new AppError('Stock could not be adjusted because the product was not found or the result would be negative.', 409);
  return { product, reason: String(reason || '').trim() };
}

async function listOrders(query = {}) {
  const filter = {};
  if (query.status) filter.status = query.status;
  return Order.find(filter).populate('user', 'firstName lastName email').sort({ createdAt: -1 }).lean();
}

async function orderStatus(id, status) {
  return orderService.updateStatusAsAdmin(id, status);
}

async function listReviews(status) {
  const filter = status ? { status } : {};
  return Review.find(filter).populate('user', 'firstName lastName email').populate('product', 'name slug image').sort({ createdAt: -1 }).lean();
}

async function moderateReview(id, status) {
  if (!['approved', 'rejected', 'pending'].includes(status)) throw new AppError('Invalid review status.', 400);
  const review = await Review.findByIdAndUpdate(id, { status }, { new: true });
  if (!review) throw new AppError('Review not found.', 404);
  const stats = await Review.aggregate([
    { $match: { product: review.product, status: 'approved' } },
    { $group: { _id: '$product', average: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  await Product.updateOne({ _id: review.product }, { $set: { ratingAverage: Math.round((stats[0]?.average || 0) * 10) / 10, ratingCount: stats[0]?.count || 0 } });
  return review;
}

async function deleteReview(id) {
  const review = await Review.findByIdAndDelete(id);
  if (!review) throw new AppError('Review not found.', 404);
  return review;
}

async function listMessages(status) {
  return ContactMessage.find(status ? { status } : {}).sort({ createdAt: -1 }).lean();
}

async function updateMessage(id, status) {
  if (!['new', 'in-progress', 'resolved'].includes(status)) throw new AppError('Invalid message status.', 400);
  const message = await ContactMessage.findByIdAndUpdate(id, { status }, { new: true });
  if (!message) throw new AppError('Message not found.', 404);
  return message;
}

async function listSubscribers() {
  return NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
}

module.exports = {
  dashboard, listProducts, getProduct, createProduct, updateProduct, archiveProduct, adjustStock,
  listOrders, orderStatus, listReviews, moderateReview, deleteReview, listMessages, updateMessage, listSubscribers
};
