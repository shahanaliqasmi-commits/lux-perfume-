const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    _id: false,
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 }
  }],
  subtotal: { type: Number, required: true, min: 0 },
  discount: { type: Number, required: true, min: 0, default: 0 },
  delivery: { type: Number, required: true, min: 0, default: 0 },
  total: { type: Number, required: true, min: 0 },
  promotionCode: { type: String, uppercase: true, trim: true, default: '' },
  status: { type: String, enum: ['processing', 'packed', 'dispatched', 'delivered', 'cancelled'], default: 'processing', index: true },
  paymentMethod: { type: String, enum: ['card-demo', 'cash-on-delivery'], default: 'card-demo' },
  shippingAddress: {
    fullName: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    postcode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true }
  },
  stockRestored: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
