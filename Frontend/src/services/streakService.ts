import api from './api';

export interface StreakDay {
  count: number;
  questions: string[];
}

export interface StreakData {
  id: string;
  userId: string;
  year: string;
  month: string;
  totalSolved: number;
  days: Record<string, StreakDay>;
  createdAt: { _seconds: number; _nanoseconds: number };
  updatedAt: { _seconds: number; _nanoseconds: number };
}

export const getStreak = async (year: string, month: string): Promise<StreakData | null> => {
  try {
    const response = await api.get(`/streak/${year}/${month}`);
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      return null;
    }
    throw error;
  }
};
