import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { resolveDispute } from '../controllers/disputeController.js';
import { assignRouteAccount, getAdminStats, listAdminDisputes, listFlaggedMessages, listStudentVerifications, resolveStudentVerification } from '../controllers/adminController.js';

const router = Router();
router.use(protect, restrictTo('admin'));
router.get('/stats', getAdminStats);
router.get('/student-verifications', listStudentVerifications);
router.patch('/student-verifications/:userId', body('approved').isBoolean(), validateRequest, resolveStudentVerification);
router.patch('/helpers/:userId/route-account', body('razorpayRouteAccountId').trim().notEmpty(), validateRequest, assignRouteAccount);
router.get('/flagged-messages', listFlaggedMessages);
router.get('/disputes', listAdminDisputes);
router.patch('/disputes/:disputeId', [body('outcome').isIn(['release', 'refund', 'split']), body('resolutionNotes').trim().notEmpty(), validateRequest], resolveDispute);

export default router;
