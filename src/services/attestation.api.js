// src/services/attestation.api.js
import api from './api'

export const attestationApi = {
  // ─── CRUD ───
  list: (params) => api.get('/attestations', { params }),
  get: (id) => api.get(`/attestations/${id}`),
  create: (data) => api.post('/attestations', data),
  update: (id, data) => api.put(`/attestations/${id}`, data),

  // ─── Cycle de vie ───
  validate: (id) => api.patch(`/attestations/${id}/validate`),
  sign: (id) => api.patch(`/attestations/${id}/sign`),
  deliver: (id) => api.patch(`/attestations/${id}/deliver`),
  activate: (id) => api.patch(`/attestations/${id}/activate`),
  archive: (id) => api.patch(`/attestations/${id}/archive`),
  revoke: (id, data) => api.patch(`/attestations/${id}/revoke`, data),

  // ─── PDF ───
  generatePdf: (id) => api.post(`/pdf/${id}/generate`),
  downloadPdf: (id) =>
    api.get(`/pdf/${id}/download`, { responseType: 'blob' }),

  // ⭐ Export TOUT en PDF (groupé par niveau)
  exportAll: (params) =>
    api.get('/attestations/export-all', {
      params,
      responseType: 'blob',
      timeout: 120000, // 2 min
    }),

  // ─── QR ───
  generateQr: (id) => api.post(`/qrcode/${id}/generate`),
}

export default attestationApi