const asyncHandler = require('../../shared/asyncHandler');
const service = require('./engagement.service');

const reviews = asyncHandler(async (req, res) => res.json({ success: true, reviews: await service.listReviews(req.query) }));
const createReview = asyncHandler(async (req, res) => res.status(201).json({ success: true, review: await service.createReview(req.session.userId, req.body), message: 'Review submitted for moderation.' }));
const contact = asyncHandler(async (req, res) => res.status(201).json({ success: true, messageRecord: await service.sendContact(req.body), message: 'Your enquiry has been saved.' }));
const subscribe = asyncHandler(async (req, res) => res.status(201).json({ success: true, subscriber: await service.subscribe(req.body), message: 'Subscription saved.' }));
const promotions = asyncHandler(async (_req, res) => res.json({ success: true, promotions: await service.activePromotions() }));

module.exports = { reviews, createReview, contact, subscribe, promotions };
