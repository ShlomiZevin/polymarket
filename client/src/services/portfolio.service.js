import { api } from '../lib/api';
export const portfolioService = {
  get: () => api.get('/portfolio'),
};
