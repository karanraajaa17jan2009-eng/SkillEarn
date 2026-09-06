import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { cancelBooking, completeBooking, createDirectBooking, deliverBooking, getBooking, listBookings, requestRevision, startBooking } from '../controllers/bookingController.js';

const router = Router();
router.use(protect);
router.get('/', listBookings);
router.post('/direct', restrictTo('client'), createDirectBooking);
router.get('/:bookingId', getBooking);
router.patch('/:bookingId/start', restrictTo('helper'), startBooking);
router.patch('/:bookingId/deliver', restrictTo('helper'), deliverBooking);
router.patch('/:bookingId/complete', restrictTo('client'), completeBooking);
router.patch('/:bookingId/revision', restrictTo('client'), requestRevision);
router.patch('/:bookingId/cancel', cancelBooking);

export default router;
