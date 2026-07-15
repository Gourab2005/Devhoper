import api from './api';

const API_KEY_STORAGE_KEY = 'devhoper_groq_api_key';

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface DsaQuestion {
  title: string;
  description: string;
  difficulty: 'easy' | 'medium';
  recommendedTime: number; // in minutes
  starterCode: string;
}

export interface EvaluationResult {
  correct: boolean;
  score: number; // 0 to 10
  feedback: string;
}

export const getApiKey = () => localStorage.getItem(API_KEY_STORAGE_KEY);
export const setApiKey = (key: string) => localStorage.setItem(API_KEY_STORAGE_KEY, key);

/**
 * Conducts the chat in the HR / Background discussion round.
 * Sends data to secure backend proxy to protect system prompts.
 */
export const chatInHrRound = async (
  chatHistory: Message[],
  resumeContent: string,
  userMessage: string
): Promise<string> => {
  const apiKey = getApiKey();
  const response = await api.post('/interview/chat-hr', {
    chatHistory,
    resumeContent,
    userMessage,
    apiKey
  });
  return response.data.reply;
};

/**
 * Generates a DSA Coding Question tailored to the candidate's resume/skills, preferred language and difficulty.
 */
export const generateDsaQuestion = async (
  resumeContent: string,
  preferredLanguage: string,
  difficulty: 'easy' | 'medium'
): Promise<DsaQuestion> => {
  const apiKey = getApiKey();
  const response = await api.post('/interview/generate-dsa', {
    resumeContent,
    language: preferredLanguage,
    difficulty,
    apiKey
  });
  return response.data;
};

/**
 * Converses with the user during the DSA round.
 * Gives hints and conceptually guides them without writing code.
 */
export const chatInDsaRound = async (
  chatHistory: Message[],
  questionContext: DsaQuestion,
  userAnswerCode: string,
  userMessage: string
): Promise<string> => {
  const apiKey = getApiKey();
  const response = await api.post('/interview/chat-dsa', {
    chatHistory,
    questionContext,
    userAnswerCode,
    userMessage,
    apiKey
  });
  return response.data.reply;
};

/**
 * Evaluates the submitted solution and returns structured feedback.
 */
export const evaluateDsaSolution = async (
  questionContext: DsaQuestion,
  userCode: string,
  language: string
): Promise<EvaluationResult> => {
  const apiKey = getApiKey();
  const response = await api.post('/interview/evaluate-dsa', {
    questionContext,
    userCode,
    language,
    apiKey
  });
  return response.data;
};

/**
 * Generates the overall downloadable performance report.
 */
export const generateFinalReport = async (
  resumeContent: string,
  chatHistory: Message[],
  dsaQuestion1: DsaQuestion | null,
  dsaCode1: string,
  dsaEvaluation1: EvaluationResult | null,
  dsaQuestion2: DsaQuestion | null,
  dsaCode2: string,
  dsaEvaluation2: EvaluationResult | null
): Promise<string> => {
  const apiKey = getApiKey();
  const response = await api.post('/interview/generate-report', {
    resumeContent,
    chatHistory,
    dsaQuestion1,
    dsaCode1,
    dsaEvaluation1,
    dsaQuestion2,
    dsaCode2,
    dsaEvaluation2,
    apiKey
  });
  return response.data.reply;
};

/**
 * Handles conversational queries during transition phases (e.g. between questions).
 */
export const chatInTransition = async (
  chatHistory: Message[],
  userMessage: string
): Promise<string> => {
  const apiKey = getApiKey();
  const response = await api.post('/interview/chat-transition', {
    chatHistory,
    userMessage,
    apiKey
  });
  return response.data.reply;
};
