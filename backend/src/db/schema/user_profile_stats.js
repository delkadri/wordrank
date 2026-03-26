import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { countries } from './countries.js';
import { users } from './users.js';

export const userProfileStats = sqliteTable('user_profile_stats', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  globalScore: integer('global_score').notNull().default(0),
  validatedCountriesCount: integer('validated_countries_count').notNull().default(0),
  recentCountryCodes: text('recent_country_codes').notNull().default('[]'),
  activeCountryCode: text('active_country_code').references(() => countries.code),
  lastQuizResult: text('last_quiz_result'),
  updatedAt: text('updated_at').notNull(),
});
