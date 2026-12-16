const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: false, unique: true, sparse: true, lowercase: true, trim: true },
  email: { type: String, required: false, unique: true, sparse: true, lowercase: true, trim: true },
  phone: { type: String, required: false, unique: true, sparse: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['superadmin', 'organization', 'resident'], default: 'resident' },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' }
}, { timestamps: true });

userSchema.pre('validate', function () {
  if (!this.email && !this.phone) this.invalidate('email', 'An email address or phone number is required.');
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.matchPassword = function (plain) { return bcrypt.compare(plain, this.password); };

module.exports = mongoose.model('User', userSchema);
