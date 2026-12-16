const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  title: { type: String, required: true }, category: { type: String, enum: ['job', 'training', 'volunteer'], required: true },
  description: { type: String, required: true }, requirements: [String], howToApply: { type: String, required: true },
  location: String, deadline: Date, status: { type: String, enum: ['open', 'closed', 'removed'], default: 'open' }
}, { timestamps: true });
schema.index({ title: 'text', description: 'text' });
module.exports = mongoose.model('Opportunity', schema);
