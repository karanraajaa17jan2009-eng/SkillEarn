import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, select: false },
    phone: { type: String, trim: true },
    googleId: { type: String, unique: true, sparse: true },
    razorpayRouteAccountId: { type: String, trim: true },
    referralCode: { type: String, unique: true, sparse: true, index: true },
    role: { type: String, enum: ['client', 'helper', 'admin'], required: true, index: true },
    isStudent: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    isIdVerified: { type: Boolean, default: false },
    idCardUrl: String,
    profilePhotoUrl: String,
    passwordChangedAt: Date,
    isActive: { type: Boolean, default: true },
    lastActiveAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
