// src/features/audit/pages/AuditPage.jsx

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import {
  ScrollText,
  Search,
  X,
  Activity,
  ShieldCheck,
  User,
  FileText,
  Clock,
  LogIn,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Download,
  Fingerprint,
  Ban,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Hash,
  Database,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertTriangle,
  Filter,
  ShieldAlert,
  Globe,
} from 'lucide-react'

import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import SoundToggle from '@/components/ui/SoundToggle.jsx'
import Modal from '@/components/ui/Modal.jsx'

import { auditApi } from '@/services/audit.api'
import { formatDate } from '@/utils/formatDate'
import { useDebounce } from '@/hooks/useDebounce'
import { useSound, useSoundUnlock } from '@/hooks/useSound'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION
// 4 logs par page
// ═══════════════════════════════════════════════════════════════

const PAGE_SIZE = 4

const AUDIT_BACKGROUND = '/images/verification-hero-background.png'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION DES ACTIONS
// ═══════════════════════════════════════════════════════════════

const ACTION_CONFIG = {
  LOGIN: {
    icon: LogIn,
    label: 'Connexion',
    group: 'auth',
    nature: 'success',
  },

  LOGOUT: {
    icon: LogOut,
    label: 'Déconnexion',
    group: 'auth',
    nature: 'info',
  },

  LOGIN_FAILED: {
    icon: AlertCircle,
    label: 'Échec connexion',
    group: 'auth',
    nature: 'danger',
  },

  PASSWORD_CHANGED: {
    icon: ShieldCheck,
    label: 'Mot de passe modifié',
    group: 'auth',
    nature: 'success',
  },

  CREATE_USER: {
    icon: Plus,
    label: 'Création utilisateur',
    group: 'user',
    nature: 'success',
  },

  UPDATE_USER: {
    icon: Pencil,
    label: 'Modification utilisateur',
    group: 'user',
    nature: 'info',
  },

  DELETE_USER: {
    icon: Trash2,
    label: 'Suppression utilisateur',
    group: 'user',
    nature: 'danger',
  },

  ACTIVATE_USER: {
    icon: CheckCircle2,
    label: 'Activation utilisateur',
    group: 'user',
    nature: 'success',
  },

  DEACTIVATE_USER: {
    icon: Ban,
    label: 'Désactivation utilisateur',
    group: 'user',
    nature: 'danger',
  },

  CREATE_ROLE: {
    icon: Plus,
    label: 'Création rôle',
    group: 'role',
    nature: 'success',
  },

  UPDATE_ROLE: {
    icon: Pencil,
    label: 'Modification rôle',
    group: 'role',
    nature: 'info',
  },

  DELETE_ROLE: {
    icon: Trash2,
    label: 'Suppression rôle',
    group: 'role',
    nature: 'danger',
  },

  CREATE_PERMISSION: {
    icon: Plus,
    label: 'Création permission',
    group: 'role',
    nature: 'success',
  },

  UPDATE_PERMISSION: {
    icon: Pencil,
    label: 'Modification permission',
    group: 'role',
    nature: 'info',
  },

  DELETE_PERMISSION: {
    icon: Trash2,
    label: 'Suppression permission',
    group: 'role',
    nature: 'danger',
  },

  CREATE_STUDENT: {
    icon: Plus,
    label: 'Création étudiant',
    group: 'student',
    nature: 'success',
  },

  UPDATE_STUDENT: {
    icon: Pencil,
    label: 'Modification étudiant',
    group: 'student',
    nature: 'info',
  },

  DELETE_STUDENT: {
    icon: Trash2,
    label: 'Suppression étudiant',
    group: 'student',
    nature: 'danger',
  },

  IMPORT_STUDENTS: {
    icon: Database,
    label: 'Import étudiants',
    group: 'student',
    nature: 'info',
  },

  CREATE_ATTESTATION: {
    icon: Plus,
    label: 'Création attestation',
    group: 'attestation',
    nature: 'success',
  },

  UPDATE_ATTESTATION: {
    icon: Pencil,
    label: 'Modification attestation',
    group: 'attestation',
    nature: 'info',
  },

  VALIDATE_ATTESTATION: {
    icon: CheckCircle2,
    label: 'Validation attestation',
    group: 'attestation',
    nature: 'success',
  },

  SIGN_ATTESTATION: {
    icon: Fingerprint,
    label: 'Signature attestation',
    group: 'attestation',
    nature: 'success',
  },

  DELIVER_ATTESTATION: {
    icon: Download,
    label: 'Délivrance attestation',
    group: 'attestation',
    nature: 'success',
  },

  REVOKE_ATTESTATION: {
    icon: Ban,
    label: 'Révocation attestation',
    group: 'attestation',
    nature: 'danger',
  },

  ARCHIVE_ATTESTATION: {
    icon: Database,
    label: 'Archivage attestation',
    group: 'attestation',
    nature: 'info',
  },

  GENERATE_PDF: {
    icon: FileText,
    label: 'Génération PDF',
    group: 'file',
    nature: 'info',
  },

  GENERATE_QR: {
    icon: Hash,
    label: 'Génération QR',
    group: 'file',
    nature: 'info',
  },

  DOWNLOAD_PDF: {
    icon: Download,
    label: 'Téléchargement PDF',
    group: 'file',
    nature: 'info',
  },

  UPLOAD_LOGO: {
    icon: Plus,
    label: 'Upload logo',
    group: 'file',
    nature: 'success',
  },

  DELETE_LOGO: {
    icon: Trash2,
    label: 'Suppression logo',
    group: 'file',
    nature: 'danger',
  },

  CHANGE_TEMPLATE: {
    icon: RefreshCw,
    label: 'Changement modèle',
    group: 'file',
    nature: 'info',
  },

  VERIFICATION_ATTEMPT: {
    icon: ShieldCheck,
    label: 'Vérification',
    group: 'verification',
    nature: 'info',
  },

  SECURITY_ACTION: {
    icon: AlertCircle,
    label: 'Action sécurité',
    group: 'security',
    nature: 'danger',
  },
}

// ═══════════════════════════════════════════════════════════════
// GROUPES DE FILTRAGE
// ═══════════════════════════════════════════════════════════════

const GROUPS = [
  {
    value: 'ALL',
    label: 'Toutes les actions',
  },
  {
    value: 'auth',
    label: 'Authentification',
  },
  {
    value: 'user',
    label: 'Utilisateurs',
  },
  {
    value: 'role',
    label: 'Rôles & Permissions',
  },
  {
    value: 'student',
    label: 'Étudiants',
  },
  {
    value: 'attestation',
    label: 'Attestations',
  },
  {
    value: 'file',
    label: 'Fichiers',
  },
  {
    value: 'verification',
    label: 'Vérifications',
  },
  {
    value: 'security',
    label: 'Sécurité',
  },
]

// ═══════════════════════════════════════════════════════════════
// STYLES SELON LA NATURE DE L'ACTION
// ═══════════════════════════════════════════════════════════════

const natureStyles = {
  success: {
    icon: `
      border border-[#b58b45]/30
      bg-[#f0ece2] text-[#a47a35]
      dark:border-[#b58b45]/30
      dark:bg-slate-800 dark:text-[#d8b779]
    `,

    title: `
      text-[#24374b] dark:text-white
    `,
  },

  danger: {
    icon: `
      border border-rose-200
      bg-rose-50 text-rose-600
      dark:border-rose-900/70
      dark:bg-rose-950/40 dark:text-rose-400
    `,

    title: `
      text-rose-700 dark:text-rose-300
    `,
  },

  info: {
    icon: `
      border border-[#b58b45]/30
      bg-[#19324e] text-[#e5ca91]
      dark:border-[#b58b45]/30
      dark:bg-[#294965] dark:text-[#e5ca91]
    `,

    title: `
      text-[#24374b] dark:text-white
    `,
  },
}

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

function getActionConfig(action) {
  return (
    ACTION_CONFIG[action] || {
      icon: Activity,
      label: action,
      group: 'other',
      nature: 'info',
    }
  )
}

function getNatureStyle(nature) {
  return natureStyles[nature] || natureStyles.info
}

// ═══════════════════════════════════════════════════════════════
// PAGINATION HELPERS
// ═══════════════════════════════════════════════════════════════

function getPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from(
      { length: total },
      (_, i) => i + 1
    )
  }

  const pages = [1]

  const left = Math.max(2, current - 1)
  const right = Math.min(total - 1, current + 1)

  if (left > 2) {
    pages.push('…')
  }

  for (let i = left; i <= right; i++) {
    pages.push(i)
  }

  if (right < total - 1) {
    pages.push('…')
  }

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

  const from = total === 0
    ? 0
    : (page - 1) * pageSize + 1

  const to = Math.min(
    page * pageSize,
    total
  )

  const btnBase = `
    inline-flex h-9 min-w-9 items-center
    justify-center gap-1
    rounded-md
    border text-xs font-semibold
    transition-all duration-200
    disabled:cursor-not-allowed disabled:opacity-40
    focus:outline-none
    focus-visible:ring-2 focus-visible:ring-[#b58b45]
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
// COMPOSANT : BADGE DE GROUPE
// ═══════════════════════════════════════════════════════════════

function ActionBadge({ children }) {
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
      {children}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : TAG FILTRE ACTIF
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
// COMPOSANT : ACTION SUR UN LOG
// ═══════════════════════════════════════════════════════════════

function AuditLogActions({ onDelete, log }) {
  const btn = `
    inline-flex h-8 w-8 items-center justify-center
    rounded-md
    border border-[#dedbd2] bg-white text-slate-500
    transition-all duration-200
    hover:border-rose-300 hover:bg-rose-50
    hover:text-rose-600
    focus:outline-none
    focus-visible:ring-2 focus-visible:ring-[#b58b45]
    dark:border-slate-700 dark:bg-slate-900
    dark:text-slate-400
    dark:hover:border-rose-900
    dark:hover:bg-rose-950/30 dark:hover:text-rose-400
  `

  return (
    <button
      type="button"
      onClick={(e) => onDelete(e, log)}
      className={btn}
      aria-label="Supprimer ce log"
      title="Supprimer ce log"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  )
}

// ═══════════════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ═══════════════════════════════════════════════════════════════

export default function AuditPage() {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [page, setPage] = useState(1)

  const [clearAllOpen, setClearAllOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingLog, setDeletingLog] = useState(null)

  const debouncedSearch = useDebounce(search, 400)

  const { play } = useSound()

  useSoundUnlock()

  // ═══════════════════════════════════════════════════════════════
  // RÉINITIALISATION DE LA PAGE
  // ═══════════════════════════════════════════════════════════════

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, groupFilter])

  // ═══════════════════════════════════════════════════════════════
  // REACT QUERY
  // ═══════════════════════════════════════════════════════════════

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    error,
  } = useQuery({
    queryKey: ['audit-logs', debouncedSearch],

    queryFn: async () => {
      const params = {
        limit: 200,
      }

      const res = await auditApi.list(params)

      return res.data?.data
    },

    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: false,
    staleTime: 0,
    retry: 2,
    retryDelay: (attempt) =>
      Math.min(1000 * 2 ** attempt, 10000),
  })

  const logs = data?.data || []
  const pagination = data?.pagination || {}

  // ═══════════════════════════════════════════════════════════════
  // FILTRAGE LOCAL
  // ═══════════════════════════════════════════════════════════════

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      const cfg = getActionConfig(log.action)

      if (
        groupFilter !== 'ALL' &&
        cfg.group !== groupFilter
      ) {
        return false
      }

      if (debouncedSearch) {
        const searchable = [
          log.action,
          log.description,
          log.entityType,
          log.entityId,
          log.user?.firstName,
          log.user?.lastName,
          log.user?.email,
          log.ipAddress,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        if (
          !searchable.includes(
            debouncedSearch.toLowerCase()
          )
        ) {
          return false
        }
      }

      return true
    })
  }, [logs, groupFilter, debouncedSearch])

  // ═══════════════════════════════════════════════════════════════
  // PAGINATION LOCALE
  // ═══════════════════════════════════════════════════════════════

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE

    return filtered.slice(
      start,
      start + PAGE_SIZE
    )
  }, [filtered, currentPage])

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : SUPPRIMER UN LOG
  // ═══════════════════════════════════════════════════════════════

  const deleteMutation = useMutation({
    mutationFn: (id) => auditApi.remove(id),

    onSuccess: () => {
      play('success')

      toast.success('Log supprimé')

      queryClient.invalidateQueries({
        queryKey: ['audit-logs'],
      })

      setDeleteOpen(false)
      setDeletingLog(null)
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : SUPPRIMER TOUS LES LOGS
  // ═══════════════════════════════════════════════════════════════

  const deleteAllMutation = useMutation({
    mutationFn: () => auditApi.removeAll(),

    onSuccess: (res) => {
      play('success')

      const count = res.data?.data?.deleted || 0

      toast.success(`${count} log(s) supprimé(s)`)

      setClearAllOpen(false)
      setConfirmText('')

      queryClient.invalidateQueries({
        queryKey: ['audit-logs'],
      })

      setPage(1)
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

  const handleRefresh = () => {
    refetch()

    setTimeout(() => play('success'), 350)
  }

  const handleClear = () => {
    setSearch('')
    setGroupFilter('ALL')
    setPage(1)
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

  const handleDelete = (e, log) => {
    e.stopPropagation()

    play('click')

    setDeletingLog(log)
    setDeleteOpen(true)
  }

  const handleDeleteAll = () => {
    if (
      confirmText.trim().toUpperCase() !== 'SUPPRIMER'
    ) {
      return
    }

    deleteAllMutation.mutate()
  }

  const closeDeleteModal = () => {
    if (deleteMutation.isPending) return

    play('click')

    setDeleteOpen(false)
    setDeletingLog(null)
  }

  const closeClearAllModal = () => {
    if (deleteAllMutation.isPending) return

    setClearAllOpen(false)
    setConfirmText('')
  }

  // ═══════════════════════════════════════════════════════════════
  // FILTRES ACTIFS
  // ═══════════════════════════════════════════════════════════════

  const hasActiveFilters =
    Boolean(search) || groupFilter !== 'ALL'

  const groupLabel = GROUPS.find(
    (g) => g.value === groupFilter
  )?.label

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
            url("${AUDIT_BACKGROUND}")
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
                <ScrollText className="h-7 w-7" />
              </div>

              <div>

                <h1 className="
                  font-serif text-2xl font-bold
                  tracking-tight text-white sm:text-3xl
                ">
                  Journal d'audit
                </h1>

                <p className="
                  mt-2 text-xs leading-6
                  text-slate-200 sm:text-sm
                ">
                  Consultez l'historique complet des opérations sensibles de la plateforme.
                </p>

              </div>

            </div>

          </div>

          {/* Actions */}
          <div className="
            flex flex-wrap items-center gap-2
          ">

            <SoundToggle />

            <button
              type="button"
              onClick={() => {
                play('click')
                setClearAllOpen(true)
              }}
              disabled={logs.length === 0}
              className="
                inline-flex h-10 flex-1
                items-center justify-center gap-2
                rounded-md
                border border-white/30
                bg-white/10 px-4
                text-xs font-bold text-white
                backdrop-blur-sm transition-all
                hover:border-rose-300 hover:bg-rose-500/10
                disabled:cursor-not-allowed
                disabled:opacity-40
                focus:outline-none
                focus-visible:ring-2 focus-visible:ring-[#d8b779]
                sm:flex-none
              "
            >
              <Trash2 className="h-4 w-4 text-[#e3c58c]" />
              Vider le journal
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="
                inline-flex h-10 flex-1
                items-center justify-center gap-2
                rounded-md
                border border-white/30
                bg-white/10 px-4
                text-xs font-bold text-white
                backdrop-blur-sm transition-all
                hover:border-[#e3c58c]
                hover:bg-white/15
                disabled:cursor-not-allowed
                disabled:opacity-40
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
          relative z-10 mt-6 flex flex-wrap
          items-center gap-4
          border-t border-white/15 pt-4
          text-[10px] text-slate-300
        ">

          <span className="inline-flex items-center gap-2">

            <Activity className="h-3.5 w-3.5 text-[#d8b779]" />

            {pagination.total || logs.length} événement
            {(pagination.total || logs.length) > 1 ? 's' : ''}

          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">

            <Fingerprint className="h-3.5 w-3.5 text-[#d8b779]" />

            Traçabilité des opérations

          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">

            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />

            Historique des actions sensibles

          </span>

        </div>

      </header>

      {/* ═══════════════════════════════════════════════════════
          MESSAGE D'ERREUR
      ═══════════════════════════════════════════════════════ */}

      {error && (

        <div className="
          flex items-start gap-3
          rounded-md
          border border-rose-200
          bg-rose-50/70 p-4
          dark:border-rose-900/60
          dark:bg-rose-950/20
        ">

          <div className="
            flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-md
            border border-rose-200
            bg-white text-rose-600
            dark:border-rose-900
            dark:bg-rose-950/40 dark:text-rose-400
          ">
            <AlertCircle className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">

            <p className="
              text-xs font-bold
              text-rose-800 dark:text-rose-300
            ">
              Erreur de chargement
            </p>

            <p className="
              mt-1 text-[11px] leading-relaxed
              text-rose-700 dark:text-rose-400
            ">
              {
                error?.response?.data?.message ||
                error?.message ||
                "Impossible de charger les logs d'audit."
              }
            </p>

          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="
              shrink-0 rounded-md
              text-[10px]
              font-bold text-rose-700
              underline underline-offset-2
              hover:text-rose-900
              dark:text-rose-400
            "
          >
            Réessayer
          </button>

        </div>

      )}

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
          dark:border-slate-800
          dark:bg-slate-950/50 sm:px-5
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
                Retrouvez une opération dans le journal d'audit.
              </p>

            </div>

            <span className="
              inline-flex items-center gap-2
              rounded-md
              border border-[#e5dfd2] bg-white
              px-3 py-2 text-[10px]
              font-semibold uppercase tracking-wider
              text-slate-500
              dark:border-slate-700
              dark:bg-slate-900 dark:text-slate-400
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
                placeholder="Rechercher par action, utilisateur, IP..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Rechercher dans le journal d'audit"
              />

            </div>

            {/* Filtre groupe */}
            <div className="relative min-w-0 sm:flex-none">

              <Filter className="
                pointer-events-none absolute
                left-3 top-1/2 h-4 w-4
                -translate-y-1/2 text-[#a47a35]
              " />

              <select
                value={groupFilter}
                onChange={(e) => {
                  play('click')
                  setGroupFilter(e.target.value)
                }}
                aria-label="Filtrer par catégorie"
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
                  sm:min-w-[210px]
                "
              >

                {GROUPS.map((g) => (
                  <option
                    key={g.value}
                    value={g.value}
                  >
                    {g.label}
                  </option>
                ))}

              </select>

            </div>

            {/* Effacer filtres */}
            {hasActiveFilters && (

              <button
                type="button"
                onClick={() => {
                  play('click')
                  handleClear()
                }}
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
                  dark:bg-slate-900 dark:text-slate-300
                  dark:hover:bg-slate-800
                "
                title="Effacer tous les filtres"
              >
                <X className="h-3.5 w-3.5" />
                Effacer
              </button>

            )}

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

              {groupFilter !== 'ALL' && (
                <FilterTag>
                  Catégorie : {groupLabel}
                </FilterTag>
              )}

            </div>

          )}

        </div>

      </Card>

      {/* ═══════════════════════════════════════════════════════
          JOURNAL D'AUDIT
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
          dark:border-slate-800
          dark:bg-slate-950/50 sm:px-5
        ">

          <div className="flex items-center gap-3">

            <div className="
              flex h-10 w-10 items-center justify-center
              rounded-md
              bg-[#f0ece2] text-[#a47a35]
              dark:bg-slate-800 dark:text-[#d8b779]
            ">
              <ScrollText className="h-5 w-5" />
            </div>

            <div>

              <h2 className="
                text-sm font-bold
                text-[#24374b] dark:text-white
              ">
                Historique des opérations
              </h2>

              <p className="
                mt-1 text-[11px]
                text-slate-500 dark:text-slate-400
              ">
                Liste des actions enregistrées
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
            dark:border-slate-700
            dark:bg-slate-900 dark:text-slate-400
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
                Chargement du journal d'audit...
              </p>

            </div>

          ) : filtered.length === 0 ? (

            <div className="p-6 sm:p-10">

              <EmptyState
                icon={ScrollText}
                title={
                  hasActiveFilters
                    ? 'Aucun résultat'
                    : 'Aucun événement'
                }
                description={
                  hasActiveFilters
                    ? "Essayez d'autres critères de recherche."
                    : 'Les actions sensibles apparaîtront ici automatiquement.'
                }
              />

            </div>

          ) : (

            <div className="
              divide-y divide-[#eeeae1]
              dark:divide-slate-800
            ">

              {paginatedLogs.map((log) => {
                const cfg = getActionConfig(log.action)
                const Icon = cfg.icon

                const nature = getNatureStyle(cfg.nature)

                const userName = log.user
                  ? `${log.user.firstName} ${log.user.lastName}`
                  : 'Système'

                return (

                  <article
                    key={log.id}
                    className="
                      group p-4
                      transition-colors
                      hover:bg-[#fbfaf7]
                      dark:hover:bg-slate-800/40
                      sm:p-5
                    "
                  >

                    <div className="
                      flex items-start gap-3 sm:gap-4
                    ">

                      {/* Icône */}
                      <div className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-md
                        ${nature.icon}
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

                          {/* Informations principales */}
                          <div className="min-w-0 flex-1">

                            {/* Titre et action */}
                            <div className="
                              flex flex-wrap items-center gap-2
                            ">

                              <h3 className={`
                                text-sm font-bold leading-tight
                                ${nature.title}
                              `}>
                                {cfg.label}
                              </h3>

                              <ActionBadge>
                                {log.action}
                              </ActionBadge>

                            </div>

                            {/* Description */}
                            {log.description && (

                              <p className="
                                mt-2 text-[13px] leading-relaxed
                                text-slate-600 dark:text-slate-400
                              ">
                                {log.description}
                              </p>

                            )}

                          </div>

                          {/* Date et actions */}
                          <div className="
                            flex shrink-0 items-center
                            justify-between gap-3
                            sm:justify-end
                          ">

                            <span className="
                              inline-flex items-center gap-1.5
                              text-[10px] text-slate-500
                              dark:text-slate-400
                            ">

                              <Clock className="
                                h-3.5 w-3.5 text-[#a47a35]
                              " />

                              <span className="tabular-nums">
                                {formatDate(
                                  log.createdAt,
                                  "dd MMM yyyy 'à' HH:mm"
                                )}
                              </span>

                            </span>

                            <AuditLogActions
                              onDelete={handleDelete}
                              log={log}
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
                          {log.ipAddress && (

                            <span className="
                              inline-flex items-center gap-1.5
                            ">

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
                                IP : {log.ipAddress}
                              </span>

                            </span>

                          )}

                          {/* Entité concernée */}
                          {log.entityType && (

                            <span className="
                              inline-flex items-center gap-1.5
                            ">

                              <FileText className="
                                h-3.5 w-3.5 text-[#a47a35]
                              " />

                              <span className="
                                font-semibold text-[#24374b]
                                dark:text-slate-300
                              ">
                                {log.entityType}
                              </span>

                              {log.entityId && (

                                <span className="
                                  rounded-md
                                  border border-[#dedbd2]
                                  bg-[#fbfaf7] px-1.5 py-0.5
                                  font-mono text-[10px]
                                  text-slate-500
                                  dark:border-slate-700
                                  dark:bg-slate-800
                                  dark:text-slate-400
                                ">
                                  #{String(log.entityId).slice(-6)}
                                </span>

                              )}

                            </span>

                          )}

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

        {/* Footer et légende */}
        {filtered.length > 0 && (

          <div className="
            flex flex-col gap-3
            border-t border-[#dedbd2]
            bg-[#fbfaf7] px-4 py-3
            dark:border-slate-800
            dark:bg-slate-950/50 sm:px-5
          ">

            <div className="
              flex flex-wrap items-center
              justify-between gap-3
            ">

              <p className="
                text-[10px] text-slate-500
                dark:text-slate-400
              ">

                Affichage de{' '}

                <span className="
                  font-bold text-[#24374b]
                  dark:text-white
                ">
                  {filtered.length}
                </span>

                {' '}sur{' '}

                <span className="
                  font-bold text-[#24374b]
                  dark:text-white
                ">
                  {pagination.total || logs.length}
                </span>

                {' '}événement
                {(pagination.total || logs.length) > 1 ? 's' : ''}

              </p>

              <span className="
                inline-flex items-center gap-2
                text-[10px] text-slate-500
                dark:text-slate-400
              ">

                <Fingerprint className="
                  h-3.5 w-3.5 text-[#a47a35]
                " />

                Traçabilité des opérations

              </span>

            </div>

            {/* Légende */}
            <div className="
              flex flex-wrap items-center
              gap-x-4 gap-y-2
              border-t border-[#e5dfd2]
              pt-3 text-[10px]
              text-slate-500
              dark:border-slate-800
              dark:text-slate-400
            ">

              <span className="
                inline-flex items-center gap-1.5
              ">
                <span className="
                  h-2 w-2 rounded-full bg-[#b58b45]
                " />
                Succès
              </span>

              <span className="
                inline-flex items-center gap-1.5
              ">
                <span className="
                  h-2 w-2 rounded-full bg-[#19324e]
                  dark:bg-[#d8b779]
                " />
                Information
              </span>

              <span className="
                inline-flex items-center gap-1.5
              ">
                <span className="
                  h-2 w-2 rounded-full bg-rose-600
                " />
                Échec / Critique
              </span>

            </div>

          </div>

        )}

      </Card>

      {/* ═══════════════════════════════════════════════════════
          MODALE : SUPPRIMER UN LOG
      ═══════════════════════════════════════════════════════ */}

      <Modal
        open={deleteOpen}
        onClose={closeDeleteModal}
        title="Confirmer la suppression"
        size="md"
        footer={
          <>

            <Button
              variant="secondary"
              type="button"
              onClick={closeDeleteModal}
              disabled={deleteMutation.isPending}
              className="!rounded-md"
            >
              Annuler
            </Button>

            <Button
              variant="danger"
              type="button"
              loading={deleteMutation.isPending}
              onClick={() => {
                if (deletingLog) {
                  deleteMutation.mutate(deletingLog.id)
                }
              }}
              className="!rounded-md"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </Button>

          </>
        }
      >

        {deletingLog && (() => {
          const cfg = getActionConfig(deletingLog.action)
          const Icon = cfg.icon

          const nature = getNatureStyle(cfg.nature)

          const userName = deletingLog.user
            ? `${deletingLog.user.firstName} ${deletingLog.user.lastName}`
            : 'Système'

          return (

            <div className="space-y-4">

              {/* Confirmation */}
              <div className="flex gap-3">

                <div className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-md
                  border border-[#dedbd2]
                  bg-[#f7f5f0] text-[#a47a35]
                  dark:border-slate-700
                  dark:bg-slate-800 dark:text-[#d8b779]
                ">
                  <AlertTriangle
                    className="h-5 w-5"
                    strokeWidth={2.2}
                  />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="
                    text-sm font-bold
                    text-[#24374b] dark:text-white
                  ">
                    Voulez-vous vraiment supprimer ce log ?
                  </p>

                  <p className="
                    mt-1 text-[13px] leading-relaxed
                    text-slate-500 dark:text-slate-400
                  ">
                    Cette action est irréversible.
                  </p>

                </div>

              </div>

              {/* Aperçu du log */}
              <div className="
                rounded-md
                border border-[#dedbd2]
                bg-[#fbfaf7] p-3
                dark:border-slate-800
                dark:bg-slate-950
              ">

                <p className="
                  mb-3 border-b border-[#e5dfd2]
                  pb-2.5 text-[10px]
                  font-bold uppercase tracking-widest
                  text-[#8b7652]
                  dark:border-slate-800 dark:text-slate-500
                ">
                  Log à supprimer
                </p>

                <div className="space-y-3">

                  {/* Action */}
                  <div className="flex items-start gap-3">

                    <div className={`
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-md
                      ${nature.icon}
                    `}>
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={2.2}
                      />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className={`
                        text-[13px] font-bold
                        ${nature.title}
                      `}>
                        {cfg.label}
                      </p>

                      <div className="mt-2">
                        <ActionBadge>
                          {deletingLog.action}
                        </ActionBadge>
                      </div>

                    </div>

                  </div>

                  {/* Description */}
                  {deletingLog.description && (

                    <div className="
                      flex items-start gap-2
                      border-t border-[#e5dfd2]
                      pt-3 text-[12px]
                      dark:border-slate-800
                    ">

                      <FileText className="
                        mt-0.5 h-3.5 w-3.5
                        shrink-0 text-[#a47a35]
                      " />

                      <span className="
                        leading-relaxed text-slate-600
                        dark:text-slate-400
                      ">
                        {deletingLog.description}
                      </span>

                    </div>

                  )}

                  {/* Utilisateur */}
                  <div className="
                    flex items-center gap-2 text-[11px]
                  ">

                    <User className="
                      h-3.5 w-3.5 text-[#a47a35]
                    " />

                    <span className="
                      font-medium text-slate-600
                      dark:text-slate-400
                    ">
                      {userName}
                    </span>

                  </div>

                  {/* Adresse IP */}
                  {deletingLog.ipAddress && (

                    <div className="
                      flex items-center gap-2 text-[11px]
                    ">

                      <Globe className="
                        h-3.5 w-3.5 text-[#a47a35]
                      " />

                      <span className="
                        font-mono text-slate-600
                        dark:text-slate-400
                      ">
                        {deletingLog.ipAddress}
                      </span>

                    </div>

                  )}

                  {/* Date */}
                  <div className="
                    flex items-center gap-2
                    border-t border-[#e5dfd2]
                    pt-3 text-[11px]
                    dark:border-slate-800
                  ">

                    <Clock className="
                      h-3.5 w-3.5 text-[#a47a35]
                    " />

                    <span className="
                      tabular-nums text-slate-600
                      dark:text-slate-400
                    ">
                      {formatDate(
                        deletingLog.createdAt,
                        "dd MMM yyyy 'à' HH:mm"
                      )}
                    </span>

                  </div>

                </div>

              </div>

              {/* Avertissement */}
              <div className="
                flex items-start gap-2.5
                rounded-md
                border border-amber-200
                bg-amber-50/70 p-3
                dark:border-amber-900/60
                dark:bg-amber-950/20
              ">

                <AlertTriangle className="
                  mt-0.5 h-4 w-4 shrink-0
                  text-amber-600 dark:text-amber-400
                " />

                <p className="
                  text-[11px] leading-relaxed
                  text-amber-800 dark:text-amber-300
                ">
                  Les logs d'audit servent de preuve de traçabilité.
                  Assurez-vous de ne supprimer que les entrées non essentielles.
                </p>

              </div>

            </div>

          )
        })()}

      </Modal>

      {/* ═══════════════════════════════════════════════════════
          MODALE : VIDER LE JOURNAL
      ═══════════════════════════════════════════════════════════════ */}

      <Modal
        open={clearAllOpen}
        onClose={closeClearAllModal}
        title="Vider le journal d'audit"
        size="md"
        footer={
          <>

            <Button
              variant="secondary"
              type="button"
              onClick={closeClearAllModal}
              disabled={deleteAllMutation.isPending}
              className="!rounded-md"
            >
              Annuler
            </Button>

            <Button
              variant="danger"
              type="button"
              loading={deleteAllMutation.isPending}
              disabled={
                confirmText.trim().toUpperCase() !== 'SUPPRIMER'
              }
              onClick={handleDeleteAll}
              className="!rounded-md"
            >
              <Trash2 className="h-4 w-4" />
              Vider le journal
            </Button>

          </>
        }
      >

        <div className="space-y-4">

          {/* Confirmation */}
          <div className="flex gap-3">

            <div className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-md
              border border-rose-200
              bg-rose-50 text-rose-600
              dark:border-rose-900
              dark:bg-rose-950/40 dark:text-rose-400
            ">
              <AlertTriangle
                className="h-5 w-5"
                strokeWidth={2.2}
              />
            </div>

            <div className="min-w-0 flex-1">

              <p className="
                text-sm font-bold
                text-[#24374b] dark:text-white
              ">
                Voulez-vous vraiment vider le journal ?
              </p>

              <p className="
                mt-1 text-[12px] leading-relaxed
                text-slate-500 dark:text-slate-400
              ">
                Cette action va supprimer{' '}

                <strong className="
                  font-bold text-rose-700
                  dark:text-rose-400
                ">
                  tous les logs d'audit
                </strong>

                {' '}de façon irréversible.

                Les logs d'audit sont essentiels pour la sécurité et la traçabilité.
              </p>

            </div>

          </div>

          {/* Résumé */}
          <div className="
            rounded-md
            border border-[#dedbd2]
            bg-[#fbfaf7] p-4
            dark:border-slate-800
            dark:bg-slate-950
          ">

            <div className="flex items-center gap-3">

              <div className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-md
                border border-[#b58b45]/30
                bg-[#f0ece2] text-[#a47a35]
                dark:bg-slate-800 dark:text-[#d8b779]
              ">
                <Database className="h-4 w-4" />
              </div>

              <div className="min-w-0">

                <p className="
                  text-[10px] font-bold uppercase
                  tracking-widest text-slate-500
                  dark:text-slate-400
                ">
                  Nombre de logs concernés
                </p>

                <p className="
                  mt-1 text-xl font-bold
                  tabular-nums text-[#24374b]
                  dark:text-white
                ">
                  {logs.length}
                </p>

              </div>

            </div>

            <p className="
              mt-3 border-t border-[#e5dfd2]
              pt-3 text-[11px]
              text-slate-500 dark:border-slate-800
              dark:text-slate-400
            ">
              log{logs.length > 1 ? 's' : ''} seront définitivement supprimés.
            </p>

          </div>

          {/* Confirmation textuelle */}
          <div>

            <label
              htmlFor="confirm-audit-delete"
              className="
                mb-2 block text-[11px]
                font-semibold text-[#24374b]
                dark:text-slate-200
              "
            >
              Tapez{' '}

              <span className="
                rounded-md
                border border-[#dedbd2]
                bg-[#fbfaf7] px-2 py-1
                font-mono font-bold
                text-rose-700
                dark:border-slate-700
                dark:bg-slate-800 dark:text-rose-400
              ">
                SUPPRIMER
              </span>

              {' '}pour confirmer
            </label>

            <input
              id="confirm-audit-delete"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="SUPPRIMER"
              autoComplete="off"
              className={`
                h-11 w-full rounded-md border px-3
                font-mono text-sm
                transition-colors
                focus:outline-none
                focus:ring-2 focus:ring-[#b58b45]/20
                ${
                  confirmText.trim().toUpperCase() === 'SUPPRIMER'
                    ? `
                      border-[#b58b45]
                      bg-[#f8f3e8]
                      dark:border-[#b58b45]
                      dark:bg-slate-800
                    `
                    : `
                      border-[#dedbd2]
                      bg-white
                      dark:border-slate-700
                      dark:bg-slate-900
                    `
                }
                text-[#24374b] dark:text-white
              `}
            />

            {confirmText.length > 0 &&
              confirmText.trim().toUpperCase() !== 'SUPPRIMER' && (

                <p className="
                  mt-2 flex items-center gap-1.5
                  text-[10px] text-rose-600
                  dark:text-rose-400
                ">
                  <AlertCircle className="h-3 w-3" />
                  Le texte de confirmation ne correspond pas.
                </p>

              )}

            {confirmText.trim().toUpperCase() === 'SUPPRIMER' && (

              <p className="
                mt-2 flex items-center gap-1.5
                text-[10px] font-semibold
                text-[#a47a35] dark:text-[#d8b779]
              ">
                <CheckCircle2 className="h-3 w-3" />
                Confirmation correcte.
              </p>

            )}

          </div>

        </div>

      </Modal>

    </div>
  )
}