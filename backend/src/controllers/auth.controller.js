import { env } from '../config/env.js';
import { signAuthToken } from '../lib/jwt.js';
import { verifyAuthToken } from '../lib/jwt.js';
import {
  getAuthenticatedUser,
  loginUser,
  registerUser,
  revokeUserSession,
} from '../services/auth.service.js';
import { loginSchema, registerSchema } from '../validation/auth.schemas.js';

function useSecureCookies() {
  return env.frontendOrigin.startsWith('https://');
}

function setSessionCookie(reply, user) {
  const token = signAuthToken({
    userId: user.id,
    username: user.username,
    sessionVersion: user.sessionVersion ?? 0,
  });

  reply.setCookie(env.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: useSecureCookies(),
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function register(request, reply) {
  const input = registerSchema.parse(request.body);
  const user = registerUser(input);

  setSessionCookie(reply, user);
  return {
    user: getAuthenticatedUser(user.id),
  };
}

export async function login(request, reply) {
  const input = loginSchema.parse(request.body);
  const user = loginUser(input);

  setSessionCookie(reply, user);
  return {
    user: getAuthenticatedUser(user.id),
  };
}

export async function logout(_request, reply) {
  const token = _request.cookies[env.cookieName];

  if (token) {
    try {
      const payload = verifyAuthToken(token);
      revokeUserSession(payload.userId);
    } catch {
      // Ignore invalid tokens and still clear the browser cookie.
    }
  }

  reply.setCookie(env.cookieName, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: useSecureCookies(),
    maxAge: 0,
    expires: new Date(0),
  });

  return {
    success: true,
  };
}

export async function me(request) {
  return {
    user: getAuthenticatedUser(request.user.userId),
  };
}
