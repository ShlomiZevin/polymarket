import { api } from '../lib/api';
export const adminService = {
  createMarket:   (data) => api.post('/admin/markets', data),
  updateMarket:   (id, data) => api.patch(`/admin/markets/${id}`, data),
  deleteMarket:   (id) => api.delete(`/admin/markets/${id}`),
  resolveMarket:  (id, winningOutcomeIdx) =>
    api.post(`/admin/markets/${id}/resolve`, { winningOutcomeIdx }),
  listUsers:      () => api.get('/admin/users'),
  adjustBalance:  (id, delta) => api.post(`/admin/users/${id}/balance`, { delta }),
  setAdmin:       (id, isAdmin) => api.post(`/admin/users/${id}/admin`, { isAdmin }),
  updateSettings: (patch) => api.patch('/admin/settings', patch),
};
