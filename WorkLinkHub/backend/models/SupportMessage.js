const mongoose = require('mongoose');

module.exports = mongoose.model('SupportMessage', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  contact: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  status: { type: String, enum: ['new', 'read'], default: 'new' },
}, { timestamps: true }));
