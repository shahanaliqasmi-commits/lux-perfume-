const asyncHandler = require('../../shared/asyncHandler');
const service = require('./admin.service');

const dashboard = asyncHandler(async (_req, res) => res.json({ success: true, dashboard: await service.dashboard() }));
const products = asyncHandler(async (req, res) => res.json({ success: true, products: await service.listProducts(req.query) }));
const product = asyncHandler(async (req, res) => res.json({ success: true, product: await service.getProduct(req.params.id) }));
const createProduct = asyncHandler(async (req, res) => res.status(201).json({ success: true, product: await service.createProduct(req.body) }));
const updateProduct = asyncHandler(async (req, res) => res.json({ success: true, product: await service.updateProduct(req.params.id, req.body) }));
const archiveProduct = asyncHandler(async (req, res) => res.json({ success: true, product: await service.archiveProduct(req.params.id) }));
const adjustStock = asyncHandler(async (req, res) => res.json({ success: true, ...(await service.adjustStock(req.params.id, req.body.amount, req.body.reason)) }));
const orders = asyncHandler(async (req, res) => res.json({ success: true, orders: await service.listOrders(req.query) }));
const orderStatus = asyncHandler(async (req, res) => res.json({ success: true, order: await service.orderStatus(req.params.id, req.body.status) }));
const reviews = asyncHandler(async (req, res) => res.json({ success: true, reviews: await service.listReviews(req.query.status) }));
const moderateReview = asyncHandler(async (req, res) => res.json({ success: true, review: await service.moderateReview(req.params.id, req.body.status) }));
const deleteReview = asyncHandler(async (req, res) => res.json({ success: true, review: await service.deleteReview(req.params.id) }));
const messages = asyncHandler(async (req, res) => res.json({ success: true, messages: await service.listMessages(req.query.status) }));
const updateMessage = asyncHandler(async (req, res) => res.json({ success: true, messageRecord: await service.updateMessage(req.params.id, req.body.status) }));
const subscribers = asyncHandler(async (_req, res) => res.json({ success: true, subscribers: await service.listSubscribers() }));

module.exports = { dashboard, products, product, createProduct, updateProduct, archiveProduct, adjustStock, orders, orderStatus, reviews, moderateReview, deleteReview, messages, updateMessage, subscribers };
