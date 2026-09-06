import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { getWallet, listWithdrawals, requestWithdrawal } from '../controllers/walletController.js';

const router = Router();
router.use(protect, restrictTo('helper'));
router.get('/', getWallet);
router.get('/withdrawals', listWithdrawals);
router.post('/withdrawals', requestWithdrawal);

export default router;
