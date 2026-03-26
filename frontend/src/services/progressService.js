import { apiRequest } from '../lib/apiClient';

export function fetchBackendProgress() {
  return apiRequest('/api/me/progress');
}

export function submitQuizResult(payload) {
  return apiRequest('/api/me/quiz-results', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
