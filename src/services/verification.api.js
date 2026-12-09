import api from './api'

export const verificationApi = {
  // POST /verify — { attestationNumber, verificationCode }
  verify: (data) => api.post('/verify', data),

  // GET /verify/:code — code dans l'URL (numéro OR code)
  verifyByCode: (code) =>
    api.get(`/verify/${encodeURIComponent(code)}`),
}

export default verificationApi