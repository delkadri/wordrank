import 'dotenv/config';

export default {
  schema: './src/db/schema/*.js',
  out: './src/db/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.DATABASE_FILE ?? './data/worldrank.sqlite',
  },
};
