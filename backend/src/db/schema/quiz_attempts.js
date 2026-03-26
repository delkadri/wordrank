import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { countries } from './countries.js';
import { users } from './users.js';

export const quizAttempts = sqliteTable('quiz_attempts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  countryCode: text('country_code')
    .notNull()
    .references(() => countries.code, { onDelete: 'cascade' }),
  difficulty: text('difficulty').notNull(),
  score: integer('score').notNull(),
  correctAnswers: integer('correct_answers').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  createdAt: text('created_at').notNull(),
});
