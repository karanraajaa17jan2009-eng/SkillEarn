import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema(
  {
    helper: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    upiId: String,
    bankDetails: { accountName: String, accountNumber: String, ifsc: String },
    providerTransferId: { type: String, index: true },
    status: { type: String, enum: ['requested', 'processing', 'paid', 'failed'], default: 'requested', index: true },
    requestedAt: { type: Date, default: Date.now },
    processedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model('Withdrawal', withdrawalSchema);
