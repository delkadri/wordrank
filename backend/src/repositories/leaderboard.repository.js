import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { userCountryProgress, userProfileStats, users } from '../db/schema/index.js';

export function listGlobalLeaderboardRows() {
  return db
    .select({
      userId: users.id,
      username: users.username,
      globalScore: userProfileStats.globalScore,
      validatedCountriesCount: userProfileStats.validatedCountriesCount,
      activeCountryCode: userProfileStats.activeCountryCode,
    })
    .from(users)
    .innerJoin(userProfileStats, eq(userProfileStats.userId, users.id))
    .all();
}

export function listAllCountryProgressRows() {
  return db
    .select({
      userId: userCountryProgress.userId,
      countryCode: userCountryProgress.countryCode,
      totalScore: userCountryProgress.totalScore,
      validated: userCountryProgress.validated,
    })
    .from(userCountryProgress)
    .all();
}

export function listCountryLeaderboardRows(countryCode) {
  return db
    .select({
      userId: users.id,
      username: users.username,
      totalScore: userCountryProgress.totalScore,
      validated: userCountryProgress.validated,
    })
    .from(userCountryProgress)
    .innerJoin(users, eq(users.id, userCountryProgress.userId))
    .where(eq(userCountryProgress.countryCode, countryCode))
    .all();
}
