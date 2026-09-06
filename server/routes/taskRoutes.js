import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { cancelTask, createTask, getTask, getTaskPricing, listTaskTemplates, listTasks, updateTask } from '../controllers/taskController.js';

const router = Router();
router.use(protect);
router.get('/', listTasks);
router.get('/templates/list', listTaskTemplates);
router.get('/pricing/suggestion', getTaskPricing);
router.get('/:taskId', getTask);
router.post('/', restrictTo('client'), [body('title').trim().notEmpty(), body('description').trim().notEmpty(), body('category').trim().notEmpty(), body('deadline').isISO8601().custom((value) => new Date(value) > new Date()).withMessage('Deadline must be in the future'), body('budgetMin').isFloat({ min: 0 }), body('budgetMax').isFloat({ min: 0 }).custom((value, { req }) => Number(value) >= Number(req.body.budgetMin)).withMessage('Maximum budget must be at least the minimum budget'), validateRequest], createTask);
router.patch('/:taskId', restrictTo('client'), updateTask);
router.delete('/:taskId', restrictTo('client'), cancelTask);

export default router;
