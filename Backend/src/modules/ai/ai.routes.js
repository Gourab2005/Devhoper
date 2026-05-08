import express from 'express';
import * as controller from './ai.controller.js';
import authMiddleware from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/judge', authMiddleware, controller.judgeSolution);

export default router;
