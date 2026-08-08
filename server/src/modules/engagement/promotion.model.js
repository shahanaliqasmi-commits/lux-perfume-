const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  description: { type: String, required: true, trim: true },
  discountType: { type: String, enum: ['percentage', 'fixed', 'free-delivery'], required: true },
  discountValue: { type: Number, min: 0, default: 0 },
  maximumDiscount: { type: Number, min: 0, default: 0 },
  minimumSubtotal: { type: Number, min: 0, default: 0 },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  active: { type: Boolean, default: true, index: true },
  featured: { type: Boolean, default: false },
  productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }]
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Promotion', promotionSchema);
