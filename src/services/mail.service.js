const { logger } = require('../utils/logger');

/**
 * Send a verification email with OTP
 * @param {string} email - Recipient email address
 * @param {string} name - Recipient name
 * @param {string} otp - OTP code
 * @returns {Promise<Object>} - Response from email service
 */
const sendVerificationEmail = async (email, name, otp) => {
  try {
    const subject = 'Verify Your Email - Cribble';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to Cribble!</h2>
        <p>Hello ${name},</p>
        <p>Thank you for registering with Cribble. Please use the following OTP to verify your email address:</p>
        <div style="background-color: #f5f5f5; padding: 15px; text-align: center; margin: 20px 0;">
          <h1 style="margin: 0; color: #333;">${otp}</h1>
        </div>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you did not request this verification, please ignore this email.</p>
        <p>Best regards,<br>The Cribble Team</p>
      </div>
    `;

    // return await sendEmail({ to: email, name, subject, html });
  } catch (error) {
    logger.error('Failed to send verification email', { error: error.message, email });
    throw error;
  }
};

/**
 * Send a password reset email
 * @param {string} email - Recipient email address
 * @param {string} name - Recipient name
 * @param {string} resetToken - Password reset token
 * @returns {Promise<Object>} - Response from email service
 */
const sendPasswordResetEmail = async (email, name, resetToken) => {
  try {
    const subject = 'Reset Your Password - Cribble';
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>We received a request to reset your password. Click the button below to reset it:</p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${resetLink}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            Reset Password
          </a>
        </div>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>This link will expire in 1 hour.</p>
        <p>Best regards,<br>The Cribble Team</p>
      </div>
    `;

    // return await sendEmail({ to: email, name, subject, html });
  } catch (error) {
    logger.error('Failed to send password reset email', { error: error.message, email });
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};
