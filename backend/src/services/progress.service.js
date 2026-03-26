import { AppError } from '../lib/errors.js';
import { updateUserById } from '../repositories/users.repository.js';
import {
  createQuizAttempt,
  createUserProfileStats,
  getCountryByCode,
  getUserCountryProgress,
  getUserProfileStats,
  listCountries,
  listUserCountryProgress,
  updateUserProfileStats,
  upsertUserCountryProgress,
} from '../repositories/progress.repository.js';
import { listGlobalLeaderboardRows } from '../repositories/leaderboard.repository.js';
import { findUserById } from '../repositories/users.repository.js';

function now() {
  return new Date().toISOString();
}

function parseJson(value, fallback) {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function getCountryMapStatus(row) {
  if (row.hardCompleted) {
    return 'validated';
  }

  if (row.mediumCompleted) {
    return 'completed';
  }

  return 'unlocked';
}

function createDefaultCountryProgressRow(userId, countryCode) {
  return {
    userId,
    countryCode,
    bestEasyScore: 0,
    bestMediumScore: 0,
    bestHardScore: 0,
    easyCompleted: false,
    mediumCompleted: false,
    hardCompleted: false,
    validated: false,
    totalScore: 0,
    updatedAt: now(),
  };
}

function normalizeCountryProgress(row) {
  return {
    countryCode: row.countryCode,
    mapStatus: getCountryMapStatus(row),
    totalScore: row.totalScore,
    validated: Boolean(row.validated),
    difficulties: {
      easy: {
        unlocked: true,
        completed: Boolean(row.easyCompleted),
        bestScore: row.bestEasyScore,
      },
      medium: {
        unlocked: Boolean(row.easyCompleted),
        completed: Boolean(row.mediumCompleted),
        bestScore: row.bestMediumScore,
      },
      hard: {
        unlocked: Boolean(row.mediumCompleted),
        completed: Boolean(row.hardCompleted),
        bestScore: row.bestHardScore,
      },
    },
  };
}

function sortGlobalUsers(entries) {
  return [...entries].sort((left, right) => {
    if (right.globalScore !== left.globalScore) {
      return right.globalScore - left.globalScore;
    }

    if (right.validatedCountriesCount !== left.validatedCountriesCount) {
      return right.validatedCountriesCount - left.validatedCountriesCount;
    }

    return left.username.localeCompare(right.username);
  });
}

function getUserRank(userId) {
  const sortedUsers = sortGlobalUsers(listGlobalLeaderboardRows());
  const rank = sortedUsers.findIndex((entry) => entry.userId === userId);
  return rank >= 0 ? rank + 1 : 1;
}

function dedupeRecentCountryCodes(countryCodes, validCountryCodes) {
  return Array.from(
    new Set(
      (countryCodes ?? []).filter((countryCode) => validCountryCodes.includes(countryCode)),
    ),
  ).slice(0, 5);
}

function normalizeResultPayload(result) {
  if (!result || typeof result !== 'object') {
    return null;
  }

  return {
    countryCode: String(result.countryCode ?? '').toLowerCase(),
    difficulty: result.difficulty,
    score: Number(result.score ?? 0),
    correctAnswers: Number(result.correctAnswers ?? 0),
    totalQuestions: Number(result.totalQuestions ?? 0),
    pointsPerCorrect: Number(result.pointsPerCorrect ?? 0),
    selectedAnswers: Array.isArray(result.selectedAnswers) ? result.selectedAnswers : [],
  };
}

function buildUserProgressPayload(user, stats, countryRows, countryDefinitions) {
  const rank = getUserRank(user.id);
  const countryProgress = Object.fromEntries(
    countryDefinitions.map((country) => {
      const row = countryRows.find((entry) => entry.countryCode === country.code);
      return [country.code, normalizeCountryProgress(row)];
    }),
  );

  const validCountryCodes = countryDefinitions.map((country) => country.code);
  const recentCountryCodes = dedupeRecentCountryCodes(
    parseJson(stats.recentCountryCodes, []),
    validCountryCodes,
  );
  const activeCountryCode = validCountryCodes.includes(stats.activeCountryCode)
    ? stats.activeCountryCode
    : validCountryCodes[0] ?? '';

  return {
    user: {
      id: user.id,
      name: user.username,
      title: user.title,
      rank,
      globalScore: stats.globalScore,
      streak: user.streak,
    },
    unlockedCountryCodes: validCountryCodes,
    validatedCountryCodes: countryDefinitions
      .filter((country) => countryProgress[country.code].validated)
      .map((country) => country.code),
    recentCountryCodes,
    activeCountryCode,
    lastQuizResult: parseJson(stats.lastQuizResult, null),
    countryProgress,
  };
}

function recomputeCountryRow(row) {
  const bestEasyScore = Math.max(0, Number(row.bestEasyScore ?? 0));
  const bestMediumScore = Math.max(0, Number(row.bestMediumScore ?? 0));
  const bestHardScore = Math.max(0, Number(row.bestHardScore ?? 0));
  const easyCompleted = Boolean(row.easyCompleted);
  const mediumCompleted = Boolean(row.mediumCompleted);
  const hardCompleted = Boolean(row.hardCompleted);

  return {
    ...row,
    bestEasyScore,
    bestMediumScore,
    bestHardScore,
    easyCompleted,
    mediumCompleted,
    hardCompleted,
    validated: hardCompleted,
    totalScore: bestEasyScore + bestMediumScore + bestHardScore,
    updatedAt: row.updatedAt ?? now(),
  };
}

function syncUserProfileStats(userId, extraValues = {}) {
  const countryRows = listUserCountryProgress(userId);
  const globalScore = countryRows.reduce((total, row) => total + row.totalScore, 0);
  const validatedCountriesCount = countryRows.filter((row) => row.validated).length;

  updateUserProfileStats(userId, {
    globalScore,
    validatedCountriesCount,
    updatedAt: now(),
    ...extraValues,
  });
}

export function ensureUserProgressState(userId) {
  const countryDefinitions = listCountries();

  if (countryDefinitions.length === 0) {
    throw new AppError(500, 'No countries are available in the backend seed data.');
  }

  let stats = getUserProfileStats(userId);

  if (!stats) {
    createUserProfileStats({
      userId,
      globalScore: 0,
      validatedCountriesCount: 0,
      recentCountryCodes: '[]',
      activeCountryCode: countryDefinitions[0].code,
      lastQuizResult: null,
      updatedAt: now(),
    });
    stats = getUserProfileStats(userId);
  }

  const countryRows = listUserCountryProgress(userId);
  const existingCountryCodes = new Set(countryRows.map((row) => row.countryCode));

  countryDefinitions
    .filter((country) => !existingCountryCodes.has(country.code))
    .forEach((country) => {
      upsertUserCountryProgress(createDefaultCountryProgressRow(userId, country.code));
    });
}

export function getUserProgress(userId) {
  ensureUserProgressState(userId);

  const user = findUserById(userId);

  if (!user) {
    throw new AppError(404, 'User not found.');
  }

  const stats = getUserProfileStats(userId);
  const countryDefinitions = listCountries();
  const countryRows = listUserCountryProgress(userId).map(recomputeCountryRow);

  return buildUserProgressPayload(user, stats, countryRows, countryDefinitions);
}

export function getCountryProgress(userId, countryCode) {
  ensureUserProgressState(userId);

  const normalizedCountryCode = countryCode.toLowerCase();
  const country = getCountryByCode(normalizedCountryCode);

  if (!country) {
    throw new AppError(404, 'Country not found.');
  }

  const row = getUserCountryProgress(userId, normalizedCountryCode);
  return {
    country,
    progress: normalizeCountryProgress(recomputeCountryRow(row)),
  };
}

export function importLocalProgress(userId, incomingProgress) {
  ensureUserProgressState(userId);

  const user = findUserById(userId);
  const countryDefinitions = listCountries();
  const validCountryCodes = countryDefinitions.map((country) => country.code);
  const payload = incomingProgress?.progress ?? {};
  const incomingCountryProgress = payload.countryProgress ?? {};

  countryDefinitions.forEach((country) => {
    const source = incomingCountryProgress[country.code] ?? {};
    const difficulties = source.difficulties ?? {};
    const nextRow = recomputeCountryRow({
      userId,
      countryCode: country.code,
      bestEasyScore: Number(difficulties.easy?.bestScore ?? 0),
      bestMediumScore: Number(difficulties.medium?.bestScore ?? 0),
      bestHardScore: Number(difficulties.hard?.bestScore ?? 0),
      easyCompleted: Boolean(difficulties.easy?.completed),
      mediumCompleted: Boolean(difficulties.medium?.completed),
      hardCompleted: Boolean(difficulties.hard?.completed),
      updatedAt: now(),
    });

    upsertUserCountryProgress(nextRow);
  });

  if (payload.user?.title || Number.isInteger(payload.user?.streak)) {
    updateUserById(userId, {
      title: payload.user?.title ?? user.title,
      streak: Number.isInteger(payload.user?.streak) ? payload.user.streak : user.streak,
      updatedAt: now(),
    });
  }

  const recentCountryCodes = dedupeRecentCountryCodes(
    payload.recentCountryCodes,
    validCountryCodes,
  );
  const activeCountryCode = validCountryCodes.includes(payload.activeCountryCode)
    ? payload.activeCountryCode
    : validCountryCodes[0];
  const lastQuizResult = normalizeResultPayload(payload.lastQuizResult);

  syncUserProfileStats(userId, {
    recentCountryCodes: JSON.stringify(recentCountryCodes),
    activeCountryCode,
    lastQuizResult: lastQuizResult ? JSON.stringify(lastQuizResult) : null,
  });

  return getUserProgress(userId);
}

export function recordQuizResult(userId, result) {
  ensureUserProgressState(userId);

  const normalizedCountryCode = result.countryCode.toLowerCase();
  const country = getCountryByCode(normalizedCountryCode);

  if (!country) {
    throw new AppError(404, 'Country not found.');
  }

  const currentRow = getUserCountryProgress(userId, normalizedCountryCode);

  if (!currentRow) {
    throw new AppError(404, 'Country progress not found.');
  }

  const nextRow = recomputeCountryRow({
    ...currentRow,
    bestEasyScore:
      result.difficulty === 'easy'
        ? Math.max(currentRow.bestEasyScore, result.score)
        : currentRow.bestEasyScore,
    bestMediumScore:
      result.difficulty === 'medium'
        ? Math.max(currentRow.bestMediumScore, result.score)
        : currentRow.bestMediumScore,
    bestHardScore:
      result.difficulty === 'hard'
        ? Math.max(currentRow.bestHardScore, result.score)
        : currentRow.bestHardScore,
    easyCompleted: currentRow.easyCompleted || result.difficulty === 'easy',
    mediumCompleted: currentRow.mediumCompleted || result.difficulty === 'medium',
    hardCompleted: currentRow.hardCompleted || result.difficulty === 'hard',
    updatedAt: now(),
  });

  const previousBestScore =
    result.difficulty === 'easy'
      ? currentRow.bestEasyScore
      : result.difficulty === 'medium'
        ? currentRow.bestMediumScore
        : currentRow.bestHardScore;

  upsertUserCountryProgress(nextRow);

  createQuizAttempt({
    userId,
    countryCode: normalizedCountryCode,
    difficulty: result.difficulty,
    score: result.score,
    correctAnswers: result.correctAnswers,
    totalQuestions: result.totalQuestions,
    createdAt: now(),
  });

  const stats = getUserProfileStats(userId);
  const recentCountryCodes = dedupeRecentCountryCodes(
    [
      normalizedCountryCode,
      ...parseJson(stats.recentCountryCodes, []),
    ],
    listCountries().map((countryDefinition) => countryDefinition.code),
  );
  const lastQuizResult = normalizeResultPayload({
    ...result,
    countryCode: normalizedCountryCode,
  });

  syncUserProfileStats(userId, {
    recentCountryCodes: JSON.stringify(recentCountryCodes),
    activeCountryCode: normalizedCountryCode,
    lastQuizResult: JSON.stringify(lastQuizResult),
  });

  return {
    userProgress: getUserProgress(userId),
    countryProgress: normalizeCountryProgress(nextRow),
    resultSummary: {
      previousBestScore,
      bestScore:
        result.difficulty === 'easy'
          ? nextRow.bestEasyScore
          : result.difficulty === 'medium'
            ? nextRow.bestMediumScore
            : nextRow.bestHardScore,
      isNewBest:
        (result.difficulty === 'easy'
          ? nextRow.bestEasyScore
          : result.difficulty === 'medium'
            ? nextRow.bestMediumScore
            : nextRow.bestHardScore) > previousBestScore,
    },
  };
}
