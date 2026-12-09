// src/utils/attestationLifecycle.js

// ═══════════════════════════════════════════════════════════════
// LIFECYCLE — Ordre logique des statuts
// ═══════════════════════════════════════════════════════════════

export const LIFECYCLE = [
    'DRAFT',
    'VALIDATED',
    'SIGNED',
    'DELIVERED',
    'ACTIVE',
  ]
  
  // ═══════════════════════════════════════════════════════════════
  // TRANSITIONS — Règles de passage entre statuts
  // ═══════════════════════════════════════════════════════════════
  
  const TRANSITIONS = {
    DRAFT: ['VALIDATED', 'REVOKED'],
    VALIDATED: ['SIGNED', 'DRAFT', 'REVOKED'],
    SIGNED: ['DELIVERED', 'REVOKED'],
    DELIVERED: ['ACTIVE', 'REVOKED'],
    ACTIVE: ['ARCHIVED', 'REVOKED'],
    ARCHIVED: [],
    REVOKED: [],
  }
  
  /**
   * Vérifie si la transition d'un statut vers un autre est autorisée
   * @param {string} from - Statut actuel
   * @param {string} to - Statut cible
   * @returns {boolean}
   */
  export function canTransition(from, to) {
    return TRANSITIONS[from]?.includes(to) || false
  }
  
  // ═══════════════════════════════════════════════════════════════
  // LABELS — Noms lisibles en français
  // ═══════════════════════════════════════════════════════════════
  
  const LABELS = {
    DRAFT: 'Brouillon',
    VALIDATED: 'Validée',
    SIGNED: 'Signée',
    DELIVERED: 'Délivrée',
    ACTIVE: 'Active',
    ARCHIVED: 'Archivée',
    REVOKED: 'Révoquée',
  }
  
  /**
   * Retourne le label lisible d'un statut
   * @param {string} status
   * @returns {string}
   */
  export function getStatusLabel(status) {
    return LABELS[status] || status
  }
  
  // ═══════════════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════════════
  
  /**
   * Retourne l'index du statut dans le LIFECYCLE
   * - ARCHIVED → dernier index (4)
   * - REVOKED → -1 (hors cycle)
   * - Autres → index réel
   */
  export function getStatusIndex(status) {
    if (status === 'ARCHIVED') return LIFECYCLE.length - 1
    if (status === 'REVOKED') return -1
    return LIFECYCLE.indexOf(status)
  }
  
  /**
   * Vérifie si un statut est terminal (aucune transition possible)
   */
  export function isTerminal(status) {
    return status === 'ARCHIVED' || status === 'REVOKED'
  }
  
  /**
   * Retourne les statuts suivants possibles
   */
  export function getNextStatuses(status) {
    return TRANSITIONS[status] || []
  }