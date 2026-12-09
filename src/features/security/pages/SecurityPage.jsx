// src/features/security/pages/SecurityPage.jsx

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ShieldAlert,
  Search,
  X,
  Filter,
  Activity,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  AlertCircle,
  Ban,
  Lock,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  User,
  Globe,
  Zap,
  Database,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'

import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import ConfirmActionModal from '@/components/ui/ConfirmActionModal.jsx'

import { securityApi } from '@/services/security.api'
import { formatDate } from '@/utils/formatDate'
import { useDebounce } from '@/hooks/useDebounce'
import { useSound, useSoundUnlock } from '@/hooks/useSound'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION
// 4 événements par page
// ═══════════════════════════════════════════════════════════════

const PAGE_SIZE = 4

const SECURITY_BACKGROUND = '/images/verification-hero-background.png'

const TYPE_CONFIG = {
  FAILED_LOGIN: {
    icon: Lock,
    label: 'Connexion échouée',
    group: 'auth',
  },

  MULTIPLE_FAILED_LOGINS: {
    icon: AlertTriangle,
    label: 'Multiples échecs',
    group: 'auth',
    danger: true,
  },

  EXCESSIVE_VERIFICATIONS: {
    icon: Activity,
    label: 'Vérifications excessives',
    group: 'verification',
  },

  SUSPICIOUS_ACTIVITY: {
    icon: Eye,
    label: 'Activité suspecte',
    group: 'suspicious',
    danger: true,
  },

  UNAUTHORIZED_ACCESS: {
    icon: Ban,
    label: 'Accès non autorisé',
    group: 'access',
    danger: true,
  },

  INVALID_SIGNATURE: {
    icon: ShieldAlert,
    label: 'Signature invalide',
    group: 'crypto',
    danger: true,
  },

  INVALID_ATTESTATION: {
    icon: AlertCircle,
    label: 'Attestation invalide',
    group: 'crypto',
    danger: true,
  },

  RATE_LIMIT_EXCEEDED: {
    icon: Zap,
    label: 'Rate limit dépassé',
    group: 'rate',
  },

  ACCOUNT_LOCKED: {
    icon: Lock,
    label: 'Compte verrouillé',
    group: 'auth',
    danger: true,
  },
}

// ═══════════════════════════════════════════════════════════════
// BADGES DE SÉVÉRITÉ
// ═══════════════════════════════════════════════════════════════

const severityChip = {
  LOW: `
    border-[#dedbd2] bg-[#f7f5f0] text-slate-600
    dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300
  `,

  MEDIUM: `
    border-amber-200 bg-amber-50 text-amber-700
    dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300
  `,

  HIGH: `
    border-rose-200 bg-rose-50 text-rose-700
    dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300
  `,

  CRITICAL: `
    border-rose-300 bg-rose-100 text-rose-800
    dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200
  `,
}

const SEVERITY_LABEL = {
  LOW: 'Faible',
  MEDIUM: 'Moyen',
  HIGH: 'Élevé',
  CRITICAL: 'Critique',
}

// ═══════════════════════════════════════════════════════════════
// FILTRES
// ═══════════════════════════════════════════════════════════════

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tous' },
  { value: 'UNRESOLVED', label: 'Non résolus' },
  { value: 'RESOLVED', label: 'Résolus' },
]

const SEVERITY_FILTERS = [
  { value: 'ALL', label: 'Toutes sévérités' },
  { value: 'LOW', label: 'Faible' },
  { value: 'MEDIUM', label: 'Moyen' },
  { value: 'HIGH', label: 'Élevé' },
  { value: 'CRITICAL', label: 'Critique' },
]

const STATS_CONFIG = [
  {
    label: 'Total',
    icon: Database,
    description: 'Événements enregistrés',
  },
  {
    label: 'Non résolus',
    icon: AlertTriangle,
    description: 'En attente de traitement',
  },
  {
    label: 'Haute sévérité',
    icon: AlertCircle,
    description: 'Alertes importantes',
  },
  {
    label: 'Logins échoués',
    icon: Lock,
    description: 'Tentatives de connexion',
  },
]

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION DES TYPES
// ═══════════════════════════════════════════════════════════════

function getTypeConfig(type) {
  return (
    TYPE_CONFIG[type] || {
      icon: ShieldAlert,
      label: type,
      group: 'other',
    }
  )
}

function iconWrapperClass(isDanger) {
  return isDanger
    ? `
      rounded-md
      border border-rose-200 bg-rose-50 text-rose-600
      dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-400
    `
    : `
      rounded-md
      border border-[#b58b45]/30 bg-[#f0ece2] text-[#a47a35]
      dark:border-[#b58b45]/30 dark:bg-slate-800 dark:text-[#d8b779]
    `
}

// ═══════════════════════════════════════════════════════════════
// PAGINATION HELPERS
// ═══════════════════════════════════════════════════════════════

function getPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages = [1]
  const left = Math.max(2, current - 1)
  const right = Math.min(total - 1, current + 1)

  if (left > 2) pages.push('…')

  for (let i = left; i <= right; i++) {
    pages.push(i)
  }

  if (right < total - 1) pages.push('…')

  pages.push(total)

  return pages
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT PAGINATION
// ═══════════════════════════════════════════════════════════════

function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  isFetching,
}) {
  if (totalPages <= 1) return null

  const pages = getPageNumbers(page, totalPages)

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const btnBase = `
    inline-flex h-9 min-w-9 items-center justify-center gap-1
    rounded-md
    border text-xs font-semibold transition-all duration-200
    disabled:cursor-not-allowed disabled:opacity-40
    focus:outline-none focus-visible:ring-2
    focus-visible:ring-[#b58b45]
  `

  const btnIdle = `
    border-[#dedbd2] bg-white text-[#24374b]
    hover:border-[#b58b45] hover:bg-[#f8f3e8]
    dark:border-slate-700 dark:bg-slate-900
    dark:text-slate-300 dark:hover:bg-slate-800
  `

  const btnActive = `
    border-[#19324e] bg-[#19324e] text-white
    hover:border-[#294965] hover:bg-[#294965]
    dark:border-[#b58b45] dark:bg-[#19324e]
  `

  return (
    <div className="
      flex flex-col gap-3
      border-t border-[#dedbd2]
      bg-[#fbfaf7] px-4 py-4
      dark:border-slate-800 dark:bg-slate-950/50
      sm:flex-row sm:items-center sm:justify-between sm:px-5
    ">

      {/* Informations */}
      <p className="
        text-center text-xs
        text-slate-500 dark:text-slate-400
        sm:text-left
      ">

        <span className="
          font-bold tabular-nums
          text-[#24374b] dark:text-white
        ">
          {from}–{to}
        </span>

        {' '}sur{' '}

        <span className="
          font-bold tabular-nums
          text-[#24374b] dark:text-white
        ">
          {total}
        </span>

        {' '}événement{total > 1 ? 's' : ''}

      </p>

      {/* Pagination desktop */}
      <div className="hidden items-center gap-1 sm:flex">

        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={page === 1 || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Première page"
          title="Première page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1 || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Page précédente"
          title="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p, i) =>
          p === '…' ? (
            <span
              key={`ellipsis-${i}`}
              className="px-2 text-xs text-slate-400 dark:text-slate-500"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              disabled={isFetching}
              className={`${btnBase} ${
                p === page ? btnActive : btnIdle
              }`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Page suivante"
          title="Page suivante"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Dernière page"
          title="Dernière page"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>

      </div>

      {/* Pagination mobile */}
      <div className="flex items-center justify-center gap-2 sm:hidden">

        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1 || isFetching}
          className={`${btnBase} ${btnIdle} px-3`}
        >
          <ChevronLeft className="h-4 w-4" />
          Préc.
        </button>

        <span className="
          rounded-md
          border border-[#dedbd2] bg-white
          px-3 py-2 text-xs font-bold tabular-nums
          text-[#24374b]
          dark:border-slate-700 dark:bg-slate-900 dark:text-white
        ">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages || isFetching}
          className={`${btnBase} ${btnIdle} px-3`}
        >
          Suiv.
          <ChevronRight className="h-4 w-4" />
        </button>

      </div>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// BADGE DE SÉVÉRITÉ
// ═══════════════════════════════════════════════════════════════

function SeverityBadge({ severity }) {
  const chip = severityChip[severity] || severityChip.LOW
  const label = SEVERITY_LABEL[severity] || 'Faible'

  return (
    <span className={`
      inline-flex items-center gap-1.5
      rounded-md
      border px-2 py-1 text-[10px]
      font-bold uppercase tracking-wider
      ${chip}
    `}>
      <span className="
        h-1.5 w-1.5 rounded-full
        bg-current
      " />

      {label}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// BADGE DE TYPE
// ═══════════════════════════════════════════════════════════════

function EventTypeBadge({ type }) {
  return (
    <span className="
      inline-flex max-w-full items-center
      rounded-md
      border border-[#dedbd2] bg-[#fbfaf7]
      px-2 py-1 text-[10px]
      font-bold uppercase tracking-wider
      text-slate-500
      dark:border-slate-700 dark:bg-slate-800
      dark:text-slate-400
    ">
      {type}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// BADGE DE RÉSOLUTION
// ═══════════════════════════════════════════════════════════════

function ResolutionBadge({ resolved }) {
  if (!resolved) {
    return (
      <span className="
        inline-flex items-center gap-1.5
        rounded-md
        border border-amber-200 bg-amber-50
        px-2 py-1 text-[10px]
        font-bold uppercase tracking-wider text-amber-700
        dark:border-amber-900 dark:bg-amber-950/40
        dark:text-amber-300
      ">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        Non résolu
      </span>
    )
  }

  return (
    <span className="
      inline-flex items-center gap-1.5
      rounded-md
      border border-[#b58b45]/40 bg-[#f8f3e8]
      px-2 py-1 text-[10px]
      font-bold uppercase tracking-wider text-[#8b7652]
      dark:border-[#b58b45]/30 dark:bg-slate-800
      dark:text-[#d8b779]
    ">
      <CheckCircle2 className="h-3 w-3" />
      Résolu
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// ACTIONS SUR UN ÉVÉNEMENT
// ═══════════════════════════════════════════════════════════════

function EventActions({ event, onResolve, onReopen, onDelete }) {
  const btn = `
    inline-flex h-8 w-8 items-center justify-center
    rounded-md
    border border-[#dedbd2] bg-white text-slate-500
    transition-all duration-200
    hover:border-[#b58b45] hover:bg-[#f8f3e8]
    hover:text-[#a47a35]
    focus:outline-none focus-visible:ring-2
    focus-visible:ring-[#b58b45]
    dark:border-slate-700 dark:bg-slate-900
    dark:text-slate-400 dark:hover:bg-slate-800
    dark:hover:text-[#d8b779]
  `

  return (
    <div className="inline-flex items-center gap-1">

      {!event.resolved ? (
        <button
          type="button"
          onClick={() => onResolve(event)}
          className={btn}
          title="Marquer comme résolu"
          aria-label="Marquer comme résolu"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onReopen(event)}
          className={btn}
          title="Réouvrir"
          aria-label="Réouvrir"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onDelete(event)}
        className={`
          ${btn}
          hover:border-rose-300 hover:bg-rose-50
          hover:text-rose-600
          dark:hover:border-rose-900 dark:hover:bg-rose-950/30
          dark:hover:text-rose-400
        `}
        title="Supprimer"
        aria-label="Supprimer"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT SECONDAIRE : FILTRE ACTIF
// ═══════════════════════════════════════════════════════════════

function FilterTag({ children }) {
  return (
    <span className="
      inline-flex items-center
      rounded-md
      border border-[#e5dfd2]
      bg-[#fbfaf7] px-2.5 py-1
      text-[10px] font-medium text-slate-600
      dark:border-slate-700
      dark:bg-slate-950 dark:text-slate-300
    ">
      {children}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ═══════════════════════════════════════════════════════════════

export default function SecurityPage() {
  const queryClient = useQueryClient()
  const { play } = useSound()

  useSoundUnlock()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [severityFilter, setSeverityFilter] = useState('ALL')
  const [page, setPage] = useState(1)

  const [confirmModal, setConfirmModal] = useState({
    open: false,
    action: null,
    event: null,
  })

  // ═══════════════════════════════════════════════════════════════
  // RECHERCHE AVEC DEBOUNCE
  // ═══════════════════════════════════════════════════════════════

  const debouncedSearch = useDebounce(search, 400)

  // ═══════════════════════════════════════════════════════════════
  // RÉINITIALISATION DE LA PAGE
  // ═══════════════════════════════════════════════════════════════

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filter, severityFilter])

  // ═══════════════════════════════════════════════════════════════
  // REACT QUERY
  // ═══════════════════════════════════════════════════════════════

  const {
    data,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['security-events'],

    queryFn: async () => {
      const params = {
        limit: 100,
      }

      const res = await securityApi.listEvents(params)

      return res.data.data
    },

    refetchInterval: 30000,
  })

  const events = data?.data || []
  const stats = data?.stats || {}
  const pagination = data?.pagination || {}

  // ═══════════════════════════════════════════════════════════════
  // FILTRAGE LOCAL
  // ═══════════════════════════════════════════════════════════════

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (filter === 'UNRESOLVED' && e.resolved) {
        return false
      }

      if (filter === 'RESOLVED' && !e.resolved) {
        return false
      }

      if (
        severityFilter !== 'ALL' &&
        e.severity !== severityFilter
      ) {
        return false
      }

      if (debouncedSearch) {
        const searchable = `
          ${e.type}
          ${e.description || ''}
          ${e.user?.firstName || ''}
          ${e.user?.lastName || ''}
          ${e.user?.email || ''}
          ${e.ipAddress || ''}
        `.toLowerCase()

        if (!searchable.includes(debouncedSearch.toLowerCase())) {
          return false
        }
      }

      return true
    })
  }, [events, filter, severityFilter, debouncedSearch])

  // ═══════════════════════════════════════════════════════════════
  // PAGINATION LOCALE
  // ═══════════════════════════════════════════════════════════════

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE

    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, currentPage])

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : RÉSOUDRE UN ÉVÉNEMENT
  // ═══════════════════════════════════════════════════════════════

  const resolveMutation = useMutation({
    mutationFn: (id) => securityApi.resolveEvent(id),

    onSuccess: () => {
      play('success')

      toast.success('Événement résolu')

      queryClient.invalidateQueries({
        queryKey: ['security-events'],
      })

      closeConfirm()
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : RÉOUVRIR UN ÉVÉNEMENT
  // ═══════════════════════════════════════════════════════════════

  const reopenMutation = useMutation({
    mutationFn: (id) => securityApi.reopenEvent(id),

    onSuccess: () => {
      play('success')

      toast.success('Événement réouvert')

      queryClient.invalidateQueries({
        queryKey: ['security-events'],
      })

      closeConfirm()
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : SUPPRIMER UN ÉVÉNEMENT
  // ═══════════════════════════════════════════════════════════════

  const deleteMutation = useMutation({
    mutationFn: (id) => securityApi.remove(id),

    onSuccess: () => {
      play('success')

      toast.success('Événement supprimé')

      queryClient.invalidateQueries({
        queryKey: ['security-events'],
      })

      closeConfirm()
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // HANDLERS
  // ═══════════════════════════════════════════════════════════════

  const openConfirm = (action, event) => {
    play('click')

    setConfirmModal({
      open: true,
      action,
      event,
    })
  }

  const closeConfirm = () => {
    setConfirmModal({
      open: false,
      action: null,
      event: null,
    })
  }

  const handleConfirm = () => {
    const { action, event } = confirmModal

    if (!event) return

    if (action === 'resolve') {
      resolveMutation.mutate(event.id)
    } else if (action === 'reopen') {
      reopenMutation.mutate(event.id)
    } else if (action === 'delete') {
      deleteMutation.mutate(event.id)
    }
  }

  const isPending =
    resolveMutation.isPending ||
    reopenMutation.isPending ||
    deleteMutation.isPending

  const handleResolve = (event) => {
    openConfirm('resolve', event)
  }

  const handleReopen = (event) => {
    openConfirm('reopen', event)
  }

  const handleDelete = (event) => {
    openConfirm('delete', event)
  }

  const handlePageChange = (p) => {
    if (
      p < 1 ||
      p > totalPages ||
      p === currentPage
    ) {
      return
    }

    play('click')

    setPage(p)

    if (typeof window !== 'undefined') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  }

  const handleRefresh = () => {
    play('click')

    refetch()

    setTimeout(() => play('success'), 350)
  }

  const handleClearSearch = () => {
    play('click')
    setSearch('')
  }

  const handleClearFilters = () => {
    play('click')

    setSearch('')
    setFilter('ALL')
    setSeverityFilter('ALL')
    setPage(1)
  }

  // ═══════════════════════════════════════════════════════════════
  // CONFIGURATION MODALE
  // ═══════════════════════════════════════════════════════════════

  const getPreset = () => {
    if (confirmModal.action === 'resolve') {
      return {
        icon: CheckCircle2,
        tone: 'emerald',
        defaultTitle: 'Résoudre cet événement ?',
        defaultDescription:
          'Marquer cet événement de sécurité comme résolu.',
        confirmLabel: 'Résoudre',
        requireReason: false,
      }
    }

    if (confirmModal.action === 'reopen') {
      return {
        icon: RefreshCcw,
        tone: 'amber',
        defaultTitle: 'Réouvrir cet événement ?',
        defaultDescription:
          "L'événement sera marqué comme non résolu pour investigation.",
        confirmLabel: 'Réouvrir',
        requireReason: false,
      }
    }

    if (confirmModal.action === 'delete') {
      return {
        icon: Trash2,
        tone: 'rose',
        defaultTitle: 'Supprimer cet événement ?',
        defaultDescription:
          "Cette action est irréversible. L'événement sera définitivement supprimé.",
        confirmLabel: 'Supprimer',
        requireReason: false,
      }
    }

    return undefined
  }

  // ═══════════════════════════════════════════════════════════════
  // STATISTIQUES
  // ═══════════════════════════════════════════════════════════════

  const statsCards = [
    {
      ...STATS_CONFIG[0],
      value: stats.total || 0,
    },

    {
      ...STATS_CONFIG[1],
      value: stats.unresolved || 0,
    },

    {
      ...STATS_CONFIG[2],
      value: stats.highSeverity || 0,
    },

    {
      ...STATS_CONFIG[3],
      value: stats.failedLogins || 0,
    },
  ]

  const hasActiveFilters =
    Boolean(search) ||
    filter !== 'ALL' ||
    severityFilter !== 'ALL'

  // ═══════════════════════════════════════════════════════════════
  // RENDU
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="
      w-full min-w-0 space-y-6
      text-[#24374b] dark:text-white
    ">

      {/* ═══════════════════════════════════════════════════════
          HEADER INSTITUTIONNEL
      ═══════════════════════════════════════════════════════ */}

      <header
        className="
          relative isolate overflow-hidden
          border-b-2 border-[#b58b45]
          bg-[#19324e]
          px-5 py-7 text-white shadow-sm
          sm:px-7 sm:py-8 lg:px-9
        "
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(25, 50, 78, 0.97) 0%,
              rgba(25, 50, 78, 0.90) 55%,
              rgba(25, 50, 78, 0.66) 100%
            ),
            url("${SECURITY_BACKGROUND}")
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >

        {/* Décoration */}
        <div className="
          pointer-events-none absolute -right-16 -top-24
          h-80 w-80 rounded-full border border-white/10
        " />

        <div className="
          pointer-events-none absolute -right-5 -top-14
          h-60 w-60 rounded-full border border-white/10
        " />

        <div className="
          relative z-10 flex flex-col gap-6
          xl:flex-row xl:items-center xl:justify-between
        ">

          {/* Titre */}
          <div>

            <div className="mb-3 flex items-center gap-2">

              <span className="h-[2px] w-8 bg-[#d8b779]" />

              <span className="
                text-[10px] font-bold uppercase
                tracking-[0.2em] text-[#e3c58c]
              ">
                Administration scolaire
              </span>

            </div>

            <div className="flex items-center gap-3">

              <div className="
                hidden h-12 w-12 items-center justify-center
                rounded-md
                border border-[#d8b779]/40 bg-white/5
                text-[#e3c58c] sm:flex
              ">
                <ShieldAlert className="h-7 w-7" />
              </div>

              <div>

                <h1 className="
                  font-serif text-2xl font-bold
                  tracking-tight text-white sm:text-3xl
                ">
                  Sécurité
                </h1>

                <p className="
                  mt-2 text-xs leading-6
                  text-slate-200 sm:text-sm
                ">
                  Surveillez les activités inhabituelles et gérez les événements de sécurité.
                </p>

              </div>

            </div>

          </div>

          {/* Actualisation */}
          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="
                inline-flex h-10 flex-1 items-center
                justify-center gap-2
                rounded-md
                border border-white/30 bg-white/10
                px-4 text-xs font-bold text-white
                backdrop-blur-sm transition-all
                hover:border-[#e3c58c] hover:bg-white/15
                disabled:cursor-not-allowed disabled:opacity-40
                focus:outline-none
                focus-visible:ring-2 focus-visible:ring-[#d8b779]
                sm:flex-none
              "
            >
              <RefreshCw
                className={`
                  h-4 w-4 text-[#e3c58c]
                  ${isFetching ? 'animate-spin' : ''}
                `}
              />

              Actualiser
            </button>

          </div>

        </div>

        {/* Bas du header */}
        <div className="
          relative z-10 mt-6 flex flex-wrap items-center
          gap-4 border-t border-white/15
          pt-4 text-[10px] text-slate-300
        ">

          <span className="inline-flex items-center gap-2">

            <Database className="h-3.5 w-3.5 text-[#d8b779]" />

            {pagination.total || events.length} événement
            {(pagination.total || events.length) > 1 ? 's' : ''}

          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">

            <AlertTriangle className="h-3.5 w-3.5 text-[#d8b779]" />

            {stats.unresolved || 0} non résolu
            {(stats.unresolved || 0) > 1 ? 's' : ''}

          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">

            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />

            Surveillance des événements de sécurité

          </span>

        </div>

      </header>

      {/* ═══════════════════════════════════════════════════════
          CARTES STATISTIQUES
      ═══════════════════════════════════════════════════════ */}

      <div className="
        grid grid-cols-1 gap-3
        sm:grid-cols-2 xl:grid-cols-4
      ">

        {statsCards.map((s, index) => {
          const Icon = s.icon

          const isWarning = index === 1 || index === 2

          return (

            <div
              key={s.label}
              className="
                relative overflow-hidden
                rounded-md
                border border-[#dedbd2]
                border-t-2 border-t-[#b58b45]
                bg-white p-4 shadow-sm
                dark:border-slate-800
                dark:border-t-[#b58b45]
                dark:bg-slate-900
              "
            >

              <div className="flex items-start gap-3">

                <div className={`
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-md border
                  ${
                    isWarning
                      ? `
                        border-amber-200 bg-amber-50
                        text-amber-700
                        dark:border-amber-900
                        dark:bg-amber-950/40
                        dark:text-amber-300
                      `
                      : `
                        border-[#b58b45]/30
                        bg-[#f0ece2] text-[#a47a35]
                        dark:border-[#b58b45]/30
                        dark:bg-slate-800
                        dark:text-[#d8b779]
                      `
                  }
                `}>
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={2}
                  />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="
                    text-[10px] font-bold uppercase
                    tracking-widest text-slate-500
                    dark:text-slate-400
                  ">
                    {s.label}
                  </p>

                  <p className="
                    mt-1 text-2xl font-bold
                    leading-none tabular-nums
                    tracking-tight text-[#24374b]
                    dark:text-white
                  ">
                    {s.value}
                  </p>

                  <p className="
                    mt-2 text-[10px]
                    text-slate-400 dark:text-slate-500
                  ">
                    {s.description}
                  </p>

                </div>

              </div>

            </div>

          )
        })}

      </div>

      {/* ═══════════════════════════════════════════════════════
          BARRE DE RECHERCHE ET FILTRES
      ═══════════════════════════════════════════════════════ */}

      <Card className="
        !overflow-visible !rounded-lg
        !border !border-[#dedbd2]
        !bg-white !p-0 !shadow-sm
        dark:!border-slate-800 dark:!bg-slate-900
      ">

        {/* Titre toolbar */}
        <div className="
          border-b border-[#dedbd2]
          bg-[#fbfaf7] px-4 py-4
          dark:border-slate-800 dark:bg-slate-950/50
          sm:px-5
        ">

          <div className="
            flex flex-wrap items-center
            justify-between gap-3
          ">

            <div>

              <div className="flex items-center gap-2">

                <Search className="h-4 w-4 text-[#a47a35]" />

                <h2 className="
                  text-sm font-bold
                  text-[#24374b] dark:text-white
                ">
                  Recherche et filtres
                </h2>

              </div>

              <p className="
                mt-1 text-[11px]
                text-slate-500 dark:text-slate-400
              ">
                Retrouvez rapidement un événement de sécurité.
              </p>

            </div>

            <span className="
              inline-flex items-center gap-2
              rounded-md
              border border-[#e5dfd2] bg-white
              px-3 py-2 text-[10px]
              font-semibold uppercase tracking-wider
              text-slate-500
              dark:border-slate-700 dark:bg-slate-900
              dark:text-slate-400
            ">
              <Filter className="h-3.5 w-3.5 text-[#a47a35]" />
              Filtres
            </span>

          </div>

        </div>

        {/* Toolbar */}
        <div className="p-4 sm:p-5">

          <div className="
            flex flex-col gap-3
            xl:flex-row xl:items-center
          ">

            {/* Recherche */}
            <div className="min-w-0 flex-1">

              <Input
                icon={Search}
                placeholder="Rechercher par type, utilisateur, IP..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Rechercher un événement de sécurité"
              />

            </div>

            {/* Filtres */}
            <div className="
              flex flex-wrap items-center gap-2
            ">

              {/* Filtre de résolution */}
              <div className="
                inline-flex min-h-12 flex-1
                items-center rounded-md
                border border-[#dedbd2]
                bg-white p-1
                dark:border-slate-700 dark:bg-slate-900
                sm:flex-none
              ">

                {FILTER_OPTIONS.map((f) => (

                  <button
                    key={f.value}
                    type="button"
                    onClick={() => {
                      play('click')
                      setFilter(f.value)
                    }}
                    className={`
                      inline-flex min-h-9 flex-1
                      items-center justify-center
                      rounded-md
                      px-3 py-2 text-xs font-semibold
                      transition-all duration-200
                      sm:flex-none
                      ${
                        filter === f.value
                          ? `
                            border border-[#19324e]
                            bg-[#19324e] text-white
                            dark:border-[#b58b45]
                          `
                          : `
                            text-slate-600
                            hover:bg-[#f8f3e8]
                            hover:text-[#a47a35]
                            dark:text-slate-400
                            dark:hover:bg-slate-800
                            dark:hover:text-[#d8b779]
                          `
                      }
                    `}
                  >
                    {f.label}
                  </button>

                ))}

              </div>

              {/* Filtre de sévérité */}
              <div className="relative min-w-0 flex-1 sm:flex-none">

                <ShieldCheck className="
                  pointer-events-none absolute
                  left-3 top-1/2 h-4 w-4
                  -translate-y-1/2 text-[#a47a35]
                " />

                <select
                  value={severityFilter}
                  onChange={(e) => {
                    play('click')
                    setSeverityFilter(e.target.value)
                  }}
                  aria-label="Filtrer par sévérité"
                  className="
                    h-12 w-full appearance-none
                    rounded-md
                    border border-[#dedbd2]
                    bg-white pl-10 pr-9
                    text-xs font-medium text-[#24374b]
                    transition-colors
                    hover:border-[#b58b45]
                    focus:border-[#b58b45]
                    focus:outline-none
                    focus:ring-2 focus:ring-[#b58b45]/15
                    dark:border-slate-700
                    dark:bg-slate-900 dark:text-slate-200
                    sm:w-auto
                  "
                >

                  {SEVERITY_FILTERS.map((s) => (
                    <option
                      key={s.value}
                      value={s.value}
                    >
                      {s.label}
                    </option>
                  ))}

                </select>

              </div>

              {/* Effacer recherche */}
              {search && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="
                    inline-flex h-12 shrink-0
                    items-center justify-center gap-2
                    rounded-md
                    border border-[#dedbd2]
                    bg-[#fbfaf7] px-3
                    text-xs font-semibold text-slate-600
                    transition-colors
                    hover:border-[#b58b45]
                    hover:bg-[#f7f1e5]
                    hover:text-[#a47a35]
                    dark:border-slate-700
                    dark:bg-slate-900
                    dark:text-slate-300
                    dark:hover:bg-slate-800
                  "
                  title="Effacer la recherche"
                >
                  <X className="h-3.5 w-3.5" />
                  Effacer
                </button>
              )}

              {/* Effacer tous les filtres */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="
                    inline-flex h-12 shrink-0
                    items-center justify-center gap-2
                    rounded-md
                    border border-[#dedbd2]
                    bg-[#fbfaf7] px-3
                    text-xs font-semibold text-slate-600
                    transition-colors
                    hover:border-[#b58b45]
                    hover:bg-[#f7f1e5]
                    hover:text-[#a47a35]
                    dark:border-slate-700
                    dark:bg-slate-900
                    dark:text-slate-300
                    dark:hover:bg-slate-800
                  "
                  title="Effacer tous les filtres"
                >
                  <X className="h-3.5 w-3.5" />
                  Réinitialiser
                </button>
              )}

            </div>

          </div>

          {/* Résultats et filtres actifs */}
          {hasActiveFilters && (

            <div className="
              mt-4 flex flex-wrap items-center gap-2
              border-t border-[#eeeae1] pt-3
              text-[11px] text-slate-500
              dark:border-slate-800 dark:text-slate-400
            ">

              <span className="
                font-semibold text-[#24374b] dark:text-white
              ">
                {filtered.length} résultat
                {filtered.length > 1 ? 's' : ''}
              </span>

              {search && (
                <FilterTag>
                  Recherche : « {search} »
                </FilterTag>
              )}

              {filter !== 'ALL' && (
                <FilterTag>
                  Statut : {
                    FILTER_OPTIONS.find(
                      (f) => f.value === filter
                    )?.label
                  }
                </FilterTag>
              )}

              {severityFilter !== 'ALL' && (
                <FilterTag>
                  Sévérité : {
                    SEVERITY_LABEL[severityFilter]
                  }
                </FilterTag>
              )}

            </div>

          )}

        </div>

      </Card>

      {/* ═══════════════════════════════════════════════════════
          LISTE DES ÉVÉNEMENTS DE SÉCURITÉ
      ═══════════════════════════════════════════════════════ */}

      <Card className="
        !overflow-hidden !rounded-lg
        !border !border-[#dedbd2]
        !bg-white !p-0 !shadow-sm
        dark:!border-slate-800 dark:!bg-slate-900
      ">

        {/* Header de la liste */}
        <div className="
          flex flex-wrap items-center
          justify-between gap-3
          border-b border-[#dedbd2]
          bg-[#fbfaf7] px-4 py-4
          dark:border-slate-800 dark:bg-slate-950/50
          sm:px-5
        ">

          <div className="flex items-center gap-3">

            <div className="
              flex h-10 w-10 items-center justify-center
              rounded-md
              bg-[#f0ece2] text-[#a47a35]
              dark:bg-slate-800 dark:text-[#d8b779]
            ">
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div>

              <h2 className="
                text-sm font-bold
                text-[#24374b] dark:text-white
              ">
                Journal de sécurité
              </h2>

              <p className="
                mt-1 text-[11px]
                text-slate-500 dark:text-slate-400
              ">
                Historique des activités et alertes détectées
              </p>

            </div>

          </div>

          <span className="
            inline-flex items-center gap-2
            rounded-md
            border border-[#dedbd2] bg-white
            px-3 py-2 text-[10px]
            font-bold uppercase tracking-wider
            text-slate-500
            dark:border-slate-700 dark:bg-slate-900
            dark:text-slate-400
          ">

            <Activity className="h-3.5 w-3.5 text-[#a47a35]" />

            {filtered.length} événement
            {filtered.length > 1 ? 's' : ''}

          </span>

        </div>

        {/* Contenu */}
        <div className={`
          transition-opacity duration-200
          ${isFetching ? 'opacity-60' : ''}
        `}>

          {isLoading ? (

            <div className="
              flex min-h-[250px]
              flex-col items-center justify-center gap-3
            ">

              <Spinner size="lg" />

              <p className="
                text-xs font-medium
                text-slate-500 dark:text-slate-400
              ">
                Chargement des événements de sécurité...
              </p>

            </div>

          ) : filtered.length === 0 ? (

            <div className="p-6 sm:p-10">

              <EmptyState
                icon={ShieldAlert}
                title={
                  hasActiveFilters
                    ? 'Aucun résultat'
                    : 'Aucun événement'
                }
                description={
                  hasActiveFilters
                    ? "Essayez d'autres critères de recherche ou réinitialisez les filtres."
                    : 'Les événements de sécurité apparaîtront ici automatiquement.'
                }
              />

            </div>

          ) : (

            <div className="
              divide-y divide-[#eeeae1]
              dark:divide-slate-800
            ">

              {paginatedEvents.map((event) => {
                const cfg = getTypeConfig(event.type)
                const Icon = cfg.icon

                const userName = event.user
                  ? `${event.user.firstName} ${event.user.lastName}`
                  : 'Système'

                const isDanger = !!cfg.danger

                return (

                  <article
                    key={event.id}
                    className={`
                      p-4 transition-colors
                      hover:bg-[#fbfaf7]
                      dark:hover:bg-slate-800/40
                      sm:p-5
                      ${
                        event.resolved
                          ? 'bg-[#fbfaf7] dark:bg-slate-900/70'
                          : 'bg-white dark:bg-slate-900'
                      }
                    `}
                  >

                    <div className="
                      flex items-start gap-3 sm:gap-4
                    ">

                      {/* Icône */}
                      <div className={`
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        ${iconWrapperClass(isDanger)}
                      `}>
                        <Icon
                          className="h-5 w-5"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </div>

                      {/* Contenu */}
                      <div className="min-w-0 flex-1">

                        <div className="
                          flex flex-col gap-3
                          sm:flex-row sm:items-start
                          sm:justify-between
                        ">

                          {/* Informations */}
                          <div className="min-w-0 flex-1">

                            {/* Titre */}
                            <div className="
                              flex flex-wrap items-center gap-2
                            ">

                              <h3 className={`
                                text-sm leading-tight
                                ${
                                  isDanger
                                    ? `
                                      font-bold text-rose-700
                                      dark:text-rose-300
                                    `
                                    : `
                                      font-bold text-[#24374b]
                                      dark:text-white
                                    `
                                }
                              `}>
                                {cfg.label}
                              </h3>

                              <EventTypeBadge
                                type={event.type}
                              />

                              <SeverityBadge
                                severity={event.severity}
                              />

                              <ResolutionBadge
                                resolved={event.resolved}
                              />

                            </div>

                            {/* Description */}
                            {event.description && (

                              <p className="
                                mt-2 text-[13px] leading-relaxed
                                text-slate-600
                                dark:text-slate-400
                              ">
                                {event.description}
                              </p>

                            )}

                          </div>

                          {/* Actions */}
                          <div className="
                            flex shrink-0 items-center
                            justify-end gap-1
                          ">

                            <EventActions
                              event={event}
                              onResolve={handleResolve}
                              onReopen={handleReopen}
                              onDelete={handleDelete}
                            />

                          </div>

                        </div>

                        {/* Informations complémentaires */}
                        <div className="
                          mt-3 flex flex-wrap
                          items-center gap-x-4 gap-y-2
                          border-t border-[#eeeae1]
                          pt-3 text-[10px]
                          text-slate-500
                          dark:border-slate-800
                          dark:text-slate-400
                        ">

                          {/* Utilisateur */}
                          <span className="
                            inline-flex items-center gap-1.5
                          ">

                            <User className="
                              h-3.5 w-3.5 text-[#a47a35]
                            " />

                            <span className="
                              font-semibold text-[#24374b]
                              dark:text-slate-300
                            ">
                              {userName}
                            </span>

                          </span>

                          {/* Adresse IP */}
                          {event.ipAddress && (

                            <span className="
                              inline-flex items-center gap-1.5
                            ">

                              <Globe className="
                                h-3.5 w-3.5 text-[#a47a35]
                              " />

                              <span className="
                                rounded-md
                                border border-[#dedbd2]
                                bg-[#fbfaf7] px-2 py-1
                                font-mono text-[10px]
                                text-slate-600
                                dark:border-slate-700
                                dark:bg-slate-800
                                dark:text-slate-300
                              ">
                                {event.ipAddress}
                              </span>

                            </span>

                          )}

                          {/* Date */}
                          <span className="
                            inline-flex items-center gap-1.5
                          ">

                            <Clock className="
                              h-3.5 w-3.5 text-[#a47a35]
                            " />

                            <span className="tabular-nums">
                              {formatDate(
                                event.createdAt,
                                "dd MMM yyyy 'à' HH:mm"
                              )}
                            </span>

                          </span>

                        </div>

                      </div>

                    </div>

                  </article>

                )
              })}

            </div>

          )}

        </div>

        {/* Pagination */}
        {filtered.length > 0 && (

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={handlePageChange}
            isFetching={isFetching}
          />

        )}

        {/* Footer */}
        {filtered.length > 0 && (

          <div className="
            flex flex-wrap items-center
            justify-between gap-2
            border-t border-[#dedbd2]
            bg-[#fbfaf7] px-4 py-3
            text-[10px] text-slate-500
            dark:border-slate-800
            dark:bg-slate-950/50
            dark:text-slate-400 sm:px-5
          ">

            <span className="
              inline-flex items-center gap-2
            ">

              <Filter className="h-3 w-3 text-[#a47a35]" />

              Affichage de {filtered.length} sur{' '}
              {pagination.total || events.length} événement
              {(pagination.total || events.length) > 1 ? 's' : ''}

            </span>

            <span className="
              inline-flex items-center gap-2
            ">

              <RefreshCw className="h-3 w-3 text-[#a47a35]" />

              Actualisation automatique · 30s

            </span>

          </div>

        )}

      </Card>

      {/* ═══════════════════════════════════════════════════════════════
          MODALE DE CONFIRMATION
          Logique et composant d'origine conservés
      ═══════════════════════════════════════════════════════════════ */}

      <ConfirmActionModal
        open={confirmModal.open}
        onClose={closeConfirm}
        onConfirm={handleConfirm}
        action={confirmModal.action || 'resolve'}
        itemName={confirmModal.event?.type}
        loading={isPending}
        preset={getPreset()}
      />

    </div>
  )
}