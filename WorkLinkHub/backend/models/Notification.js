const mongoose = require('mongoose');
module.exports = mongoose.model('Notification', new mongoose.Schema({
  resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true }, message: { type: String, required: true }, read: { type: Boolean, default: false }
}, { timestamps: true }));
