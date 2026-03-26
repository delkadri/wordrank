import { login, logout, me, register } from '../controllers/auth.controller.js';

export async function authRoutes(app) {
  app.post('/register', register);
  app.post('/login', login);
  app.post('/logout', logout);
  app.get('/me', { onRequest: [app.authenticate] }, me);
}
