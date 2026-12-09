import api from './api'

export const roleApi = {
  list: () => api.get('/roles'),
  get: (id) => api.get(`/roles/${id}`),
  create: (data) => api.post('/roles', data),
  update: (id, data) => api.put(`/roles/${id}`, data),
  remove: (id) => api.delete(`/roles/${id}`),
}

export const permissionApi = {
  list: () => api.get('/permissions'),
  grouped: () => api.get('/permissions/grouped'),
}