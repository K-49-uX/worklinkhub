const mongoose = require('mongoose');

module.exports = mongoose.model('Report', new mongoose.Schema({
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  reason: { type: String, enum: ['asked-for-money', 'false-information', 'offensive-content', 'other'], required: true },
  details: { type: String, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['pending', 'resolved', 'dismissed'], default: 'pending', index: true },
  action: { type: String, enum: ['remove', 'suspend', 'dismiss'] },
  handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true }));
