import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { acceptBid, createBid, listBids, rejectBid } from '../controllers/bidController.js';

const router = Router();
router.use(protect);
router.get('/task/:taskId', listBids);
router.post('/task/:taskId', restrictTo('helper'), [body('proposedAmount').isFloat({ min: 0 }), validateRequest], createBid);
router.patch('/:bidId/accept', restrictTo('client'), acceptBid);
router.patch('/:bidId/reject', restrictTo('client'), rejectBid);

export default router;
