import {
  countryLeaderboard,
  globalLeaderboard,
} from '../controllers/leaderboard.controller.js';

export async function leaderboardRoutes(app) {
  app.get('/global', globalLeaderboard);
  app.get('/countries/:countryCode', countryLeaderboard);
}
