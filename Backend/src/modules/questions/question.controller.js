import * as service from './question.service.js';
import {
  createQuestionSchema,
  updateQuestionSchema
} from './question.validation.js';

export const createQuestion = async (req, res) => {
  try {
    const validated = createQuestionSchema.parse(req.body);
    const data = await service.createQuestion(validated);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(400).send({ error: err.message });
  }
};

export const getAllQuestions = async (req, res) => {
  try {
    const data = await service.getAllQuestions();
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};

export const getQuestionById = async (req, res) => {
  try {
    const data = await service.getQuestionById(req.params.id);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};

export const getQuestionByQuestionNo = async (req, res) => {
  try {
    const data = await service.getQuestionByQuestionNo(req.params.question_no);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};

export const getFullQuestion = async (req, res) => {
  try {
    const data = await service.getFullQuestion(req.params.id);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};

export const getByTopic = async (req, res) => {
  try {
    const data = await service.getQuestionsByTopic(req.params.topic);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};

export const updateQuestion = async (req, res) => {
  try {
    const validated = updateQuestionSchema.parse(req.body);
    const data = await service.updateQuestion(req.params.id, validated);
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(400).send({ error: err.message });
  }
};

export const deleteQuestion = async (req, res) => {
  try {
    await service.deleteQuestion(req.params.id);
    res.send({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};

export const getDailyPracticeProblem = async (req, res) => {
  try {
    const data = await service.getDailyProblem();
    if (!data) {
      return res.status(404).send({ error: 'No daily practice problem available' });
    }
    res.send(data);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
};