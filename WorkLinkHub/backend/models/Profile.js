const mongoose = require('mongoose');
module.exports = mongoose.model('Profile', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  skills: [String], languages: [String], bio: String, phone: String
}, { timestamps: true }));
