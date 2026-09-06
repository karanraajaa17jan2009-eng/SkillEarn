import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import TaskTemplate from '../models/TaskTemplate.js';

const categories = [
  'Hackathon Ideation & Pitch Decks', 'Paper/Research Presentation', 'PPT & Presentation Design', 'Video Editing', 'Photo Editing',
  'App Building (Mobile)', 'Full-Stack Web Development', 'Assignment & Homework Help', 'Notes Sharing / Academic Help', 'Tutoring',
  'Content/Copy Writing', 'Graphic Design', 'Data Analysis / Excel Work', 'Event Photography'
];

await connectDatabase();
await TaskTemplate.deleteMany({});
await TaskTemplate.insertMany(categories.flatMap((category) => [
  { category, name: `${category} - Starter`, prefilledChecklist: ['Confirm brief', 'Share reference material', 'Review first draft'], suggestedBudgetRange: { min: 500, max: 2500 }, descriptionPlaceholder: `Describe the outcome you need for ${category}.` },
  { category, name: `${category} - Complete`, prefilledChecklist: ['Confirm requirements', 'Agree on milestones', 'Review delivery', 'Approve final work'], suggestedBudgetRange: { min: 2500, max: 10000 }, descriptionPlaceholder: `Include deadline, quality expectations, and required files for ${category}.` }
]));
console.log(`Seeded ${categories.length * 2} task templates. No users were created.`);
await mongoose.disconnect();
