import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { createPaymentOrder, fundMilestone, refundBooking, releaseBookingEscrow, releaseMilestoneEscrow, verifyMilestonePayment, verifyPayment } from '../controllers/paymentController.js';

const router = Router();
router.use(protect);
router.post('/order', restrictTo('client'), createPaymentOrder);
router.post('/verify', restrictTo('client'), verifyPayment);
router.post('/milestones/:milestoneId/order', restrictTo('client'), fundMilestone);
router.post('/milestones/verify', restrictTo('client'), verifyMilestonePayment);
router.post('/milestones/:milestoneId/release', restrictTo('client'), releaseMilestoneEscrow);
router.post('/bookings/:bookingId/release', restrictTo('client'), releaseBookingEscrow);
router.post('/bookings/:bookingId/refund', restrictTo('client'), refundBooking);

export default router;
