import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { addPortfolioWork, getHelperProfile, listHelpers, removePortfolioWork, updateHelperProfile } from '../controllers/helperController.js';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();
router.use(protect);
router.get('/', listHelpers);
router.get('/:helperId', getHelperProfile);
router.patch('/me/profile', restrictTo('helper'), updateHelperProfile);
router.post('/me/portfolio', restrictTo('helper'), [body('title').trim().notEmpty(), body('imageUrl').optional().isURL(), body('externalUrl').optional().isURL(), validateRequest], addPortfolioWork);
router.delete('/me/portfolio/:workId', restrictTo('helper'), removePortfolioWork);

export default router;
