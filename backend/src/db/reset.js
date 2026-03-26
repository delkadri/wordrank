import { initializeDatabase } from './bootstrap.js';
import { sqlite } from './client.js';

initializeDatabase();

sqlite.exec(`
  DELETE FROM quiz_attempts;
  DELETE FROM user_country_progress;
  DELETE FROM user_profile_stats;
  DELETE FROM users;
`);

console.log('WorldRank user data reset. Countries were kept intact.');
