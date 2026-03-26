import { countriesByCode } from './countries.js';
import { questionsByCountryCode } from './questions.js';

/** @typedef {import('./types').Difficulty} Difficulty */
/** @typedef {import('./types').Quiz} Quiz */

export const difficultyOrder = ['easy', 'medium', 'hard'];

export const difficultyMeta = {
  easy: { label: 'Easy', pointsPerCorrect: 1 },
  medium: { label: 'Medium', pointsPerCorrect: 2 },
  hard: { label: 'Hard', pointsPerCorrect: 3 },
};

/** @type {Quiz[]} */
export const quizzes = Object.entries(questionsByCountryCode).flatMap(
  ([countryCode, difficultyQuestions]) =>
    difficultyOrder.map((difficulty) => ({
      id: `${countryCode}-${difficulty}`,
      countryCode,
      difficulty,
      title: `${countriesByCode[countryCode].name} ${difficultyMeta[difficulty].label}`,
      questionCount: difficultyQuestions[difficulty].length,
      pointsPerCorrect: difficultyMeta[difficulty].pointsPerCorrect,
      questions: difficultyQuestions[difficulty],
    })),
);

export const quizzesById = Object.fromEntries(
  quizzes.map((quiz) => [quiz.id, quiz]),
);

/**
 * @param {string} countryCode
 * @param {Difficulty} difficulty
 */
export function getQuiz(countryCode, difficulty) {
  return quizzesById[`${countryCode}-${difficulty}`] ?? null;
}
