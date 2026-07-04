import express from 'express';
import * as controller from './question.controller.js';

const router = express.Router();

router.post('/', controller.createQuestion);
router.get('/', controller.getAllQuestions);
router.get('/daily/practice', controller.getDailyPracticeProblem);
router.get('/question-no/:question_no', controller.getQuestionByQuestionNo);
router.get('/:id', controller.getQuestionById);
router.get('/:id/full', controller.getFullQuestion); // use this fucntion directly in ai judge dont expose api
router.get('/topic/:topic', controller.getByTopic);
router.put('/:id', controller.updateQuestion);
router.delete('/:id', controller.deleteQuestion);

export default router;