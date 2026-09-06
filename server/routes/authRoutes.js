import { Router } from 'express';
import { body } from 'express-validator';
import { exchangeOAuthCode, login, logout, refresh, refreshCookieOptions, requestPasswordReset, resendSignupOtp, resetPassword, signup, verifyEmail } from '../controllers/authController.js';
import OAuthHandoff from '../models/OAuthHandoff.js';
import crypto from 'node:crypto';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { passport } from '../config/googleAuth.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateTokens.js';
import rateLimit from 'express-rate-limit';

const router = Router();
const email = body('email').isEmail().withMessage('A valid email is required').normalizeEmail();
const sensitiveAuthLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });

router.post('/signup', [body('name').trim().notEmpty(), email, body('password').isLength({ min: 8 }), body('role').isIn(['client', 'helper']), validateRequest], signup);
router.post('/verify-email', [email, body('otp').isLength({ min: 6, max: 6 }).isNumeric(), validateRequest], verifyEmail);
router.post('/resend-otp', [email, validateRequest], resendSignupOtp);
router.post('/login', [email, body('password').notEmpty(), validateRequest], login);
router.post('/forgot-password', sensitiveAuthLimit, [email, validateRequest], requestPasswordReset);
router.post('/reset-password', sensitiveAuthLimit, [email, body('otp').isLength({ min: 6, max: 6 }).isNumeric(), body('password').isLength({ min: 8 }), validateRequest], resetPassword);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/oauth/exchange', body('code').trim().notEmpty(), validateRequest, exchangeOAuthCode);
router.get('/google', (req, res, next) => {
	if (!process.env.GOOGLE_CLIENT_ID) {
		return res.status(503).json({ success: false, message: 'Google OAuth is not configured' });
	}
	return passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
});
router.get('/google/callback', (req, res, next) => {
	if (!process.env.GOOGLE_CLIENT_ID) {
		return res.status(503).json({ success: false, message: 'Google OAuth is not configured' });
	}
	return passport.authenticate('google', { session: false }, async (error, user) => {
		if (error || !user) {
			return res.status(401).json({ success: false, message: 'Google authentication failed' });
		}
		res.cookie('refreshToken', generateRefreshToken(user), refreshCookieOptions);
		const code = crypto.randomBytes(32).toString('hex');
		await OAuthHandoff.create({ codeHash: crypto.createHash('sha256').update(code).digest('hex'), user: user._id, expiresAt: new Date(Date.now() + 60 * 1000) });
		const redirectUrl = new URL('/oauth/callback', process.env.CLIENT_URL || 'http://localhost:5173');
		redirectUrl.searchParams.set('code', code);
		return res.redirect(redirectUrl.toString());
	})(req, res, next);
});

export default router;
