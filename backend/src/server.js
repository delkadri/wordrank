import { initializeDatabase } from './db/bootstrap.js';
import { buildApp } from './app.js';
import { env } from './config/env.js';

initializeDatabase();

const app = buildApp();

try {
  await app.listen({
    port: env.port,
    host: env.host,
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
