import { z } from 'zod';

export const difficultySchema = z.enum(['easy', 'medium', 'hard']);

export const countryCodeSchema = z.object({
  countryCode: z.string().trim().length(2),
});

export const importLocalProgressSchema = z.object({
  progress: z.record(z.any()),
});

export const quizResultSchema = z.object({
  countryCode: z.string().trim().length(2),
  difficulty: difficultySchema,
  score: z.number().int().min(0),
  correctAnswers: z.number().int().min(0),
  totalQuestions: z.number().int().positive(),
  pointsPerCorrect: z.number().int().positive().optional(),
  selectedAnswers: z.array(z.number().int()).optional(),
});
