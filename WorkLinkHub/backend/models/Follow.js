const mongoose = require('mongoose');
const schema = new mongoose.Schema({ resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true } }, { timestamps: true });
schema.index({ resident: 1, organization: 1 }, { unique: true });
module.exports = mongoose.model('Follow', schema);
