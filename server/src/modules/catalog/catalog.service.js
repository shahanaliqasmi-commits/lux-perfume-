const Product = require('./product.model');
const FragranceFamily = require('./family.model');
const AppError = require('../../shared/AppError');

const sortMap = {
  featured: { featured: -1, ratingAverage: -1, createdAt: -1 },
  priceAsc: { price: 1, name: 1 },
  priceDesc: { price: -1, name: 1 },
  rating: { ratingAverage: -1, ratingCount: -1 },
  newest: { createdAt: -1 },
  name: { name: 1 }
};

async function listProducts(query) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(24, Math.max(1, Number(query.limit || 8)));
  const filter = { active: true };
  if (query.featured === 'true') filter.featured = true;
  if (query.inStock === 'true') filter.stock = { $gt: 0 };
  if (query.gender) filter.gender = query.gender;
  if (query.intensity) filter.intensity = query.intensity;
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }
  if (query.family) {
    const family = await FragranceFamily.findOne({ slug: query.family, active: true }).select('_id');
    if (!family) return { products: [], pagination: { page, limit, total: 0, pages: 0 } };
    filter.family = family._id;
  }
  if (query.q) filter.$text = { $search: String(query.q).trim() };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('family', 'name slug image')
      .sort(sortMap[query.sort] || sortMap.featured)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter)
  ]);
  return { products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function getProduct(slugOrId) {
  const query = /^[a-f\d]{24}$/i.test(slugOrId) ? { _id: slugOrId } : { slug: slugOrId };
  const product = await Product.findOne({ ...query, active: true }).populate('family', 'name slug description image').lean();
  if (!product) throw new AppError('Perfume not found.', 404);
  return product;
}

async function listFamilies() {
  return FragranceFamily.find({ active: true }).sort({ displayOrder: 1, name: 1 }).lean();
}

async function relatedProducts(product) {
  return Product.find({ _id: { $ne: product._id }, family: product.family._id || product.family, active: true })
    .populate('family', 'name slug')
    .sort({ featured: -1, ratingAverage: -1 })
    .limit(4)
    .lean();
}

module.exports = { listProducts, getProduct, listFamilies, relatedProducts };
