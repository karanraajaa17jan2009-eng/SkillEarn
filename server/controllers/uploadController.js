import crypto from 'node:crypto';
import { getCloudinary } from '../config/cloudinary.js';
import SignupUpload from '../models/SignupUpload.js';

export async function uploadIdCard(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'An image file is required' });
    const email = typeof (req.body.email || req.user?.email) === 'string' ? (req.body.email || req.user.email).toLowerCase().trim() : '';
    if (!email) return res.status(400).json({ success: false, message: 'Email is required for signup uploads' });
    const cloudinary = getCloudinary();
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'skillearn/id-cards', resource_type: 'image' }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
      stream.end(req.file.buffer);
    });
    const token = crypto.randomBytes(32).toString('hex');
    await SignupUpload.create({ email, tokenHash: crypto.createHash('sha256').update(token).digest('hex'), url: result.secure_url, expiresAt: new Date(Date.now() + 15 * 60 * 1000) });
    return res.status(201).json({ success: true, uploadToken: token });
  } catch (error) {
    return next(error);
  }
}

export async function uploadPortfolioImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'An image file is required' });
    const cloudinary = getCloudinary();
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'skillearn/portfolio', resource_type: 'image' }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
      stream.end(req.file.buffer);
    });
    return res.status(201).json({ success: true, url: result.secure_url });
  } catch (error) {
    return next(error);
  }
}
