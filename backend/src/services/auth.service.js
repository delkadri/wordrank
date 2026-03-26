import { randomUUID } from 'node:crypto';
import { AppError } from '../lib/errors.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import {
  createUser,
  findUserById,
  findUserByUsername,
  incrementUserSessionVersion,
} from '../repositories/users.repository.js';
import { ensureUserProgressState, getUserProgress } from './progress.service.js';

function now() {
  return new Date().toISOString();
}

export function registerUser(input) {
  const username = input.username.trim();

  if (findUserByUsername(username)) {
    throw new AppError(409, 'Username is already taken.');
  }

  const user = createUser({
    id: randomUUID(),
    username,
    email: null,
    passwordHash: hashPassword(input.password),
    sessionVersion: 0,
    title: 'Cartography Cadet',
    streak: 1,
    createdAt: now(),
    updatedAt: now(),
  });

  ensureUserProgressState(user.id);
  return user;
}

export function loginUser(input) {
  const user = findUserByUsername(input.username.trim());

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new AppError(401, 'Invalid username or password.');
  }

  return user;
}

export function getAuthenticatedUser(userId) {
  const user = findUserById(userId);

  if (!user) {
    throw new AppError(404, 'User not found.');
  }

  return getUserProgress(userId).user;
}

export function revokeUserSession(userId) {
  incrementUserSessionVersion(userId);
}
