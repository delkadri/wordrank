import { apiRequest } from '../lib/apiClient';

export function fetchGlobalLeaderboard(limit = 10) {
  return apiRequest(`/api/leaderboards/global?limit=${limit}`);
}

export function fetchCountryLeaderboard(countryCode, limit = 10) {
  return apiRequest(`/api/leaderboards/countries/${countryCode}?limit=${limit}`);
}
