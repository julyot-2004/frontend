// frontend/src/services/student.api.js
import api from './api'

export const studentApi = {
  list: (params) => api.get('/students', { params }),
  get: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  remove: (id) => api.delete(`/students/${id}`),


  nextMatricule: () => api.get('/students/next-matricule'),

  import: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/students/import', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export default studentApi