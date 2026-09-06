import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    proposedAmount: { type: Number, required: true, min: 0 },
    advanceRequested: { type: Boolean, default: false },
    advanceAmount: { type: Number, default: 0, min: 0 },
    estimatedDuration: String,
    message: { type: String, maxlength: 2000 },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending', index: true }
  },
  { timestamps: true }
);

bidSchema.index({ task: 1, helper: 1 }, { unique: true });

export default mongoose.model('Bid', bidSchema);
