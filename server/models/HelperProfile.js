import mongoose from 'mongoose';

const helperProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    skills: [{ type: String, trim: true, index: true }],
    tools: [{ type: String, trim: true }],
    aiOrHuman: { type: Map, of: { type: String, enum: ['ai', 'human', 'both'] } },
    level: { type: String, enum: ['beginner', 'intermediate', 'pro'], default: 'beginner', index: true },
    levelScore: { type: Number, default: 0, index: true },
    bio: { type: String, maxlength: 1000 },
    portfolioLinks: [String],
    portfolioWorks: [{
      title: { type: String, required: true, trim: true, maxlength: 120 },
      description: { type: String, trim: true, maxlength: 500 },
      imageUrl: String,
      externalUrl: String,
      createdAt: { type: Date, default: Date.now }
    }],
    availabilityWindows: [{ day: String, start: String, end: String }],
    currentlyActive: { type: Boolean, default: false, index: true },
    hourlyOrFlatPreference: { type: String, enum: ['hourly', 'flat', 'both'], default: 'both' },
    completedTasksCount: { type: Number, default: 0, min: 0 },
    onTimeRate: { type: Number, default: 0, min: 0, max: 100 },
    avgRating: { type: Number, default: 0, min: 0, max: 5, index: true },
    totalEarnings: { type: Number, default: 0, min: 0 },
    cashOnDeliveryEnabled: { type: Boolean, default: false },
    advancePaymentEnabled: { type: Boolean, default: true },
    badges: [String]
  },
  { timestamps: true }
);

export default mongoose.model('HelperProfile', helperProfileSchema);
