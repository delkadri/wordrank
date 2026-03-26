import {
  getCountryProgress,
  getUserProgress,
  importLocalProgress,
  recordQuizResult,
} from '../services/progress.service.js';
import {
  countryCodeSchema,
  importLocalProgressSchema,
  quizResultSchema,
} from '../validation/progress.schemas.js';

export async function getProgress(request) {
  return {
    userProgress: getUserProgress(request.user.userId),
  };
}

export async function importProgress(request) {
  const input = importLocalProgressSchema.parse(request.body);

  return {
    userProgress: importLocalProgress(request.user.userId, input),
  };
}

export async function submitQuizResult(request) {
  const result = quizResultSchema.parse(request.body);
  return recordQuizResult(request.user.userId, result);
}

export async function getCountry(request) {
  const params = countryCodeSchema.parse(request.params);
  return getCountryProgress(request.user.userId, params.countryCode);
}
