const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const User = require('../models/User');
const Plan = require('../models/Plan');
const Organization = require('../models/Organization');
const Profile = require('../models/Profile');
const testPasswords = require('./testCredentials');

let mongod;

/**
 * Connect to an in-memory MongoDB instance before all tests.
 */
async function connect() {
  // Close any existing connection (server.js auto-connects on require)
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
}

/**
 * Drop the database and close the connection after all tests.
 */
async function closeDatabase() {
  await mongoose.connection.close();
  if (mongod) await mongod.stop();
}

/**
 * Clear all collections between tests.
 */
async function clearDatabase() {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

/**
 * Seed minimal data and return auth headers for a resident, org, and admin.
 */
async function seedUsers() {
  // Create plans first
  await Plan.create([
    { name: 'Starter', price: 0, durationDays: 30, maxActivePosts: 3 },
    { name: 'Professional', price: 29, durationDays: 30, maxActivePosts: 10 },
    { name: 'Enterprise', price: 99, durationDays: 30, maxActivePosts: 50 },
  ]);

  const resident = await User.create({
    name: 'Test Resident',
    email: 'resident@test.com',
    password: testPasswords.resident,
    role: 'resident',
    status: 'active',
  });
  await Profile.create({ user: resident._id });

  const orgUser = await User.create({
    name: 'Test Org',
    email: 'org@test.com',
    password: testPasswords.organization,
    role: 'organization',
    status: 'active',
  });
  const plan = await Plan.findOne({ name: 'Starter' });
  await Organization.create({
    user: orgUser._id,
    name: 'Test Organization',
    description: 'A test organization',
    status: 'active',
    plan: plan._id,
    subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  const admin = await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: testPasswords.admin,
    role: 'superadmin',
    status: 'active',
  });

  return { resident, orgUser, admin };
}

/**
 * Get an auth token for a user by logging in via the app's logic.
 * We bypass HTTP and create the token directly using the same secret.
 */
function makeToken(user) {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'test-secret', {
    expiresIn: '7d',
  });
}

module.exports = { connect, closeDatabase, clearDatabase, seedUsers, makeToken };
