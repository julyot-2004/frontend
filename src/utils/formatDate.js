import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

export const formatDate = (date, pattern = 'dd MMMM yyyy') => {
  if (!date) return '—'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, pattern, { locale: fr })
  } catch {
    return '—'
  }
}

export const formatDateTime = (date) =>
  formatDate(date, "dd MMM yyyy 'à' HH:mm")