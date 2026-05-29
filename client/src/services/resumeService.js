import { apiRequest } from './api';

export const resumeService = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/resume${query ? `?${query}` : ''}`);
  },
  stats: () => apiRequest('/resume/stats/overview'),
  getById: (id) => apiRequest(`/resume/${id}`),
  create: (payload) => apiRequest('/resume', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/resume/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/resume/${id}`, { method: 'DELETE' }),
  duplicate: (id) => apiRequest(`/resume/${id}/duplicate`, { method: 'POST' }),
  versions: (id) => apiRequest(`/resume/${id}/versions`),
  markDownload: (id) => apiRequest(`/resume/${id}/download`, { method: 'POST' })
};
