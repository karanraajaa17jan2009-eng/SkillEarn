import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    finalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['upi', 'cod', 'advance', 'wallet'], required: true },
    paymentStatus: { type: String, enum: ['pending', 'partially_paid', 'paid', 'refunded'], default: 'pending' },
    advanceAmountPaid: { type: Number, default: 0, min: 0 },
    razorpayOrderId: { type: String, index: true },
    isMilestoneBased: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'active', 'delivered', 'completed', 'cancelled', 'disputed'], default: 'pending', index: true },
    revisionRequested: { type: Boolean, default: false },
    revisionUsed: { type: Boolean, default: false },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    feeAbsorbedBy: { type: String, enum: ['client', 'helper', 'platform'] },
    startedAt: Date,
    deliveredAt: Date,
    completedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
