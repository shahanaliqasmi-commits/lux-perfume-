const Product = require('../catalog/product.model');
const FragranceFamily = require('../catalog/family.model');

const { scoreProduct } = require('./recommendation.scoring');

async function recommend(answers) {
  const family = answers.family ? await FragranceFamily.findOne({ slug: String(answers.family).toLowerCase(), active: true }).lean() : null;
  const products = await Product.find({ active: true, stock: { $gt: 0 } }).populate('family', 'name slug').lean();
  return products
    .map((product) => ({ product, ...scoreProduct(product, answers, family?._id) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ product, score, reasons }, index) => ({
      rank: index + 1,
      score: Math.round(score * 10) / 10,
      reason: reasons.length ? `Recommended because it ${reasons.join(', ')}.` : 'Recommended from current customer ratings and availability.',
      product
    }));
}

module.exports = { recommend, scoreProduct };
