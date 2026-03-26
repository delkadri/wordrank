import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { userProfileStats, users } from '../db/schema/index.js';

export function createUser(user) {
  db.insert(users).values(user).run();
  return user;
}

export function findUserById(userId) {
  const [user] = db.select().from(users).where(eq(users.id, userId)).all();
  return user ?? null;
}

export function findUserByUsername(username) {
  const [user] = db.select().from(users).where(eq(users.username, username)).all();
  return user ?? null;
}

export function findUserByEmail(email) {
  if (!email) {
    return null;
  }

  const [user] = db.select().from(users).where(eq(users.email, email)).all();
  return user ?? null;
}

export function updateUserById(userId, values) {
  db.update(users).set(values).where(eq(users.id, userId)).run();
}

export function incrementUserSessionVersion(userId) {
  const user = findUserById(userId);

  if (!user) {
    return null;
  }

  const nextSessionVersion = (user.sessionVersion ?? 0) + 1;
  updateUserById(userId, { sessionVersion: nextSessionVersion });
  return nextSessionVersion;
}

export function listUsersWithStats() {
  return db
    .select({
      id: users.id,
      username: users.username,
      title: users.title,
      streak: users.streak,
      globalScore: userProfileStats.globalScore,
      validatedCountriesCount: userProfileStats.validatedCountriesCount,
      activeCountryCode: userProfileStats.activeCountryCode,
    })
    .from(users)
    .innerJoin(userProfileStats, eq(userProfileStats.userId, users.id))
    .all();
}
