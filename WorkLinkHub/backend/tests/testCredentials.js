const crypto = require('crypto');

const makePassword = () => crypto.randomBytes(32).toString('base64url');

module.exports = {
  resident: makePassword(),
  organization: makePassword(),
  admin: makePassword(),
  incorrect: makePassword(),
};
