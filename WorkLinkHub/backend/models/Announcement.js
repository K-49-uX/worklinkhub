const mongoose = require('mongoose');

module.exports = mongoose.model('Announcement', new mongoose.Schema({
  audience: { type: String, enum: ['resident', 'organization', 'everyone'], required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true }));
