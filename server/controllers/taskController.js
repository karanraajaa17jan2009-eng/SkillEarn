import Task from '../models/Task.js';
import ClientProfile from '../models/ClientProfile.js';
import TaskTemplate from '../models/TaskTemplate.js';
import { calculateSuggestedPrice } from '../utils/pricingEngine.js';

export async function getTaskPricing(req, res) {
  const baseMin = Number(req.query.baseMin || 500);
  const baseMax = Number(req.query.baseMax || 2500);
  return res.json({ success: true, pricing: calculateSuggestedPrice({ baseMin, baseMax, urgencyLevel: req.query.urgencyLevel, deadline: req.query.deadline }) });
}

export async function listTaskTemplates(req, res, next) {
  try {
    const templates = await TaskTemplate.find(req.query.category ? { category: req.query.category } : {}).sort({ category: 1, name: 1 });
    return res.json({ success: true, templates });
  } catch (error) {
    return next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = await Task.create({ ...req.body, client: req.user._id });
    await ClientProfile.findOneAndUpdate({ user: req.user._id }, { $inc: { tasksPosted: 1 } });
    return res.status(201).json({ success: true, task });
  } catch (error) {
    return next(error);
  }
}

export async function listTasks(req, res, next) {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.category) query.category = req.query.category;
    if (req.query.mine === 'true') query.client = req.user._id;
    if (req.user.role === 'helper') query.status = 'open';

    const tasks = await Task.find(query).populate('client', 'name profilePhotoUrl').sort({ createdAt: -1 });
    return res.json({ success: true, tasks });
  } catch (error) {
    return next(error);
  }
}

export async function getTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId).populate('client', 'name profilePhotoUrl');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    return res.json({ success: true, task });
  } catch (error) {
    return next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.taskId, client: req.user._id, status: 'open' });
    if (!task) return res.status(404).json({ success: false, message: 'Open task not found for this Client' });
    const editableFields = ['title', 'description', 'category', 'deadline', 'budgetMin', 'budgetMax', 'urgencyLevel', 'attachments'];
    for (const field of editableFields) {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    }
    if (task.budgetMin > task.budgetMax) {
      return res.status(400).json({ success: false, message: 'Minimum budget cannot exceed maximum budget' });
    }
    await task.save();
    return res.json({ success: true, task });
  } catch (error) {
    return next(error);
  }
}

export async function cancelTask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.taskId, client: req.user._id, status: 'open' },
      { status: 'cancelled' },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: 'Only open tasks can be cancelled' });
    return res.json({ success: true, task });
  } catch (error) {
    return next(error);
  }
}
