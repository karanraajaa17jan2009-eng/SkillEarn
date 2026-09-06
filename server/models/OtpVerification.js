import mongoose from 'mongoose';

const otpVerificationSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    otpCode: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    purpose: { type: String, enum: ['signup', 'reset_password'], required: true },
    attempts: { type: Number, default: 0 }
  },
  { timestamps: true }
);

otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('OtpVerification', otpVerificationSchema);
