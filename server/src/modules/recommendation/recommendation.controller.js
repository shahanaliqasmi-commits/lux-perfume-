const asyncHandler = require('../../shared/asyncHandler');
const service = require('./recommendation.service');

const recommend = asyncHandler(async (req, res) => {
  const recommendations = await service.recommend(req.body || {});
  res.json({ success: true, recommendations });
});

module.exports = { recommend };
