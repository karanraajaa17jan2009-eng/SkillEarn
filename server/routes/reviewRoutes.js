import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { createReview, listBookingReviews } from '../controllers/reviewController.js';

const router = Router();
router.use(protect);
router.get('/booking/:bookingId', listBookingReviews);
router.post('/', [body('bookingId').isMongoId(), body('rating').isInt({ min: 1, max: 5 }), body('comment').optional().isString(), validateRequest], createReview);

export default router;
