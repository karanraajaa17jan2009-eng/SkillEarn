import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    wallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', required: true, index: true },
    type: { type: String, enum: ['credit', 'debit', 'escrow_hold', 'escrow_release', 'refund', 'commission'], required: true },
    amount: { type: Number, required: true, min: 0 },
    relatedBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    relatedMilestone: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone' },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    invoiceUrl: String
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);
