import { listAllCountryProgressRows, listCountryLeaderboardRows, listGlobalLeaderboardRows } from '../repositories/leaderboard.repository.js';

function sortGlobalEntries(entries) {
  return [...entries].sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score;
    }

    if (right.validatedCountries !== left.validatedCountries) {
      return right.validatedCountries - left.validatedCountries;
    }

    return left.name.localeCompare(right.name);
  });
}

function sortCountryEntries(entries) {
  return [...entries].sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score;
    }

    return left.name.localeCompare(right.name);
  });
}

function withRanks(entries) {
  return entries.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

function buildFavoriteCountryMap(countryRows, globalRows) {
  return globalRows.reduce((favorites, row) => {
    const userCountryRows = countryRows.filter((countryRow) => countryRow.userId === row.userId);
    const favorite = userCountryRows.reduce(
      (best, countryRow) => {
        if (countryRow.totalScore > best.totalScore) {
          return countryRow;
        }

        if (
          countryRow.totalScore === best.totalScore &&
          countryRow.totalScore > 0 &&
          countryRow.countryCode < best.countryCode
        ) {
          return countryRow;
        }

        return best;
      },
      {
        countryCode: row.activeCountryCode ?? 'fr',
        totalScore: -1,
      },
    );

    favorites[row.userId] = favorite.countryCode ?? row.activeCountryCode ?? 'fr';
    return favorites;
  }, {});
}

export function getGlobalLeaderboard(limit = 10) {
  const globalRows = listGlobalLeaderboardRows();
  const countryRows = listAllCountryProgressRows();
  const favoriteCountryByUserId = buildFavoriteCountryMap(countryRows, globalRows);

  return withRanks(
    sortGlobalEntries(
      globalRows.map((row) => ({
        name: row.username,
        score: row.globalScore,
        validatedCountries: row.validatedCountriesCount,
        favoriteCountryCode: favoriteCountryByUserId[row.userId] ?? row.activeCountryCode ?? 'fr',
      })),
    ),
  ).slice(0, limit);
}

export function getCountryLeaderboard(countryCode, limit = 10) {
  const normalizedCountryCode = countryCode.toLowerCase();

  return withRanks(
    sortCountryEntries(
      listCountryLeaderboardRows(normalizedCountryCode)
        .filter((row) => row.validated)
        .map((row) => ({
          name: row.username,
          score: row.totalScore,
          validated: true,
        })),
    ),
  ).slice(0, limit);
}
