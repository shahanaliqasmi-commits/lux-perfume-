const asyncHandler = require('../../shared/asyncHandler');
const service = require('./order.service');

const checkout = asyncHandler(async (req, res) => {
  const order = await service.checkout(req.session.userId, req.body);
  res.status(201).json({ success: true, order, message: 'Order confirmed and perfume stock updated.' });
});
const list = asyncHandler(async (req, res) => res.json({ success: true, orders: await service.listForUser(req.session.userId) }));
const detail = asyncHandler(async (req, res) => res.json({ success: true, order: await service.getForUser(req.session.userId, req.params.id) }));
const cancel = asyncHandler(async (req, res) => res.json({ success: true, order: await service.cancelByCustomer(req.session.userId, req.params.id) }));

module.exports = { checkout, list, detail, cancel };
