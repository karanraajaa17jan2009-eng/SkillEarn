import mongoose from 'mongoose';

const signupUploadSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    used: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true, index: true }
  },
  { timestamps: true }
);

signupUploadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('SignupUpload', signupUploadSchema);