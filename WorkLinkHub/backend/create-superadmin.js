require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');

async function createSuperAdmin() {
  const email = String(process.env.SUPERADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD before running this command.');
  }
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required.');
  }

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });

  const existing = await User.findOne({ email }).select('+password');

  if (existing) {
    existing.name = existing.name || 'WorkLinkHub Super Admin';
    existing.password = password;
    existing.role = 'superadmin';
    existing.status = 'active';
    await existing.save();
    console.log(`Super-admin account created or promoted for ${email}.`);
  } else {
    await User.create({
      name: 'WorkLinkHub Super Admin',
      email,
      password,
      role: 'superadmin',
      status: 'active'
    });
    console.log(`Super-admin account created for ${email}.`);
  }
}

createSuperAdmin()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
