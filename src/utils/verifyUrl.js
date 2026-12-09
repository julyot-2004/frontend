// frontend/src/utils/verifyUrl.js
export function getVerifyBaseUrl() {
    const fromEnv = import.meta.env.VITE_PUBLIC_VERIFY_URL
    if (fromEnv && typeof fromEnv === 'string') {
      return fromEnv.replace(/\/+$/, '')
    }
  
    if (typeof window !== 'undefined' && window.location?.origin) {
      return `${window.location.origin}/verify`
    }
  
    return 'http://localhost:5173/verify'
  }
  
  export function getVerifyUrl(attestationNumber) {
    if (!attestationNumber) return ''
    return `${getVerifyBaseUrl()}/${encodeURIComponent(attestationNumber)}`
  }