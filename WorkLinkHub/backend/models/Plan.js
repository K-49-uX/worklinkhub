const mongoose = require('mongoose');
module.exports = mongoose.model('Plan', new mongoose.Schema({
  name: { type: String, unique: true, required: true }, price: { type: Number, required: true },
  durationDays: { type: Number, default: 30 }, maxActivePosts: { type: Number, required: true }
}, { timestamps: true }));
