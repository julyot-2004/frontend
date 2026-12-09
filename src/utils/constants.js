export const ATTESTATION_STATUS = {
  DRAFT: { label: 'Brouillon', color: 'gray' },
  VALIDATED: { label: 'Validée', color: 'blue' },
  SIGNED: { label: 'Signée', color: 'indigo' },
  DELIVERED: { label: 'Délivrée', color: 'purple' },
  ACTIVE: { label: 'Active', color: 'green' },
  ARCHIVED: { label: 'Archivée', color: 'yellow' },
  REVOKED: { label: 'Révoquée', color: 'red' },
}

export const VERIFICATION_STATUS = {
  SUCCESS: { label: 'Authentique', color: 'green' },
  FAILED: { label: 'Échec', color: 'red' },
  REVOKED: { label: 'Révoquée', color: 'yellow' },
  INVALID: { label: 'Invalide', color: 'red' },
}

export const ROLES = {
  ADMIN: 'ADMIN',
  VERIFIER: 'VERIFIER',
}

// ═══════════════════════════════════════════════════════════════
// FORMATION — Fixe (iTeam University)
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_FORMATION = 'Informatique'

// ═══════════════════════════════════════════════════════════════
// NIVEAUX — L3 sy M2 (Taona mamoaka diplaoma)
// ═══════════════════════════════════════════════════════════════

export const LEVELS = [
  { value: 'L3', label: 'L3 — Licence 3 (Diplôme)' },
  { value: 'M2', label: 'M2 — Master 2 (Diplôme)' },
]

// ═══════════════════════════════════════════════════════════════
// PARCOURS — GL, BD, IRS, SEIoT
// ═══════════════════════════════════════════════════════════════

export const PARCOURS = [
  { value: 'GL', label: 'GL — Génie Logiciel' },
  { value: 'BD', label: 'BD — Big Data' },
  { value: 'IRS', label: 'IRS — Ingénierie des Réseaux et Systèmes' },
  { value: 'SEIoT', label: 'SEIoT — Systèmes Embarqués et IoT' },
]

// ═══════════════════════════════════════════════════════════════
// PARCOURS DISPONIBLES PAR NIVEAU
// ═══════════════════════════════════════════════════════════════

export const LEVEL_PARCOURS_MAP = {
  L3: ['GL', 'BD', 'IRS', 'SEIoT'],
  M2: ['GL', 'BD', 'IRS', 'SEIoT'],
}

export function getParcoursForLevel(level) {
  return LEVEL_PARCOURS_MAP[level] || []
}

// ═══════════════════════════════════════════════════════════════
// COULEURS NIVEAUX
// ═══════════════════════════════════════════════════════════════

export const LEVEL_TONES = {
  L3: { bg: 'bg-violet-50 dark:bg-violet-500/10', text: 'text-violet-700 dark:text-violet-300', border: 'border-violet-500/20', dot: 'bg-violet-500' },
  M2: { bg: 'bg-fuchsia-50 dark:bg-fuchsia-500/10', text: 'text-fuchsia-700 dark:text-fuchsia-300', border: 'border-fuchsia-500/20', dot: 'bg-fuchsia-500' },
}

// ═══════════════════════════════════════════════════════════════
// COULEURS PARCOURS
// ═══════════════════════════════════════════════════════════════

export const PARCOURS_TONES = {
  GL: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-500/20', dot: 'bg-emerald-500' },
  BD: { bg: 'bg-cyan-50 dark:bg-cyan-500/10', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-500/20', dot: 'bg-cyan-500' },
  IRS: { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-500/20', dot: 'bg-amber-500' },
  SEIoT: { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-500/20', dot: 'bg-rose-500' },
}