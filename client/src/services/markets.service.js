import { api } from '../lib/api';
export const marketsService = {
  list:   (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/markets${qs ? `?${qs}` : ''}`);
  },
  get:    (id) => api.get(`/markets/${id}`),
  quote:  (id, side, outcomeIdx, amount) =>
    api.get(`/markets/${id}/quote?side=${side}&outcomeIdx=${outcomeIdx}&amount=${amount}`),
};
