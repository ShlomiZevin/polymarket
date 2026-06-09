import { api } from '../lib/api';
export const tradesService = {
  buy:  (marketId, outcomeIdx, amount) =>
    api.post(`/markets/${marketId}/buy`, { outcomeIdx, amount }),
  sell: (marketId, outcomeIdx, shares) =>
    api.post(`/markets/${marketId}/sell`, { outcomeIdx, shares }),
};
