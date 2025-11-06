const crypto = require('crypto');

/**
 * Generates a secure random token
 * @returns {string} - 64-character secure token
 */
const generateSecureToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

module.exports = {
  generateSecureToken,
};
