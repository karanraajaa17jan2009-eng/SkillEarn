import TaskTemplate from '../models/TaskTemplate.js';

export async function listTaskTemplates(req, res, next) {
  try {
    const templates = await TaskTemplate.find(req.query.category ? { category: req.query.category } : {}).sort({ category: 1, name: 1 });
    return res.json({ success: true, templates });
  } catch (error) {
    return next(error);
  }
}
