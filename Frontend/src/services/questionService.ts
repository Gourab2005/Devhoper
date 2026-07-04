import api from './api';
import type { Question } from '../types/question';

// In-memory cache to store fetched data during the session
const topicCache: Record<string, Question[]> = {};
const questionCache: Record<number, Question> = {};

// Track pending requests to avoid concurrent duplicate calls
const pendingTopics: Record<string, Promise<Question[]> | undefined> = {};
const pendingQuestions: Record<number, Promise<Question> | undefined> = {};

export const getQuestionsByTopic = async (topic: string): Promise<Question[]> => {
  if (topicCache[topic]) {
    return topicCache[topic];
  }
  if (pendingTopics[topic]) {
    return pendingTopics[topic];
  }

  const promise = api.get(`/questions/topic/${topic}`).then((response) => {
    topicCache[topic] = response.data;
    delete pendingTopics[topic];
    return response.data;
  }).catch((err) => {
    delete pendingTopics[topic];
    throw err;
  });

  pendingTopics[topic] = promise;
  return promise;
};

export const getQuestionByNo = async (questionNo: number): Promise<Question> => {
  if (questionCache[questionNo]) {
    return questionCache[questionNo];
  }
  if (pendingQuestions[questionNo]) {
    return pendingQuestions[questionNo];
  }

  const promise = api.get(`/questions/question-no/${questionNo}`).then((response) => {
    questionCache[questionNo] = response.data;
    delete pendingQuestions[questionNo];
    return response.data;
  }).catch((err) => {
    delete pendingQuestions[questionNo];
    throw err;
  });

  pendingQuestions[questionNo] = promise;
  return promise;
};

export const isTopicCached = (topic: string): boolean => !!topicCache[topic];
export const isQuestionCached = (questionNo: number): boolean => !!questionCache[questionNo];

let dailyCache: Question | null = null;
let pendingDaily: Promise<Question> | null = null;

export const getDailyQuestion = async (): Promise<Question> => {
  if (dailyCache) {
    return dailyCache;
  }
  if (pendingDaily) {
    return pendingDaily;
  }

  const promise = api.get('/questions/daily/practice').then((response) => {
    dailyCache = response.data;
    pendingDaily = null;
    return response.data;
  }).catch((err) => {
    pendingDaily = null;
    throw err;
  });

  pendingDaily = promise;
  return promise;
};
