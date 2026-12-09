// src/services/audit.api.js
import api from './api'

export const auditApi = {
  list: (params) => api.get('/audit', { params }),
  get: (id) => api.get(`/audit/${id}`),
  remove: (id) => api.delete(`/audit/${id}`),
  removeAll: () => api.delete('/audit/all'),
}

export default auditApi