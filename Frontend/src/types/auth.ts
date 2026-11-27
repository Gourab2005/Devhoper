export interface User {
  id: string;
  email: string;
  username: string;
  name?: string;
  profilePic?: string;
  bio?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  role: string;
  hoperCoin?: number;
  contestHistory?: Array<{
    contestId: string;
    series: string;
    rank: number;
    totalScore: number;
    date: string;
  }>;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface SignupResponse {
  message: string;
}
