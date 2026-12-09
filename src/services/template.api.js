import api from './api'

export const templateApi = {
  list: () => api.get('/templates'),
  getDefault: () => api.get('/templates/default'),
  get: (id) => api.get(`/templates/${id}`),
  update: (id, data) => api.put(`/templates/${id}`, data),
}