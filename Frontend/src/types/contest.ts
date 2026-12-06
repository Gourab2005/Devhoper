export interface ContestQuestion {
  question_no: number;
  title: string;
  question: string;
  difficulty: 'easy' | 'medium' | 'tough';
  topics: string[];
  tags: string[];
}

export interface Contest {
  contestId: string;
  series: 'L1' | 'L2' | 'L3' | 'L4';
  title: string;
  questionNos: number[];
  scheduledAt: string;
  endsAt: string;
  date: string;
  status: 'scheduled' | 'active' | 'completed';
  liveStatus?: 'scheduled' | 'active' | 'completed';
  totalParticipants: number;
  difficultyMix: { easy: number; medium: number; tough: number };
  durationMinutes: number;
}

export interface ContestDetails extends Contest {
  questions: ContestQuestion[];
  userScores: Record<string, string>;
  timeRemaining: number;
  message?: string;
}

export interface ContestSubmitResult {
  isCorrect?: boolean;
  aiScore: number;
  compositeScore: number;
  timeBonus: number;
  betterments: string[];
  totalScore: number;
  difficulty: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  name: string;
  profilePic: string | null;
  totalScore: number;
  questionsAnswered: number;
  totalTime?: number;
}

export interface ContestLeaderboard {
  leaderboard: LeaderboardEntry[];
  source: 'live' | 'stored';
}

export interface UserContestResult {
  scores: Record<string, {
    isCorrect?: boolean;
    aiScore: number;
    compositeScore: number;
    timeBonus: number;
    difficulty: string;
    submittedAt: string;
  }>;
  totalScore: number;
  rank: number | null;
  totalTime: number;
}

export interface ContestHistoryEntry {
  contestId: string;
  series: string;
  rank: number;
  totalScore: number;
  date: string;
}
