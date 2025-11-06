const { Router } = require('express');
const { auth } = require('../middlewares/auth.middleware');
const controller = require('../controllers/auth.controller');

const router = Router();

// public routes
router.post('/signup', controller.signup);
router.post('/verify-email', controller.verifyEmail);
router.post('/resend-verification', controller.resendVerification);
router.post('/google', controller.googleLogin);
router.post('/login', controller.login);
router.post('/forgot-password', controller.forgotPassword);
router.post('/reset-password', controller.resetPassword);
router.delete('/logout', auth, controller.logout);

module.exports = router;
