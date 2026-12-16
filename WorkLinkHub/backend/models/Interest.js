const mongoose = require('mongoose');
const schema = new mongoose.Schema({ resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true } }, { timestamps: true });
schema.index({ resident:  1, opportunity: 1 }, { unique: true });
module.exports = mongoose.model('Interest', schema);
