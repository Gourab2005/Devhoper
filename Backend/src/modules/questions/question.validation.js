import { z } from 'zod';

const difficultyEnum = z.preprocess(
  (val) => {
    if (typeof val === 'string') {
      const normalized = val.toLowerCase().trim();
      if (normalized === 'hard') return 'tough';
      return normalized;
    }
    return val;
  },
  z.enum(['easy', 'medium', 'tough'])
);

export const createQuestionSchema = z.object({
  question_no: z.number(),
  title: z.string().min(1),
  question: z.string().min(5),
  answer: z.string().min(1),
  difficulty: difficultyEnum,
  topics: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional()
});

export const updateQuestionSchema = z.object({
  title: z.string().optional(),
  question: z.string().optional(),
  answer: z.string().optional(),
  difficulty: difficultyEnum.optional(),
  topics: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional()
});