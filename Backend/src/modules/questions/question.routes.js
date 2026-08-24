import express from 'express';
import * as controller from './question.controller.js';
import adminMiddleware from '../../middleware/admin.middleware.js';

const router = express.Router();

// Protected admin routes for mutating questions
router.post('/', adminMiddleware, controller.createQuestion);
router.put('/:id', adminMiddleware, controller.updateQuestion);
router.delete('/:id', adminMiddleware, controller.deleteQuestion);

// Public read routes
router.get('/', controller.getAllQuestions);
router.get('/daily/practice', controller.getDailyPracticeProblem);
router.get('/question-no/:question_no', controller.getQuestionByQuestionNo);
router.get('/:id', controller.getQuestionById);
router.get('/:id/full', controller.getFullQuestion); // use this function directly in ai judge dont expose api
router.get('/topic/:topic', controller.getByTopic);

export default router;