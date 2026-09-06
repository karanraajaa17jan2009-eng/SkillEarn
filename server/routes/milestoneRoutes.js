import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { createMilestone, listMilestones, updateMilestoneStatus } from '../controllers/milestoneController.js';

const router = Router();
router.use(protect);
router.get('/:bookingId', listMilestones);
router.post('/:bookingId', restrictTo('client'), [body('title').trim().notEmpty(), body('amount').isFloat({ min: 0 }), body('order').isInt({ min: 0 }), validateRequest], createMilestone);
router.patch('/:bookingId/:milestoneId/status', updateMilestoneStatus);

export default router;
