const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Profile = require('../models/Profile');

const publicUser = user => ({ id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, status: user.status });
const tokenFor = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const normalizedPhone = value => String(value || '').trim().replace(/[\s().-]/g, '');
const accountLookup = ({ email, phone }) => email ? { email: String(email).trim().toLowerCase() } : { phone: normalizedPhone(phone) };

exports.register = async (req, res, next) => {
  try {
    const { name, username, password } = req.body;
    const contact = accountLookup(req.body);
    if (await User.exists(contact)) return res.status(409).json({ message: `An account with this ${contact.email ? 'email' : 'phone number'} already exists` });
    let finalUsername = username ? String(username).trim().toLowerCase() : undefined;
    if (!finalUsername) {
      const base = String(name).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      finalUsername = base || 'user';
      let suffix = 1;
      while (await User.exists({ username: finalUsername })) {
        finalUsername = `${base}${suffix}`;
        suffix++;
      }
    }
    const user = await User.create({ name, username: finalUsername, ...contact, password, role: 'resident' });
    await Profile.create({ user: user._id });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (e) { next(e); }
};

exports.registerOrg = async (req, res, next) => {
  try {
    const { name, username, password, organizationName, description, contactPhone, contactEmail, website, linkedin, emergencyContact, address } = req.body;
    const contact = accountLookup(req.body);
    if (await User.exists(contact)) return res.status(409).json({ message: `An account with this ${contact.email ? 'email' : 'phone number'} already exists` });
    let finalUsername = username ? String(username).trim().toLowerCase() : undefined;
    if (!finalUsername) {
      const base = String(name).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      finalUsername = base || 'org';
      let suffix = 1;
      while (await User.exists({ username: finalUsername })) {
        finalUsername = `${base}${suffix}`;
        suffix++;
      }
    }
    const user = await User.create({ name, username: finalUsername, ...contact, password, role: 'organization' });
    const organization = await Organization.create({ user: user._id, name: organizationName, description, contactPhone, contactEmail, website, linkedin, emergencyContact, address, status: 'pending' });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user), organization: { id: organization._id, name: organization.name, status: organization.status } });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { password } = req.body;
    const identifier = String(req.body.username || req.body.identifier || req.body.email || '').trim();
    const lookup = identifier.includes('@')
      ? { email: identifier.toLowerCase() }
      : /^\+[1-9]\d{7,14}$/.test(normalizedPhone(identifier))
        ? { phone: normalizedPhone(identifier) }
        : { $or: [{ username: identifier.toLowerCase() }, { name: new RegExp(`^${identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }] };
    const user = await User.findOne(lookup).select('+password');
    if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Email/phone or password is not correct.' });
    if (user.status === 'suspended') return res.status(403).json({ message: 'This account is suspended. Please contact us.' });
    const result = { token: tokenFor(user), user: publicUser(user) };
    if (user.role === 'organization') {
      const org = await Organization.findOne({ user: user._id }).populate('plan', 'name price durationDays maxActivePosts');
      result.organization = org ? { status: org.status, plan: org.plan, expiry: org.subscriptionExpiry } : null;
    }
    res.json(result);
  } catch (e) { next(e); }
};

exports.me = async (req, res, next) => {
  try {
    const result = { user: publicUser(req.user) };
    if (req.user.role === 'organization') result.organization = await Organization.findOne({ user: req.user._id }).populate('plan', 'name price durationDays maxActivePosts');
    if (req.user.role === 'resident') result.profile = await Profile.findOne({ user: req.user._id });
    res.json(result);
  } catch (e) { next(e); }
};
