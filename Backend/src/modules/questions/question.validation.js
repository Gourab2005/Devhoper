import { z } from 'zod';

export const createQuestionSchema = z.object({
  question_no: z.number(),
  title: z.string().min(1),
  question: z.string().min(5),
  answer: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'tough']),
  topics: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional()
});

export const updateQuestionSchema = z.object({
  title: z.string().optional(),
  question: z.string().optional(),
  answer: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'tough']).optional(),
  topics: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional()
});