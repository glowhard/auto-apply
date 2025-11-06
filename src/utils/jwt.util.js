const jwt = require('jsonwebtoken');
const { logger } = require('./logger');

/**
 * Generates a JWT token
 * @param {Object} payload - Token payload
 * @param {string} secret - JWT secret key
 * @param {string} expiresIn - Token expiration time
 * @returns {string} - Generated JWT token
 */
const generateToken = (payload, secret, expiresIn) => {
  try {
    return jwt.sign(payload, secret, { expiresIn });
  } catch (error) {
    logger.error('error in generateToken:', error);
    throw error;
  }
};

module.exports = {
  generateToken,
};
