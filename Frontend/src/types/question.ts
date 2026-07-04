export type Difficulty = 'easy' | 'medium' | 'tough';

export type Question = {
  id: string;
  question_no: number;
  title: string;
  question: string;
  difficulty: Difficulty;
  topics: string[];
  tags: string[];
  DCP?: boolean;
};
