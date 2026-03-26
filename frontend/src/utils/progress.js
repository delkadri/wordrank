/**
 * @param {import('../data/types').CountryProgress | undefined} countryProgress
 */
export function getCompletedDifficultyCount(countryProgress) {
  if (!countryProgress) {
    return 0;
  }

  return Object.values(countryProgress.difficulties).filter(
    (difficulty) => difficulty.completed,
  ).length;
}

/**
 * @param {import('../data/types').CountryProgress | undefined} countryProgress
 */
export function getProgressPercent(countryProgress) {
  return Math.round((getCompletedDifficultyCount(countryProgress) / 3) * 100);
}

/**
 * @param {import('../data/types').CountryProgress | undefined} countryProgress
 */
export function getCountryDashboardStatus(countryProgress) {
  if (countryProgress?.difficulties.hard.completed) {
    return {
      key: 'validated',
      label: 'Hard completed / validated',
      shortLabel: 'Validated',
      tone: 'border-emerald-300/40 bg-emerald-400/15 text-emerald-100',
      glow: 'shadow-[0_18px_50px_rgba(16,185,129,0.22)]',
      dot: 'bg-emerald-300',
    };
  }

  if (countryProgress?.difficulties.medium.completed) {
    return {
      key: 'medium',
      label: 'Medium completed',
      shortLabel: 'Medium complete',
      tone: 'border-sky-300/40 bg-sky-400/15 text-sky-100',
      glow: 'shadow-[0_18px_50px_rgba(56,189,248,0.22)]',
      dot: 'bg-sky-300',
    };
  }

  if (countryProgress?.difficulties.easy.completed) {
    return {
      key: 'easy',
      label: 'Easy completed',
      shortLabel: 'Easy complete',
      tone: 'border-amber-300/40 bg-amber-300/15 text-amber-100',
      glow: 'shadow-[0_18px_50px_rgba(251,191,36,0.18)]',
      dot: 'bg-amber-300',
    };
  }

  return {
    key: 'not-started',
    label: 'Not started',
    shortLabel: 'Not started',
    tone: 'border-slate-300/15 bg-slate-300/8 text-slate-200',
    glow: 'shadow-[0_18px_50px_rgba(15,23,42,0.28)]',
    dot: 'bg-slate-400',
  };
}

/**
 * @param {import('../data/types').CountryProgress | undefined} countryProgress
 * @param {import('../data/types').Difficulty} difficulty
 */
export function getQuizAvailability(countryProgress, difficulty) {
  if (difficulty === 'easy') {
    return true;
  }

  if (difficulty === 'medium') {
    return Boolean(countryProgress?.difficulties.easy.completed);
  }

  return Boolean(countryProgress?.difficulties.medium.completed);
}

/**
 * @param {import('../data/types').CountryProgress | undefined} countryProgress
 * @param {import('../data/types').Difficulty} difficulty
 */
export function getQuizCardState(countryProgress, difficulty) {
  const difficultyProgress = countryProgress?.difficulties[difficulty];

  if (difficultyProgress?.completed) {
    return {
      key: 'completed',
      label: 'Completed',
      tone: 'border-emerald-300/35 bg-emerald-400/12 text-emerald-100',
      buttonTone: 'bg-emerald-300 text-slate-950 hover:bg-emerald-200',
    };
  }

  if (getQuizAvailability(countryProgress, difficulty)) {
    return {
      key: 'unlocked',
      label: 'Unlocked',
      tone: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-100',
      buttonTone: 'bg-cyan-400 text-slate-950 hover:bg-cyan-300',
    };
  }

  return {
    key: 'locked',
    label: 'Locked',
    tone: 'border-white/10 bg-white/5 text-slate-300',
    buttonTone: 'bg-slate-800 text-slate-500',
  };
}
