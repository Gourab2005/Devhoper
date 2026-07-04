import * as repo from './question.repository.js';
import client from '../../config/redis.js';
import sql from '../../config/db.js';

const DAILY_PROBLEM_KEY = 'daily_problem';

const getSecondsUntilEndOfDay = () => {
  const now = new Date();
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  return Math.max(Math.floor((endOfDay.getTime() - now.getTime()) / 1000), 1);
};

export const selectAndCacheDailyProblem = async () => {
  try {
    console.log('[Daily Problem Scheduler] Selecting daily practice problem...');
    const countResult = await sql`SELECT COUNT(*)::int FROM questions`;
    const count = countResult[0].count;
    if (count === 0) {
      console.warn('[Daily Problem Scheduler] No questions found in database.');
      return null;
    }

    const randomOffset = Math.floor(Math.random() * count);

    const randomQuestionResult = await sql`
      SELECT question_no FROM questions LIMIT 1 OFFSET ${randomOffset}
    `;
    const question_no = randomQuestionResult[0].question_no;

    const question = await repo.fetchQuestionByQuestionNo(question_no);
    if (!question) {
      throw new Error(`Question ${question_no} not found`);
    }

    const secondsRemaining = getSecondsUntilEndOfDay();
    await client.set(DAILY_PROBLEM_KEY, JSON.stringify(question), {
      EX: secondsRemaining,
    });

    console.log(`[Daily Problem Scheduler] Successfully cached daily problem #${question_no}. Expiry in ${secondsRemaining}s.`);
    return question;
  } catch (error) {
    console.error('[Daily Problem Scheduler] Error selecting daily problem:', error);
    return null;
  }
};

const getDailyProblemNo = async () => {
  try {
    const cached = await client.get(DAILY_PROBLEM_KEY);
    if (cached) {
      const dailyObj = JSON.parse(cached);
      return dailyObj?.question_no;
    }
  } catch (err) {
    console.error('[Daily Problem Service] Error in getDailyProblemNo:', err);
  }
  return null;
};

const attachDcpFlag = async (question) => {
  if (!question) return question;
  const dailyNo = await getDailyProblemNo();
  if (dailyNo !== null && question.question_no === dailyNo) {
    return { ...question, DCP: true };
  }
  return { ...question, DCP: false };
};

const attachDcpFlagToMultiple = async (questions) => {
  if (!Array.isArray(questions) || questions.length === 0) return questions;
  const dailyNo = await getDailyProblemNo();
  return questions.map(q => {
    if (dailyNo !== null && q.question_no === dailyNo) {
      return { ...q, DCP: true };
    }
    return { ...q, DCP: false };
  });
};

export const getDailyProblem = async () => {
  try {
    const cached = await client.get(DAILY_PROBLEM_KEY);
    if (cached) {
      return { ...JSON.parse(cached), DCP: true };
    }
    const problem = await selectAndCacheDailyProblem();
    return problem ? { ...problem, DCP: true } : null;
  } catch (error) {
    console.error('[Daily Problem Service] Error getting daily problem:', error);
    const countResult = await sql`SELECT COUNT(*)::int FROM questions`;
    const count = countResult[0].count;
    if (count > 0) {
      const randomOffset = Math.floor(Math.random() * count);
      const randomQuestionResult = await sql`
        SELECT question_no FROM questions LIMIT 1 OFFSET ${randomOffset}
      `;
      const question_no = randomQuestionResult[0].question_no;
      const problem = await repo.fetchQuestionByQuestionNo(question_no);
      return problem ? { ...problem, DCP: true } : null;
    }
    return null;
  }
};

export const initDailyProblemScheduler = () => {
  const scheduleNextMidnight = () => {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0); 
    const msUntilMidnight = midnight.getTime() - now.getTime();

    console.log(`[Daily Problem Scheduler] Next selection scheduled in ${Math.floor(msUntilMidnight / 1000 / 60)} minutes.`);

    setTimeout(async () => {
      await selectAndCacheDailyProblem();
      scheduleNextMidnight();
    }, msUntilMidnight);
  };

  client.get(DAILY_PROBLEM_KEY).then(async (cached) => {
    if (!cached) {
      await selectAndCacheDailyProblem();
    } else {
      console.log('[Daily Problem Scheduler] Daily problem is already cached in Redis.');
    }
  });

  scheduleNextMidnight();
};

export const createQuestion = async (payload) => {
  return await repo.insertQuestion(payload);
};

export const getAllQuestions = async () => {
  const questions = await repo.fetchAllQuestions();
  return await attachDcpFlagToMultiple(questions);
};

export const getQuestionById = async (id) => {
  const question = await repo.fetchQuestionById(id);
  return await attachDcpFlag(question);
};

export const getQuestionByQuestionNo = async (question_no) => {
  const question = await repo.fetchQuestionByQuestionNo(question_no);
  return await attachDcpFlag(question);
};

export const getFullQuestion = async (id) => {
  const question = await repo.fetchFullQuestionById(id);
  return await attachDcpFlag(question);
};

export const getFullQuestionByNo = async (question_no) => {
  const question = await repo.fetchFullQuestionByQuestionNo(question_no);
  return await attachDcpFlag(question);
};

export const getQuestionsByTopic = async (topic) => {
  const questions = await repo.fetchByTopic(topic);
  return await attachDcpFlagToMultiple(questions);
};

export const updateQuestion = async (id, payload) => {
  return await repo.updateQuestionById(id, payload);
};

export const deleteQuestion = async (id) => {
  return await repo.deleteQuestionById(id);
};