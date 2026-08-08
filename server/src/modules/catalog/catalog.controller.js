const asyncHandler = require('../../shared/asyncHandler');
const service = require('./catalog.service');

const listProducts = asyncHandler(async (req, res) => res.json({ success: true, ...(await service.listProducts(req.query)) }));
const listFamilies = asyncHandler(async (_req, res) => res.json({ success: true, families: await service.listFamilies() }));
const getProduct = asyncHandler(async (req, res) => {
  const product = await service.getProduct(req.params.slugOrId);
  res.json({ success: true, product, related: await service.relatedProducts(product) });
});

module.exports = { listProducts, listFamilies, getProduct };
