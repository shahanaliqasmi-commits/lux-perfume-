const mongoose = require('mongoose');

const familySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  description: { type: String, required: true, trim: true },
  image: { type: String, required: true, trim: true },
  displayOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('FragranceFamily', familySchema);
