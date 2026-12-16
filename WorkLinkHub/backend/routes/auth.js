const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../controllers/auth');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const name = body('name').trim().notEmpty().withMessage('Name is required');
const username = body('username').optional({ checkFalsy: true }).trim().matches(/^[a-zA-Z0-9_.-]{3,30}$/).withMessage('Username must be 3 to 30 characters and use letters, numbers, dots, underscores, or hyphens');
const email = body('email').optional({ checkFalsy: true }).isEmail().withMessage('A valid email is required');
const phone = body('phone').optional({ checkFalsy: true }).customSanitizer(value => String(value).replace(/[\s().-]/g, '')).matches(/^\+[1-9]\d{7,14}$/).withMessage('Enter a phone number with its country code, such as +254700000000.');
const password = body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters');
const oneAccountContact = body().custom((_, { req }) => {
  const hasEmail = Boolean(String(req.body.email || '').trim());
  const hasPhone = Boolean(String(req.body.phone || '').trim());
  if (hasEmail === hasPhone) throw new Error('Enter either an email address or a phone number.');
  return true;
});
router.post('/register', [name, username, email, phone, oneAccountContact, password, validate], auth.register);
router.post('/register-org', [
  name,
  username,
  email,
  phone,
  oneAccountContact,
  password,
  body('organizationName').trim().notEmpty().withMessage('Organization name is required'),
  body('contactEmail').optional({ checkFalsy: true }).isEmail().withMessage('Contact email must be valid'),
  body('website').optional({ checkFalsy: true }).isURL({ require_protocol: true, protocols: ['http', 'https'] }).withMessage('Website must be a valid http or https URL'),
  body('linkedin').optional({ checkFalsy: true }).isURL({ require_protocol: true, protocols: ['http', 'https'] }).withMessage('LinkedIn must be a valid http or https URL').bail().custom(value => /(^|\.)linkedin\.com$/i.test(new URL(value).hostname)).withMessage('LinkedIn link must use linkedin.com'),
  body('emergencyContact').optional({ checkFalsy: true }).isLength({ max: 180 }).withMessage('Emergency contact must be 180 characters or fewer'),
  validate
], auth.registerOrg);
const loginIdentifier = body('identifier').trim().notEmpty().withMessage('Email, phone, or username is required');
router.post('/login', [loginIdentifier, body('password').notEmpty().withMessage('Password is required'), validate], auth.login);
router.get('/me', authenticate, auth.me);
module.exports = router;
