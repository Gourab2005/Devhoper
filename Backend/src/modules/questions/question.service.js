import * as repo from './question.repository.js';

export const createQuestion = async (payload) => {
  return await repo.insertQuestion(payload);
};

export const getAllQuestions = async () => {
  return await repo.fetchAllQuestions();
};

export const getQuestionById = async (id) => {
  return await repo.fetchQuestionById(id);
};

export const getQuestionByQuestionNo = async (question_no) => {
  return await repo.fetchQuestionByQuestionNo(question_no);
};

export const getFullQuestion = async (id) => {
  return await repo.fetchFullQuestionById(id);
};

export const getFullQuestionByNo = async (question_no) => {
  return await repo.fetchFullQuestionByQuestionNo(question_no);
};

export const getQuestionsByTopic = async (topic) => {
  return await repo.fetchByTopic(topic);
};

export const updateQuestion = async (id, payload) => {
  return await repo.updateQuestionById(id, payload);
};

export const deleteQuestion = async (id) => {
  return await repo.deleteQuestionById(id);
};