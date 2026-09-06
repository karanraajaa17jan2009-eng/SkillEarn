import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { createDispute, listMyDisputes } from '../controllers/disputeController.js';

const router = Router();
router.use(protect);
router.get('/', listMyDisputes);
router.post('/', [body('bookingId').isMongoId(), body('reason').trim().notEmpty(), validateRequest], createDispute);

export default router;
