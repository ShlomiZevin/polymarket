import { api } from '../lib/api';
export const settingsService = {
  get: () => api.get('/settings'),
};
