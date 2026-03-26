import { getCountryLeaderboard, getGlobalLeaderboard } from '../services/leaderboard.service.js';
import {
  countryLeaderboardParamsSchema,
  leaderboardQuerySchema,
} from '../validation/leaderboard.schemas.js';

export async function globalLeaderboard(request) {
  const query = leaderboardQuerySchema.parse(request.query ?? {});
  return {
    entries: getGlobalLeaderboard(query.limit ?? 10),
  };
}

export async function countryLeaderboard(request) {
  const params = countryLeaderboardParamsSchema.parse(request.params);
  const query = leaderboardQuerySchema.parse(request.query ?? {});

  return {
    entries: getCountryLeaderboard(params.countryCode, query.limit ?? 10),
  };
}
