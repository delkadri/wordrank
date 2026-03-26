import {
  getCountry,
  getProgress,
  importProgress,
  submitQuizResult,
} from '../controllers/progress.controller.js';

export async function progressRoutes(app) {
  app.addHook('onRequest', app.authenticate);

  app.get('/progress', getProgress);
  app.post('/import-local-progress', importProgress);
  app.post('/quiz-results', submitQuizResult);
  app.get('/countries/:countryCode', getCountry);
}
