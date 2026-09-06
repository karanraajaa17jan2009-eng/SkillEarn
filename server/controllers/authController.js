import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ClientProfile from '../models/ClientProfile.js';
import HelperProfile from '../models/HelperProfile.js';
import OtpVerification from '../models/OtpVerification.js';
import Wallet from '../models/Wallet.js';
import OAuthHandoff from '../models/OAuthHandoff.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateTokens.js';
import { generateOtp, otpExpiry } from '../utils/otpGenerator.js';
import { sendEmail } from '../utils/sendEmail.js';
import SignupUpload from '../models/SignupUpload.js';

export const refreshCookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000
};

function publicUser(user) {
  const data = user.toObject();
  delete data.password;
  return data;
}

async function issueOtp(email, purpose) {
  const otp = generateOtp();
  await OtpVerification.deleteMany({ email, purpose });
  await OtpVerification.create({ email, purpose, otpCode: await bcrypt.hash(otp, 10), expiresAt: otpExpiry() });
  await sendEmail({
    to: email,
    subject: purpose === 'signup' ? 'Verify your SkillEarn email' : 'Reset your SkillEarn password',
    text: `Your SkillEarn verification code is ${otp}. It expires in 10 minutes.`
  });
}

export async function signup(req, res, next) {
  try {
    const { name, email, phone, password, role, isStudent = false, collegeOrOrg, portfolioLinks = [] } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const uploadToken = typeof req.body.idCardUploadToken === 'string' ? req.body.idCardUploadToken : '';
    const uploadRecord = uploadToken ? await SignupUpload.findOne({ email: normalizedEmail, tokenHash: crypto.createHash('sha256').update(uploadToken).digest('hex'), used: false, expiresAt: { $gt: new Date() } }) : null;
    if (role === 'helper' && isStudent && !uploadRecord) {
      return res.status(400).json({ success: false, message: 'Student Helpers must provide an ID card upload' });
    }

    if (role === 'helper' && !isStudent && portfolioLinks.length === 0) {
      return res.status(400).json({ success: false, message: 'Independent Helpers must provide portfolio proof' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role,
      isStudent,
      idCardUrl: uploadRecord?.url,
      referralCode: `SKILL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    });

    if (role === 'client') {
      await ClientProfile.create({ user: user._id, collegeOrOrg });
    } else if (role === 'helper') {
      await HelperProfile.create({ user: user._id, portfolioLinks });
    }

    await Wallet.create({ user: user._id });
    if (uploadRecord) {
      uploadRecord.used = true;
      await uploadRecord.save();
    }
    await issueOtp(normalizedEmail, 'signup');
    return res.status(201).json({ success: true, message: 'Account created. Check your email for the verification code.' });
  } catch (error) {
    return next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const email = req.body.email.toLowerCase().trim();
    const record = await OtpVerification.findOne({ email, purpose: 'signup' });
    if (!record || record.expiresAt < new Date() || !(await bcrypt.compare(req.body.otp, record.otpCode))) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    }

    const user = await User.findOneAndUpdate({ email }, { isEmailVerified: true }, { new: true });
    await record.deleteOne();
    return res.json({ success: true, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase().trim() }).select('+password');
    if (!user || !user.password || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isEmailVerified) {
      return res.status(403).json({ success: false, message: 'Please verify your email before logging in' });
    }

    user.lastActiveAt = new Date();
    await user.save();
    res.cookie('refreshToken', generateRefreshToken(user), refreshCookieOptions);
    return res.json({ success: true, accessToken: generateAccessToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function requestPasswordReset(req, res, next) {
  try {
    const email = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email, isActive: true });
    if (user) await issueOtp(email, 'reset_password');
    return res.json({ success: true, message: 'If an account exists for that email, a reset code has been sent.' });
  } catch (error) {
    return next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const email = req.body.email.toLowerCase().trim();
    const record = await OtpVerification.findOne({ email, purpose: 'reset_password' });
    if (!record || record.expiresAt < new Date() || record.attempts >= 5 || !(await bcrypt.compare(req.body.otp, record.otpCode))) {
      if (record) await OtpVerification.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
    }

    const user = await User.findOneAndUpdate(
      { email, isActive: true },
      { password: await bcrypt.hash(req.body.password, 12), passwordChangedAt: new Date() },
      { new: true }
    );
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
    await OtpVerification.deleteOne({ _id: record._id });
    return res.json({ success: true, message: 'Password updated. You can now log in.' });
  } catch (error) {
    return next(error);
  }
}

export async function refresh(req, res) {
  try {
    const payload = jwt.verify(req.cookies.refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id);
    if (!user || !user.isActive || (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime())) {
      return res.status(401).json({ success: false, message: 'Refresh token is invalid' });
    }
    return res.json({ success: true, accessToken: generateAccessToken(user) });
  } catch {
    return res.status(401).json({ success: false, message: 'Refresh token is invalid or expired' });
  }
}

export function logout(_req, res) {
  res.clearCookie('refreshToken', refreshCookieOptions);
  return res.json({ success: true, message: 'Logged out successfully' });
}

export async function exchangeOAuthCode(req, res, next) {
  try {
    const codeHash = crypto.createHash('sha256').update(req.body.code || '').digest('hex');
    const handoff = await OAuthHandoff.findOneAndDelete({ codeHash, expiresAt: { $gt: new Date() } }).populate('user');
    if (!handoff?.user || !handoff.user.isActive) return res.status(401).json({ success: false, message: 'Google login code is invalid or expired' });
    res.cookie('refreshToken', generateRefreshToken(handoff.user), refreshCookieOptions);
    return res.json({ success: true, accessToken: generateAccessToken(handoff.user), user: publicUser(handoff.user) });
  } catch (error) {
    return next(error);
  }
}

export async function resendSignupOtp(req, res, next) {
  try {
    const email = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email });
    if (!user || user.isEmailVerified) {
      return res.status(400).json({ success: false, message: 'OTP cannot be resent for this account' });
    }
    await issueOtp(email, 'signup');
    return res.json({ success: true, message: 'A new verification code was sent' });
  } catch (error) {
    return next(error);
  }
}
