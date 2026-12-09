// src/services/user.api.js
import api from './api'

export const ROLES = [
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'VERIFIER', label: 'Agent de vérification' },
]

export const STATUSES = [
  { value: 'ACTIVE', label: 'Actif' },
  { value: 'INACTIVE', label: 'Inactif' },
  { value: 'SUSPENDED', label: 'Suspendu' },
]

export const userApi = {
  list: (params) => api.get('/users', { params }),
  get: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id) => api.delete(`/users/${id}`),
  toggleStatus: (id) => api.patch(`/users/${id}/status`),
}

export default userApi