const { logger } = require('../utils/logger');
const { success, error } = require('../utils/rest.util');
const service = require('../services/auth.service');

const signup = async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, password } = req.body;
    await service.signup(firstName, lastName, email, phoneNumber, password);
    success(res, {}, 201, 'signup successful');
  } catch (err) {
    logger.error('error in signup handler: ', err);
    error(res, err, err.statusCode || 500, err.message);
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;
    const { accessToken } = await service.verifyEmail(email, code);
    res.setHeader('Authorization', `Bearer ${accessToken}`);
    success(res);
  } catch (err) {
    error(res, err, err.statusCode || 500, err.message);
  }
};

const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    const { accessToken } = await service.googleLogin(idToken);
    res.setHeader('Authorization', `Bearer ${accessToken}`);
    success(res);
  } catch (err) {
    logger.error('error in googleLogin handler: ', err);
    error(res, err, err.statusCode || 500, err.message);
  }
};

const login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    const { accessToken } = await service.login(email, password, rememberMe);

    if (rememberMe) {
      res.cookie('token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
    }

    res.setHeader('Authorization', `Bearer ${accessToken}`);
    success(res);
  } catch (err) {
    logger.error('error in login handler: ', err);
    error(res, err, err.statusCode || 500, err.message);
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    await service.forgotPassword(email);
    success(res, {}, 200, 'If your email is registered, a reset link has been sent.');
  } catch (err) {
    error(res, err, err.statusCode || 500, err.message);
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, token, password } = req.body;
    await service.resetPassword(email, token, password);
    success(res, {}, 200, 'Password reset successful. You can now log in.');
  } catch (err) {
    error(res, err, err.statusCode || 500, err.message);
  }
};

const logout = async (req, res) => {
  try {
    res.removeHeader('Authorization');
    logger.info(`user ${req.user.id} logged out`);
    return success(res, {});
  } catch (err) {
    logger.error('error in logout controller: ', err);
    error(res, err, err.statusCode || 500, err.message);
  }
};

const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    await service.resendVerification(email);
    success(res, {}, 200, 'verification email sent');
  } catch (err) {
    error(res, err, err.statusCode || 500, err.message);
  }
};

module.exports = {
  signup,
  verifyEmail,
  resendVerification,
  googleLogin,
  login,
  forgotPassword,
  resetPassword,
  logout,
};
