import { countries, countriesByCode } from '../data/countries';
import { difficultyMeta, difficultyOrder } from '../data/quizzes';
import { getCompletedDifficultyCount, getProgressPercent } from './progress';

export function getPlayedCountries(userProgress) {
  return countries.filter((country) => {
    const progress = userProgress.countryProgress[country.code];

    return (progress?.totalScore ?? 0) > 0 || getCompletedDifficultyCount(progress) > 0;
  });
}

export function getValidatedCountries(userProgress) {
  return userProgress.validatedCountryCodes
    .map((countryCode) => countriesByCode[countryCode])
    .filter(Boolean);
}

export function getBestCountries(userProgress, limit = 3) {
  return countries
    .map((country) => ({
      country,
      progress: userProgress.countryProgress[country.code],
      totalScore: userProgress.countryProgress[country.code]?.totalScore ?? 0,
    }))
    .filter((entry) => entry.totalScore > 0)
    .sort((left, right) => {
      if (right.totalScore !== left.totalScore) {
        return right.totalScore - left.totalScore;
      }

      return left.country.name.localeCompare(right.country.name);
    })
    .slice(0, limit);
}

export function getProfileProgressSummary(userProgress) {
  const playedCountries = getPlayedCountries(userProgress);
  const validatedCountries = getValidatedCountries(userProgress);
  const completedLevels = countries.reduce((total, country) => {
    return total + getCompletedDifficultyCount(userProgress.countryProgress[country.code]);
  }, 0);
  const totalLevels = countries.length * difficultyOrder.length;
  const averageCountryCompletion = countries.reduce((total, country) => {
    return total + getProgressPercent(userProgress.countryProgress[country.code]);
  }, 0) / countries.length;

  return {
    playedCountriesCount: playedCountries.length,
    validatedCountriesCount: validatedCountries.length,
    completedLevels,
    totalLevels,
    averageCountryCompletion: Math.round(averageCountryCompletion),
  };
}

export function getAchievements(userProgress) {
  const validatedCountries = getValidatedCountries(userProgress);
  const perfectScoreUnlocked = countries.some((country) =>
    difficultyOrder.some((difficulty) => {
      const bestScore =
        userProgress.countryProgress[country.code]?.difficulties[difficulty]?.bestScore ?? 0;
      const perfectScore = 10 * difficultyMeta[difficulty].pointsPerCorrect;

      return bestScore === perfectScore;
    }),
  );

  return [
    {
      id: 'first-country-completed',
      label: 'First Country Completed',
      description: 'Validate one country by clearing Hard mode.',
      unlocked: validatedCountries.length >= 1,
    },
    {
      id: 'three-countries-validated',
      label: '3 Countries Validated',
      description: 'Validate three countries to become a rising map specialist.',
      unlocked: validatedCountries.length >= 3,
    },
    {
      id: 'perfect-score',
      label: 'Perfect Score',
      description: 'Earn the maximum possible score on any quiz difficulty.',
      unlocked: perfectScoreUnlocked,
    },
  ];
}
