import { countries } from '../data/countries';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createDefaultCountryProgress(countryCode) {
  return {
    countryCode,
    mapStatus: 'unlocked',
    totalScore: 0,
    validated: false,
    difficulties: {
      easy: { unlocked: true, completed: false, bestScore: 0 },
      medium: { unlocked: false, completed: false, bestScore: 0 },
      hard: { unlocked: false, completed: false, bestScore: 0 },
    },
  };
}

function getCountryMapStatus(countryProgress) {
  if (countryProgress.difficulties.hard.completed) {
    return 'validated';
  }

  if (countryProgress.difficulties.medium.completed) {
    return 'completed';
  }

  return 'unlocked';
}

export function createInitialUserProgress() {
  return recomputeUserProgress({
    user: {
      id: '',
      name: '',
      title: 'Explorer',
      rank: 0,
      globalScore: 0,
      streak: 0,
    },
    unlockedCountryCodes: countries.map((country) => country.code),
    validatedCountryCodes: [],
    recentCountryCodes: [],
    activeCountryCode: countries[0]?.code ?? '',
    lastQuizResult: null,
    countryProgress: {},
  });
}

export function recomputeUserProgress(progress) {
  const nextProgress = clone(progress);

  countries.forEach((country) => {
    const countryProgress =
      nextProgress.countryProgress[country.code] ?? createDefaultCountryProgress(country.code);

    countryProgress.difficulties.easy.unlocked = true;
    countryProgress.difficulties.medium.unlocked =
      countryProgress.difficulties.easy.completed;
    countryProgress.difficulties.hard.unlocked =
      countryProgress.difficulties.medium.completed;
    countryProgress.validated = countryProgress.difficulties.hard.completed;
    countryProgress.totalScore =
      countryProgress.difficulties.easy.bestScore +
      countryProgress.difficulties.medium.bestScore +
      countryProgress.difficulties.hard.bestScore;
    countryProgress.mapStatus = getCountryMapStatus(countryProgress);

    nextProgress.countryProgress[country.code] = countryProgress;
  });

  nextProgress.validatedCountryCodes = countries
    .filter((country) => nextProgress.countryProgress[country.code].validated)
    .map((country) => country.code);

  nextProgress.unlockedCountryCodes = countries.map((country) => country.code);
  nextProgress.recentCountryCodes = Array.from(
    new Set(
      (nextProgress.recentCountryCodes ?? []).filter((countryCode) =>
        countries.some((country) => country.code === countryCode),
      ),
    ),
  ).slice(0, 5);

  if (!countries.some((country) => country.code === nextProgress.activeCountryCode)) {
    nextProgress.activeCountryCode = countries[0]?.code ?? '';
  }

  nextProgress.lastQuizResult = nextProgress.lastQuizResult ?? null;
  nextProgress.user = {
    ...nextProgress.user,
    globalScore: countries.reduce(
      (total, country) => total + nextProgress.countryProgress[country.code].totalScore,
      0,
    ),
  };

  return nextProgress;
}
