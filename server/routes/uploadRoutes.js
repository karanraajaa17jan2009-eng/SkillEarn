import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { uploadIdCard, uploadPortfolioImage } from '../controllers/uploadController.js';

const router = Router();
router.post('/id-card', protect, restrictTo('helper'), uploadImage.single('file'), uploadIdCard);
router.post('/id-card/signup', uploadImage.single('file'), uploadIdCard);
router.post('/portfolio', protect, restrictTo('helper'), uploadImage.single('file'), uploadPortfolioImage);

export default router;
