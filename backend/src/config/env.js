import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().min(1).default('localhost'),
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_FILE: z.string().min(1).default('./data/worldrank.sqlite'),
  JWT_SECRET: z.string().min(12).default('change-this-secret'),
  COOKIE_NAME: z.string().min(1).default('worldrank_session'),
});

const parsedEnv = envSchema.parse(process.env);

export const env = {
  port: parsedEnv.PORT,
  host: parsedEnv.HOST,
  frontendOrigin: parsedEnv.FRONTEND_ORIGIN,
  databaseFile: path.resolve(process.cwd(), parsedEnv.DATABASE_FILE),
  jwtSecret: parsedEnv.JWT_SECRET,
  cookieName: parsedEnv.COOKIE_NAME,
};
