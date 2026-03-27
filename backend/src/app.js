import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import Fastify from 'fastify';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { AppError } from './lib/errors.js';
import { registerAuth } from './plugins/auth.js';
import { authRoutes } from './routes/auth.routes.js';
import { leaderboardRoutes } from './routes/leaderboard.routes.js';
import { progressRoutes } from './routes/progress.routes.js';

export function buildApp() {
  const app = Fastify({
    logger: true,
    trustProxy: true,
  });

  const allowedOrigins = new Set([
    env.frontendOrigin,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);

  app.register(fastifyCors, {
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin not allowed by CORS.'), false);
    },
    credentials: true,
  });

  app.register(fastifyCookie, {
    parseOptions: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    },
  });

  app.addHook('onSend', async (request, reply, payload) => {
    if (request.url.startsWith('/api/')) {
      reply.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      reply.header('Pragma', 'no-cache');
      reply.header('Expires', '0');
      reply.header('Surrogate-Control', 'no-store');
    }

    return payload;
  });

  registerAuth(app);

  app.get('/api/health', async () => ({
    status: 'ok',
  }));

  app.register(authRoutes, { prefix: '/api/auth' });
  app.register(progressRoutes, { prefix: '/api/me' });
  app.register(leaderboardRoutes, { prefix: '/api/leaderboards' });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      reply.code(400).send({
        error: 'Validation failed.',
        details: error.flatten(),
      });
      return;
    }

    if (error instanceof AppError) {
      reply.code(error.statusCode).send({
        error: error.message,
      });
      return;
    }

    app.log.error(error);
    reply.code(500).send({
      error: 'Internal server error.',
    });
  });

  return app;
}
