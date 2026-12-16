const mongoose = require('mongoose');

module.exports = mongoose.model('PaymentInstructions', new mongoose.Schema({
  key: { type: String, unique: true, default: 'default' },
  method: { type: String, trim: true, maxlength: 120, default: '' },
  number: { type: String, trim: true, maxlength: 120, default: '' },
}, { timestamps: true }));
