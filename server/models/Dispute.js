import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true, maxlength: 3000 },
    status: { type: String, enum: ['open', 'under_review', 'resolved'], default: 'open', index: true },
    resolutionNotes: String,
    adminHandling: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

export default mongoose.model('Dispute', disputeSchema);
