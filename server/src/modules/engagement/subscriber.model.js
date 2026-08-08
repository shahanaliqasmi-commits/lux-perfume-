const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  active: { type: Boolean, default: true },
  source: { type: String, enum: ['home', 'offers', 'footer', 'contact'], default: 'footer' }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('NewsletterSubscriber', subscriberSchema);
