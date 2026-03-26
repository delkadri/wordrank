import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { verifyAuthToken } from '../lib/jwt.js';
import { findUserById } from '../repositories/users.repository.js';

export async function registerAuth(app) {
  app.decorateRequest('user', null);

  app.decorate('authenticate', async (request) => {
    const token = request.cookies[env.cookieName];

    if (!token) {
      throw new AppError(401, 'Authentication required.');
    }

    try {
      const payload = verifyAuthToken(token);
      const user = findUserById(payload.userId);

      if (!user) {
        throw new AppError(401, 'Authentication required.');
      }

      if ((payload.sessionVersion ?? -1) !== (user.sessionVersion ?? 0)) {
        throw new AppError(401, 'Invalid or expired session.');
      }

      request.user = payload;
    } catch {
      throw new AppError(401, 'Invalid or expired session.');
    }
  });
}
