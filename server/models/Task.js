import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: String, required: true, index: true },
    subCategory: String,
    urgencyLevel: { type: String, enum: ['fast', 'standard', 'flexible'], default: 'standard' },
    deadline: { type: Date, required: true },
    budgetMin: { type: Number, required: true, min: 0 },
    budgetMax: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['open', 'assigned', 'in_progress', 'revision', 'completed', 'disputed', 'cancelled'], default: 'open', index: true },
    attachments: [String],
    visibility: { type: String, enum: ['everyone', 'boys', 'girls'], default: 'everyone' },
    templateUsed: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskTemplate', default: null }
  },
  { timestamps: true }
);

taskSchema.index({ category: 1, status: 1, deadline: 1 });

export default mongoose.model('Task', taskSchema);
