export const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  
  export const isValidMatricule = (m) => /^[A-Z0-9-]{4,20}$/.test(m)
  
  export const isValidAttestationNumber = (n) =>
    /^ATT-\d{4}-\d{6}$/.test(n)