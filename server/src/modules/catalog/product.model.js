const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  family: { type: mongoose.Schema.Types.ObjectId, ref: 'FragranceFamily', required: true, index: true },
  brand: { type: String, required: true, trim: true },
  concentration: { type: String, required: true, trim: true },
  sizeMl: { type: Number, required: true, min: 1 },
  gender: { type: String, enum: ['Feminine', 'Masculine', 'Unisex'], required: true },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0, default: null },
  stock: { type: Number, required: true, min: 0, default: 0, index: true },
  lowStockThreshold: { type: Number, min: 0, default: 8 },
  image: { type: String, required: true, trim: true },
  gallery: [{ type: String, trim: true }],
  featured: { type: Boolean, default: false, index: true },
  active: { type: Boolean, default: true, index: true },
  intensity: { type: String, enum: ['Light', 'Soft', 'Medium', 'Bold', 'Varied'], required: true },
  occasions: [{ type: String, lowercase: true, trim: true }],
  seasons: [{ type: String, lowercase: true, trim: true }],
  notes: {
    top: [{ type: String, trim: true }],
    heart: [{ type: String, trim: true }],
    base: [{ type: String, trim: true }]
  },
  shortDescription: { type: String, required: true, trim: true, maxlength: 240 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  ratingAverage: { type: Number, min: 0, max: 5, default: 0 },
  ratingCount: { type: Number, min: 0, default: 0 }
}, { timestamps: true, versionKey: false });

productSchema.index({ name: 'text', brand: 'text', shortDescription: 'text', 'notes.top': 'text', 'notes.heart': 'text', 'notes.base': 'text' });
productSchema.index({ active: 1, family: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
