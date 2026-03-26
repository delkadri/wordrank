import { z } from 'zod';

export const leaderboardQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const countryLeaderboardParamsSchema = z.object({
  countryCode: z.string().trim().length(2),
});
