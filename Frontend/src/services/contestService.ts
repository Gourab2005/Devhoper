import api from './api';
import type {
  Contest,
  ContestDetails,
  ContestSubmitResult,
  ContestLeaderboard,
  UserContestResult,
  ContestHistoryEntry,
} from '../types/contest';

// ─── Session-level caches ───────────────────────────────────────────────────

let upcomingCache: Contest[] | null = null;
let pastCache: Contest[] | null = null;
let historyCache: ContestHistoryEntry[] | null = null;
const leaderboardCache: Record<string, ContestLeaderboard> = {};
const detailsCache: Record<string, ContestDetails> = {};

// ─── API Functions ──────────────────────────────────────────────────────────

/**
 * Get upcoming + active contests.
 */
export const getUpcomingContests = async (forceRefresh = false): Promise<Contest[]> => {
  if (!forceRefresh && upcomingCache) return upcomingCache;

  const response = await api.get('/contest/upcoming');
  upcomingCache = response.data;
  return response.data;
};

/**
 * Get past (completed) contests.
 */
export const getPastContests = async (forceRefresh = false): Promise<Contest[]> => {
  if (!forceRefresh && pastCache) return pastCache;

  const response = await api.get('/contest/past');
  pastCache = response.data;
  return response.data;
};

/**
 * Get contest details with questions (auth required).
 */
export const getContestDetails = async (contestId: string): Promise<ContestDetails> => {
  // Don't cache active contests (time-sensitive)
  const response = await api.get(`/contest/${contestId}`);
  detailsCache[contestId] = response.data;
  return response.data;
};

/**
 * Submit a solution for a contest question (auth required).
 */
export const submitContestSolution = async (
  contestId: string,
  questionNo: number,
  solution: string
): Promise<ContestSubmitResult> => {
  const response = await api.post(`/contest/${contestId}/submit`, {
    question_no: questionNo,
    solution,
  });
  return response.data;
};

/**
 * Get contest leaderboard (public).
 */
export const getContestLeaderboard = async (
  contestId: string,
  forceRefresh = false
): Promise<ContestLeaderboard> => {
  if (!forceRefresh && leaderboardCache[contestId]) {
    return leaderboardCache[contestId];
  }

  const response = await api.get(`/contest/${contestId}/leaderboard`);
  leaderboardCache[contestId] = response.data;
  return response.data;
};

/**
 * Get the current user's result for a specific contest (auth required).
 */
export const getMyContestResult = async (contestId: string): Promise<UserContestResult> => {
  const response = await api.get(`/contest/${contestId}/my-result`);
  return response.data;
};

/**
 * Get user's contest history from profile (auth required).
 */
export const getContestHistory = async (forceRefresh = false): Promise<ContestHistoryEntry[]> => {
  if (!forceRefresh && historyCache) return historyCache;

  const response = await api.get('/contest/history');
  historyCache = response.data;
  return response.data;
};

/**
 * Invalidate caches (after submitting a solution, etc.)
 */
export const invalidateContestCaches = () => {
  upcomingCache = null;
  pastCache = null;
  historyCache = null;
};
