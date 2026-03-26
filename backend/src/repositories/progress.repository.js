import { and, eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  countries,
  quizAttempts,
  userCountryProgress,
  userProfileStats,
} from '../db/schema/index.js';

export function listCountries() {
  return db.select().from(countries).all();
}

export function getCountryByCode(countryCode) {
  const [country] = db.select().from(countries).where(eq(countries.code, countryCode)).all();
  return country ?? null;
}

export function createUserProfileStats(record) {
  db.insert(userProfileStats).values(record).run();
  return record;
}

export function getUserProfileStats(userId) {
  const [stats] = db
    .select()
    .from(userProfileStats)
    .where(eq(userProfileStats.userId, userId))
    .all();
  return stats ?? null;
}

export function updateUserProfileStats(userId, values) {
  db.update(userProfileStats).set(values).where(eq(userProfileStats.userId, userId)).run();
}

export function listUserCountryProgress(userId) {
  return db
    .select()
    .from(userCountryProgress)
    .where(eq(userCountryProgress.userId, userId))
    .all();
}

export function getUserCountryProgress(userId, countryCode) {
  const [row] = db
    .select()
    .from(userCountryProgress)
    .where(
      and(
        eq(userCountryProgress.userId, userId),
        eq(userCountryProgress.countryCode, countryCode),
      ),
    )
    .all();

  return row ?? null;
}

export function upsertUserCountryProgress(record) {
  db.insert(userCountryProgress)
    .values(record)
    .onConflictDoUpdate({
      target: [userCountryProgress.userId, userCountryProgress.countryCode],
      set: {
        bestEasyScore: record.bestEasyScore,
        bestMediumScore: record.bestMediumScore,
        bestHardScore: record.bestHardScore,
        easyCompleted: record.easyCompleted,
        mediumCompleted: record.mediumCompleted,
        hardCompleted: record.hardCompleted,
        validated: record.validated,
        totalScore: record.totalScore,
        updatedAt: record.updatedAt,
      },
    })
    .run();
}

export function createQuizAttempt(record) {
  db.insert(quizAttempts).values(record).run();
}
