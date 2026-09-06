import mongoose from 'mongoose';

const referralSchema = new mongoose.Schema(
  {
    referrer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    referredUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rewardCreditedAmount: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['pending', 'credited'], default: 'pending' }
  },
  { timestamps: true }
);

export default mongoose.model('Referral', referralSchema);
