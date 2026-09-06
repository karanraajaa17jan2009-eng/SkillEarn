import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'in_progress', 'delivered', 'approved', 'paid'], default: 'pending' },
    order: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    paidAt: Date
  },
  { timestamps: true }
);

export default mongoose.model('Milestone', milestoneSchema);
