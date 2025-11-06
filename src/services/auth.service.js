const bcrypt = require('bcrypt');
const User = require('../models/user.model');
const OTP = require('../models/otp.model');
const { logger } = require('../utils/logger');
const { generateOTP, getExpiryDate } = require('../utils/otp.util');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./mail.service');
const { admin } = require('../config/firebase/firebase-admin.config');
const { isValidEmail, isValidCode } = require('../utils/validation.util');
const { capitalize } = require('../utils/string.util');
const { generateSecureToken } = require('../utils/secureToken.util');
const ResetToken = require('../models/resetToken.model');
const PendingUser = require('../models/pendingUser.model');

const signup = async (firstName, lastName, email, phoneNumber, password) => {
  try {
    // email check
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error('email already registered');
    }

    // phone check
    if (phoneNumber) {
      const existingPhone = await User.findOne({ phoneNumber });

      if (existingPhone) throw new Error('phone number already registered');
    }

    // pending verification check for this email
    const existingPending = await PendingUser.findOne({ email, isDeleted: false });

    if (existingPending) {
      // if token hasn't expired, throw error
      // if (existingPending.tokenExpiry > new Date()) {
      //   throw new Error('verification email already sent. please check your inbox');
      // }

      // if token expired, delete the pending user
      await PendingUser.updateOne({ _id: existingPending._id }, { isDeleted: true });
    }

    await PendingUser.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
    });

    // send verification email
    const otp = generateOTP();
    const expiresAt = getExpiryDate();
    await OTP.create({
      identifier: email,
      otp,
      expiresAt,
      type: 'emailVerify',
    });

    sendVerificationEmail(email, firstName, otp);
  } catch (error) {
    logger.error('error in signup service: ', error);
    throw error;
  }
};

const login = async (email, password, rememberMe) => {
  try {
    const isEmailValid = isValidEmail(email);

    if (!isEmailValid) {
      throw new Error('invalid email');
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw new Error('invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('this account is disabled');
    }

    if (!user.password) {
      throw new Error('please login with Google');
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      throw new Error('invalid email or password');
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    const expiresIn = rememberMe ? '30d' : '7d';
    const accessToken = user.generateAuthToken(expiresIn);
    return { accessToken };
  } catch (error) {
    logger.error('error in login service: ', error);
    throw error;
  }
};

const googleLogin = async (idToken) => {
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { name, picture, sub, email } = decodedToken;
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        sso: {
          google: sub,
        },
        firstName: capitalize(name.split(' ')[0]),
        lastName: capitalize(name.split(' ').at(-1)),
        email,
        name,
        picURL: picture,
        isEmailVerified: true,
        provider: 'google',
        lastLogin: new Date(),
      });
    } else {
      // Update existing user's Google SSO info
      user.sso = user.sso || {};
      user.sso.google = sub;
      user.isEmailVerified = true;
      user.name = name;

      if (picture) user.picURL = picture;

      // Check if account is active
      if (!user.isActive) {
        throw new Error('this account is disabled');
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();
    }

    const accessToken = user.generateAuthToken();
    return { accessToken };
  } catch (error) {
    logger.error('error in googleLogin service: ', error);
    throw error;
  }
};

const forgotPassword = async (email) => {
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return;
    }

    await ResetToken.deleteMany({ email, used: false });
    const token = generateSecureToken();
    const tokenHash = await bcrypt.hash(token, 10);

    await ResetToken.create({
      email,
      tokenHash,
      expiresAt: getExpiryDate(60),
      type: 'resetPassword',
    });

    sendPasswordResetEmail(email, user.firstName, token);
    logger.info(`reset token for ${email}: ${token}`);
  } catch (error) {
    logger.error('error in forgotPassword service: ', error);
    throw error;
  }
};

const resetPassword = async (email, token, newPassword) => {
  try {
    logger.info(`Starting password reset for email: ${email}`);

    const resetToken = await ResetToken.findOne({
      email,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetToken) {
      logger.error(`No valid reset token found for ${email}`);
      throw new Error('invalid or expired token');
    }

    const isValid = await bcrypt.compare(token, resetToken.tokenHash);

    if (!isValid) {
      throw new Error('invalid or expired token');
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error('user not found');
    }

    user.password = newPassword;
    await user.save();
    resetToken.used = true;
    await resetToken.save();
    logger.info(`Password successfully reset for ${email}: ${newPassword}`);
  } catch (error) {
    logger.error('error in resetPassword service: ', error);
    throw error;
  }
};

const verifyEmail = async (email, code) => {
  try {
    if (!email || !code) throw new Error('required fields are missing');

    const isEmailValid = isValidEmail(email);

    if (!isEmailValid) throw new Error('invalid email format');

    const isCodeValid = isValidCode(code);

    if (!isCodeValid) throw new Error('invalid verification code');

    const pendingUser = await PendingUser.findOne({
      email,
      isDeleted: false,
    }).select('+password');

    if (!pendingUser) {
      throw new Error('invalid email');
    }

    const otp = await OTP.findOne({
      identifier: email,
      otp: code,
      type: 'emailVerify',
      used: false,
    });

    if (!otp || otp.expiresAt < new Date()) throw new Error('invalid or expired verification code');

    const user = await User.create({
      firstName: pendingUser.firstName,
      lastName: pendingUser.lastName,
      email: pendingUser.email,
      phoneNumber: pendingUser.phoneNumber,
      password: pendingUser.password,
      isEmailVerified: true,
    });

    await PendingUser.updateOne({ _id: pendingUser._id }, { isDeleted: true });

    otp.used = true;
    await otp.save();

    const accessToken = user.generateAuthToken();

    return {
      accessToken,
    };
  } catch (error) {
    logger.error('error in verifyEmail service: ', error);
    throw error;
  }
};

const resendVerification = async (email) => {
  try {
    // check if user exists
    const pendingUser = await PendingUser.findOne({ email, isDeleted: false });

    if (!pendingUser) {
      throw new Error('email is invalid');
    }

    let otp;
    const expiresAt = getExpiryDate();

    // Check if OTP already exists and is not expired
    const existingOtp = await OTP.findOne({ identifier: email, type: 'emailVerify', used: false });

    if (existingOtp) {
      // Update the expiry time of the existing OTP
      existingOtp.expiresAt = expiresAt;
      await existingOtp.save();
      otp = existingOtp.otp;
    } else {
      // Create a new OTP
      otp = generateOTP();
      await OTP.create({
        identifier: email,
        otp,
        expiresAt,
        type: 'emailVerify',
      });
    }

    sendVerificationEmail(email, pendingUser.firstName, otp);
    logger.info(`verification token for ${email}: ${otp}`);
  } catch (error) {
    logger.error('error in resendVerification service: ', error);
    throw error;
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
};
