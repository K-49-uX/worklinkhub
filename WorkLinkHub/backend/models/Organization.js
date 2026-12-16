const mongoose = require('mongoose');
module.exports = mongoose.model('Organization', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  name: { type: String, required: true, trim: true }, description: String, logo: String,
  contactPhone: String, contactEmail: String, website: String, linkedin: String,
  emergencyContact: String, address: String,
  status: { type: String, enum: ['pending', 'active', 'suspended', 'rejected'], default: 'pending' },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' }, subscriptionExpiry: Date
}, { timestamps: true }));
