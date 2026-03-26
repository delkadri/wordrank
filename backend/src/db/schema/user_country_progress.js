import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { countries } from './countries.js';
import { users } from './users.js';

export const userCountryProgress = sqliteTable(
  'user_country_progress',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    countryCode: text('country_code')
      .notNull()
      .references(() => countries.code, { onDelete: 'cascade' }),
    bestEasyScore: integer('best_easy_score').notNull().default(0),
    bestMediumScore: integer('best_medium_score').notNull().default(0),
    bestHardScore: integer('best_hard_score').notNull().default(0),
    easyCompleted: integer('easy_completed', { mode: 'boolean' }).notNull().default(false),
    mediumCompleted: integer('medium_completed', { mode: 'boolean' })
      .notNull()
      .default(false),
    hardCompleted: integer('hard_completed', { mode: 'boolean' }).notNull().default(false),
    validated: integer('validated', { mode: 'boolean' }).notNull().default(false),
    totalScore: integer('total_score').notNull().default(0),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => ({
    userCountryUnique: uniqueIndex('user_country_progress_user_country_idx').on(
      table.userId,
      table.countryCode,
    ),
  }),
);
