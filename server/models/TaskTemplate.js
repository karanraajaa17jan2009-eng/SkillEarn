import mongoose from 'mongoose';

const taskTemplateSchema = new mongoose.Schema(
  {
    category: { type: String, required: true, index: true },
    name: { type: String, required: true },
    prefilledChecklist: [String],
    suggestedBudgetRange: { min: Number, max: Number },
    descriptionPlaceholder: String
  },
  { timestamps: true }
);

export default mongoose.model('TaskTemplate', taskTemplateSchema);
