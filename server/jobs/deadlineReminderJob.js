import cron from 'node-cron';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

export function startDeadlineReminderJob() {
  cron.schedule('0 * * * *', async () => {
    const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const tasks = await Task.find({ status: { $in: ['assigned', 'in_progress'] }, deadline: { $lte: soon, $gt: new Date() } });
    for (const task of tasks) {
      await Notification.create({ user: task.client, type: 'deadline_approaching', message: `The deadline for "${task.title}" is approaching`, relatedLink: `/tasks/${task._id}` });
    }
  });
}
