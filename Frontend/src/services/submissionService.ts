import type { JudgeResponse } from './aiService';

export interface StoredSubmission {
  questionNo: number;
  feedback: JudgeResponse;
  timestamp: number;
}

const STORAGE_KEY = 'devhoper_submissions';

export const getStoredSubmissions = (): Record<number, StoredSubmission> => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error reading submissions from local storage', error);
    return {};
  }
};

export const saveSubmission = (questionNo: number, feedback: JudgeResponse) => {
  const submissions = getStoredSubmissions();
  submissions[questionNo] = {
    questionNo,
    feedback,
    timestamp: Date.now(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  } catch (error) {
    console.error('Error saving submission to local storage', error);
  }
};

export const getSubmission = (questionNo: number): StoredSubmission | null => {
  const submissions = getStoredSubmissions();
  return submissions[questionNo] || null;
};

export const isQuestionAttempted = (questionNo: number): boolean => {
  const submissions = getStoredSubmissions();
  return !!submissions[questionNo];
};
