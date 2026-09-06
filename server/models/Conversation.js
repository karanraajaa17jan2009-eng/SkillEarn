import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    relatedBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    relatedTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    lastMessageAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

export default mongoose.model('Conversation', conversationSchema);
