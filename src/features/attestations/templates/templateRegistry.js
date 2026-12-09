export const TEMPLATES = [
  {
    id: 'classique',
    name: 'Classique',
    description: 'Cadre triple navy & or — traditionnel',
    colors: { primary: '#0f2c5c', accent: '#c9a227', secondary: '#8b1a1a' },
  },
  {
    id: 'moderne',
    name: 'Moderne',
    description: 'Design épuré — bleu moderne',
    colors: { primary: '#0f172a', accent: '#3b82f6', secondary: '#8b5cf6' },
  },
  {
    id: 'emeraude',
    name: 'Émeraude',
    description: 'Palette verte — élégance naturelle',
    colors: { primary: '#065f46', accent: '#10b981', secondary: '#84cc16' },
  },
  {
    id: 'bordeaux',
    name: 'Bordeaux',
    description: 'Rouge profond — prestige universitaire',
    colors: { primary: '#7f1d1d', accent: '#f59e0b', secondary: '#0f2c5c' },
  },
]

export const DEFAULT_TEMPLATE_ID = 'classique'

export const getTemplateById = (id) =>
  TEMPLATES.find((t) => t.id === id) || TEMPLATES[0]