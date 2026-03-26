/**
 * @typedef {'easy' | 'medium' | 'hard'} Difficulty
 * @typedef {'locked' | 'unlocked' | 'completed' | 'validated'} MapStatus
 *
 * @typedef {object} Country
 * @property {string} code
 * @property {string} name
 * @property {string} continent
 * @property {string} flag
 * @property {string} description
 * @property {MapStatus} mapStatus
 *
 * @typedef {object} Question
 * @property {string} id
 * @property {string} countryCode
 * @property {Difficulty} difficulty
 * @property {string} question
 * @property {[string, string, string, string]} options
 * @property {number} correctOption
 * @property {'text' | 'flag'} [optionType]
 *
 * @typedef {object} Quiz
 * @property {string} id
 * @property {string} countryCode
 * @property {Difficulty} difficulty
 * @property {string} title
 * @property {number} questionCount
 * @property {number} pointsPerCorrect
 * @property {Question[]} questions
 *
 * @typedef {object} DifficultyProgress
 * @property {boolean} unlocked
 * @property {boolean} completed
 * @property {number} bestScore
 *
 * @typedef {object} CountryProgress
 * @property {string} countryCode
 * @property {MapStatus} mapStatus
 * @property {number} totalScore
 * @property {boolean} validated
 * @property {{ easy: DifficultyProgress, medium: DifficultyProgress, hard: DifficultyProgress }} difficulties
 *
 * @typedef {object} LeaderboardEntry
 * @property {number} rank
 * @property {string} name
 * @property {number} globalScore
 * @property {number} validatedCountries
 * @property {string} favoriteCountryCode
 *
 * @typedef {object} CountryLeaderboardEntry
 * @property {number} rank
 * @property {string} name
 * @property {number} score
 * @property {boolean} validated
 *
 * @typedef {object} UserProfile
 * @property {string} id
 * @property {string} name
 * @property {string} title
 * @property {number} rank
 * @property {number} globalScore
 * @property {number} streak
 *
 * @typedef {object} UserProgress
 * @property {UserProfile} user
 * @property {string[]} unlockedCountryCodes
 * @property {string[]} validatedCountryCodes
 * @property {string[]} recentCountryCodes
 * @property {string} activeCountryCode
 * @property {import('../utils/quiz').QuizResult | null} lastQuizResult
 * @property {Record<string, CountryProgress>} countryProgress
 */

export {};
