require('dotenv').config();
const mongoose = require('mongoose');

async function migratePhoneAuthIndexes() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required.');
  await mongoose.connect(process.env.MONGO_URI);

  const users = mongoose.connection.collection('users');
  const indexes = await users.indexes();
  const emailIndex = indexes.find(index => index.key?.email === 1);

  // Existing accounts all have email. Replace the old non-sparse unique index
  // so multiple phone-only accounts can omit email while email remains unique.
  if (emailIndex?.unique && !emailIndex.sparse && !emailIndex.partialFilterExpression) {
    await users.dropIndex(emailIndex.name);
  }

  await users.createIndex({ email: 1 }, { unique: true, sparse: true, name: 'email_1' });
  await users.createIndex({ phone: 1 }, { unique: true, sparse: true, name: 'phone_1' });
  console.log('Phone sign-in indexes are ready.');
}

migratePhoneAuthIndexes()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
