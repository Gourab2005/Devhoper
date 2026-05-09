import api from './api';

export interface LeaderboardUser {
  name: string;
  username: string;
  totalSolved: number;
  profilePic: string | null;
}

export interface LeaderboardResponse {
  users: LeaderboardUser[];
  lastUpdated: string | null;
  nextUpdate: string | null;
}

/**
 * Fetches the leaderboard from the cached server-side in-memory data.
 */
export const getLeaderboard = async (): Promise<LeaderboardResponse> => {
  const response = await api.get<LeaderboardResponse>('/leaderboard');
  return response.data;
};
