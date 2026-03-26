/**
 * @typedef {object} QuizResult
 * @property {string} countryCode
 * @property {import('../data/types').Difficulty} difficulty
 * @property {number} score
 * @property {number} correctAnswers
 * @property {number} totalQuestions
 * @property {number} pointsPerCorrect
 * @property {number[]} selectedAnswers
 */

/**
 * @param {import('../data/types').Quiz} quiz
 * @param {number[]} selectedAnswers
 */
export function calculateQuizResult(quiz, selectedAnswers) {
  const correctAnswers = quiz.questions.reduce((total, question, index) => {
    return total + (selectedAnswers[index] === question.correctOption ? 1 : 0);
  }, 0);

  return {
    countryCode: quiz.countryCode,
    difficulty: quiz.difficulty,
    score: correctAnswers * quiz.pointsPerCorrect,
    correctAnswers,
    totalQuestions: quiz.questionCount,
    pointsPerCorrect: quiz.pointsPerCorrect,
    selectedAnswers,
  };
}
