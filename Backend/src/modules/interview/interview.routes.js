import express from 'express';
import * as controller from './interview.controller.js';
import authMiddleware from '../../middleware/auth.middleware.js';

const router = express.Router();

// Apply auth middleware to protect all routes
router.use(authMiddleware);

router.post('/chat-hr', controller.chatHr);
router.post('/generate-dsa', controller.generateDsa);
router.post('/chat-dsa', controller.chatDsa);
router.post('/evaluate-dsa', controller.evaluateDsa);
router.post('/chat-transition', controller.chatTransition);
router.post('/generate-report', controller.generateReport);

export default router;
