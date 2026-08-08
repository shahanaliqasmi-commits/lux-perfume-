const asyncHandler = require('../../shared/asyncHandler');
const service = require('./cart.service');

const getCart = asyncHandler(async (req, res) => res.json({ success: true, cart: await service.presentCart(req, req.query.promotionCode || '') }));
const addItem = asyncHandler(async (req, res) => res.status(201).json({ success: true, cart: await service.add(req, req.body.productId, req.body.quantity) }));
const updateItem = asyncHandler(async (req, res) => res.json({ success: true, cart: await service.update(req, req.params.productId, req.body.quantity) }));
const removeItem = asyncHandler(async (req, res) => res.json({ success: true, cart: await service.remove(req, req.params.productId) }));
const clearCart = asyncHandler(async (req, res) => res.json({ success: true, cart: await service.clear(req) }));

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
