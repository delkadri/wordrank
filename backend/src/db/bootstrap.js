import { seedCountries } from './seeds/countries.js';
import { db, sqlite } from './client.js';
import { countries } from './schema/index.js';

export function initializeDatabase() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      session_version INTEGER NOT NULL DEFAULT 0,
      title TEXT NOT NULL DEFAULT 'Cartography Cadet',
      streak INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS countries (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      continent TEXT NOT NULL,
      flag TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_profile_stats (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      global_score INTEGER NOT NULL DEFAULT 0,
      validated_countries_count INTEGER NOT NULL DEFAULT 0,
      recent_country_codes TEXT NOT NULL DEFAULT '[]',
      active_country_code TEXT REFERENCES countries(code),
      last_quiz_result TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_country_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      country_code TEXT NOT NULL REFERENCES countries(code) ON DELETE CASCADE,
      best_easy_score INTEGER NOT NULL DEFAULT 0,
      best_medium_score INTEGER NOT NULL DEFAULT 0,
      best_hard_score INTEGER NOT NULL DEFAULT 0,
      easy_completed INTEGER NOT NULL DEFAULT 0,
      medium_completed INTEGER NOT NULL DEFAULT 0,
      hard_completed INTEGER NOT NULL DEFAULT 0,
      validated INTEGER NOT NULL DEFAULT 0,
      total_score INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, country_code)
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      country_code TEXT NOT NULL REFERENCES countries(code) ON DELETE CASCADE,
      difficulty TEXT NOT NULL,
      score INTEGER NOT NULL,
      correct_answers INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const userColumns = sqlite.prepare(`PRAGMA table_info(users)`).all();
  const hasSessionVersion = userColumns.some((column) => column.name === 'session_version');

  if (!hasSessionVersion) {
    sqlite.exec(`
      ALTER TABLE users
      ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0;
    `);
  }

  db.insert(countries).values(seedCountries).onConflictDoNothing().run();
}
