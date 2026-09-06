import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: 5000 },
    attachmentUrl: String,
    flaggedForContactSharing: { type: Boolean, default: false },
    readAt: Date
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);
