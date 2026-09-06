import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { applyReferralCode, getReferralDetails } from '../controllers/referralController.js';

const router = Router();
router.use(protect);
router.get('/', getReferralDetails);
router.post('/apply', [body('referralCode').trim().notEmpty(), validateRequest], applyReferralCode);

export default router;
