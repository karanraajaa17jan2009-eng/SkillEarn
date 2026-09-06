import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { contentFilter } from '../middleware/contentFilterMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { createConversation, getMessages, listConversations, postMessage } from '../controllers/chatController.js';

const router = Router();
router.use(protect);
router.get('/conversations', listConversations);
router.post('/conversations', body('participantId').isMongoId(), validateRequest, createConversation);
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/conversations/:conversationId/messages', body('text').trim().notEmpty(), validateRequest, contentFilter, postMessage);

export default router;
