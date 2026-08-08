const Review = require('./review.model');
const ContactMessage = require('./contact.model');
const NewsletterSubscriber = require('./subscriber.model');
const Promotion = require('./promotion.model');
const Order = require('../orders/order.model');
const Product = require('../catalog/product.model');
const AppError = require('../../shared/AppError');
const { normaliseEmail, requireFields } = require('../../shared/validators');

async function listReviews(query = {}) {
  const filter = { status: 'approved' };
  if (query.productId) filter.product = query.productId;
  return Review.find(filter)
    .populate('user', 'firstName lastName')
    .populate('product', 'name slug image')
    .sort({ verifiedPurchase: -1, createdAt: -1 })
    .limit(Math.min(50, Number(query.limit || 12)))
    .lean();
}

async function createReview(userId, payload) {
  requireFields(payload, ['productId', 'rating', 'title', 'comment']);
  const rating = Number(payload.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new AppError('Rating must be between 1 and 5.', 400);
  const product = await Product.findOne({ _id: payload.productId, active: true });
  if (!product) throw new AppError('Perfume not found.', 404);
  const verifiedPurchase = Boolean(await Order.exists({
    user: userId,
    status: { $in: ['dispatched', 'delivered'] },
    'items.product': product._id
  }));
  return Review.create({
    user: userId,
    product: product._id,
    rating,
    title: String(payload.title).trim(),
    comment: String(payload.comment).trim(),
    verifiedPurchase,
    status: 'pending'
  });
}

async function sendContact(payload) {
  requireFields(payload, ['name', 'email', 'subject', 'message']);
  return ContactMessage.create({
    name: String(payload.name).trim(),
    email: normaliseEmail(payload.email),
    subject: String(payload.subject).trim(),
    message: String(payload.message).trim()
  });
}

async function subscribe(payload) {
  const email = normaliseEmail(payload.email);
  const source = ['home', 'offers', 'footer', 'contact'].includes(payload.source) ? payload.source : 'footer';
  return NewsletterSubscriber.findOneAndUpdate(
    { email },
    { $set: { active: true, source }, $setOnInsert: { email } },
    { new: true, upsert: true }
  );
}

async function activePromotions() {
  const now = new Date();
  return Promotion.find({ active: true, startsAt: { $lte: now }, endsAt: { $gte: now } })
    .sort({ featured: -1, minimumSubtotal: 1 })
    .lean();
}

module.exports = { listReviews, createReview, sendContact, subscribe, activePromotions };
