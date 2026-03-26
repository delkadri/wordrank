import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const countries = sqliteTable('countries', {
  code: text('code').primaryKey(),
  name: text('name').notNull(),
  continent: text('continent').notNull(),
  flag: text('flag').notNull(),
  description: text('description').notNull(),
});
