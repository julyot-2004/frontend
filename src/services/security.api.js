// src/services/security.api.js
import api from './api'

export const securityApi = {
  listEvents: (params) => api.get('/security/events', { params }),
  resolveEvent: (id) => api.patch(`/security/events/${id}/resolve`),
  reopenEvent: (id) => api.patch(`/security/events/${id}/reopen`),
  remove: (id) => api.delete(`/security/events/${id}`), 
  getStats: () => api.get('/security/stats'),
}

export default securityApi