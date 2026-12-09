import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Trash2,
  Search,
  X,
  FileText,
  ShieldAlert,
  User,
  RefreshCw,
  Clock,
  Award,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertTriangle,
  Filter,
  ShieldCheck,
  Activity,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import Modal from '@/components/ui/Modal.jsx'

import { notificationApi } from '@/services/notification.api'
import { formatDate } from '@/utils/formatDate'
import { useDebounce } from '@/hooks/useDebounce'
import { useSound } from '@/hooks/useSound'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════

const PAGE_SIZE = 4

const NOTIFICATIONS_BACKGROUND = '/images/verification-hero-background.png'

const TYPE_CONFIG = {
  ATTESTATION_CREATED: {
    icon: FileText,
    label: 'Attestation créée',
  },

  ATTESTATION_VALIDATED: {
    icon: Check,
    label: 'Attestation validée',
  },

  ATTESTATION_SIGNED: {
    icon: Award,
    label: 'Attestation signée',
  },

  ATTESTATION_DELIVERED: {
    icon: ArrowRight,
    label: 'Attestation délivrée',
  },

  ATTESTATION_REVOKED: {
    icon: AlertCircle,
    label: 'Attestation révoquée',
  },

  SECURITY_ALERT: {
    icon: ShieldAlert,
    label: 'Alerte sécurité',
  },

  SYSTEM: {
    icon: Bell,
    label: 'Système',
  },

  USER_CREATED: {
    icon: User,
    label: 'Utilisateur créé',
  },

  STUDENT_IMPORTED: {
    icon: User,
    label: 'Étudiants importés',
  },
}

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Toutes' },
  { value: 'UNREAD', label: 'Non lues' },
  { value: 'READ', label: 'Lues' },
]

function getTypeConfig(type) {
  return TYPE_CONFIG[type] || {
    icon: Bell,
    label: type,
  }
}

// ═══════════════════════════════════════════════════════════════
// PAGINATION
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

function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  isFetching,
}) {
  if (total <= 0) return null

  const pages = getPageNumbers(page, totalPages)

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const btnBase = `
    inline-flex h-9 min-w-9 items-center justify-center gap-1
    rounded-md
    border text-xs font-semibold transition-all duration-200
    disabled:cursor-not-allowed disabled:opacity-40
    focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b45]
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
      <p className="text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">

        Affichage de{' '}

        <span className="font-bold tabular-nums text-[#24374b] dark:text-white">
          {from}–{to}
        </span>

        {' '}sur{' '}

        <span className="font-bold tabular-nums text-[#24374b] dark:text-white">
          {total}
        </span>

        {' '}notification{total > 1 ? 's' : ''}

      </p>

      {/* Pagination desktop */}
      {totalPages > 1 && (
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
      )}

      {/* Pagination mobile */}
      {totalPages > 1 && (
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
      )}

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// BADGE DU TYPE DE NOTIFICATION
// ═══════════════════════════════════════════════════════════════

function NotificationTypeBadge({ label }) {
  return (
    <span className="
      inline-flex max-w-full items-center
      rounded-md
      border border-[#e5dfd2] bg-[#f7f5f0]
      px-2 py-1 text-[10px]
      font-bold uppercase tracking-wider text-[#8b7652]
      dark:border-slate-700 dark:bg-slate-800
      dark:text-slate-400
    ">
      {label}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// ACTIONS SUR UNE NOTIFICATION
// ═══════════════════════════════════════════════════════════════

function NotificationActions({
  notification,
  onMarkRead,
  onDelete,
}) {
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
    <div className="inline-flex shrink-0 items-center gap-1">

      {!notification.isRead && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onMarkRead(notification)
          }}
          className={btn}
          title="Marquer comme lu"
          aria-label="Marquer comme lu"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={(e) => onDelete(e, notification)}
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
// PAGE PRINCIPALE
// ═══════════════════════════════════════════════════════════════

export default function NotificationsPage() {
  const queryClient = useQueryClient()
  const { play } = useSound()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [page, setPage] = useState(1)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingNotif, setDeletingNotif] = useState(null)

  // ═══════════════════════════════════════════════════════════════
  // RECHERCHE AVEC DEBOUNCE
  // ═══════════════════════════════════════════════════════════════

  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filter])

  // ═══════════════════════════════════════════════════════════════
  // REACT QUERY
  // ═══════════════════════════════════════════════════════════════

  const {
    data,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['notifications'],

    queryFn: async () => {
      const params = {
        limit: 200,
      }

      const res = await notificationApi.list(params)

      return res.data.data
    },

    refetchInterval: 30000,
  })

  const notifications = data?.data || []
  const unreadCount = data?.unreadCount || 0

  // ═══════════════════════════════════════════════════════════════
  // FILTRAGE LOCAL
  // ═══════════════════════════════════════════════════════════════

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'UNREAD' && n.isRead) return false

      if (filter === 'READ' && !n.isRead) return false

      if (debouncedSearch) {
        const searchable = `${n.title} ${n.message} ${n.type}`.toLowerCase()

        if (!searchable.includes(debouncedSearch.toLowerCase())) {
          return false
        }
      }

      return true
    })
  }, [notifications, filter, debouncedSearch])

  // ═══════════════════════════════════════════════════════════════
  // PAGINATION LOCALE
  // ═══════════════════════════════════════════════════════════════

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedNotifications = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE

    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, currentPage])

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : MARQUER UNE NOTIFICATION COMME LUE
  // ═══════════════════════════════════════════════════════════════

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationApi.markAsRead(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['notifications'],
      })

      queryClient.invalidateQueries({
        queryKey: ['notifications-live'],
      })
    },

    onError: (err) => {
      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : TOUT MARQUER COMME LU
  // ═══════════════════════════════════════════════════════════════

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),

    onSuccess: () => {
      play('success')

      toast.success('Toutes les notifications lues')

      queryClient.invalidateQueries({
        queryKey: ['notifications'],
      })

      queryClient.invalidateQueries({
        queryKey: ['notifications-live'],
      })
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // MUTATION : SUPPRIMER UNE NOTIFICATION
  // ═══════════════════════════════════════════════════════════════

  const deleteMutation = useMutation({
    mutationFn: (id) => notificationApi.remove(id),

    onSuccess: () => {
      play('success')

      toast.success('Notification supprimée')

      queryClient.invalidateQueries({
        queryKey: ['notifications'],
      })

      queryClient.invalidateQueries({
        queryKey: ['notifications-live'],
      })

      setDeleteOpen(false)
      setDeletingNotif(null)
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

  const handleMarkRead = (notif) => {
    if (notif.isRead) return

    markReadMutation.mutate(notif.id)
  }

  const handleDelete = (e, notif) => {
    e.stopPropagation()

    play('click')

    setDeletingNotif(notif)
    setDeleteOpen(true)
  }

  const handleConfirmDelete = () => {
    if (!deletingNotif) return

    deleteMutation.mutate(deletingNotif.id)
  }

  const goToPage = (p) => {
    const target = Math.max(
      1,
      Math.min(p, totalPages)
    )

    if (target === currentPage) return

    play('click')

    setPage(target)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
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

  // ═══════════════════════════════════════════════════════════════
  // RENDU
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="w-full min-w-0 space-y-6 text-[#24374b] dark:text-white">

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
            url("${NOTIFICATIONS_BACKGROUND}")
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
                <Bell className="h-7 w-7" />
              </div>

              <div>

                <h1 className="
                  font-serif text-2xl font-bold
                  tracking-tight text-white sm:text-3xl
                ">
                  Notifications
                </h1>

                <p className="
                  mt-2 text-xs leading-6
                  text-slate-200 sm:text-sm
                ">
                  Consultez et gérez les événements récents de la plateforme.
                </p>

              </div>

            </div>

          </div>

          {/* Actions */}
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

            {unreadCount > 0 && (
              <Button
                onClick={() => markAllReadMutation.mutate()}
                loading={markAllReadMutation.isPending}
                className="
                  !h-10 !flex-1 !rounded-md
                  !border-[#d8b779] !bg-[#d8b779]
                  !px-4 !text-xs !font-bold !text-[#19324e]
                  hover:!bg-[#e5ca91] sm:!flex-none
                "
              >
                <CheckCheck className="h-4 w-4" />
                Tout marquer comme lu
              </Button>
            )}

          </div>

        </div>

        {/* Bas du header */}
        <div className="
          relative z-10 mt-6 flex flex-wrap items-center
          gap-4 border-t border-white/15
          pt-4 text-[10px] text-slate-300
        ">

          <span className="inline-flex items-center gap-2">

            <Bell className="h-3.5 w-3.5 text-[#d8b779]" />

            {notifications.length} notification
            {notifications.length > 1 ? 's' : ''}

          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">

            <AlertCircle className="h-3.5 w-3.5 text-[#d8b779]" />

            {unreadCount} non lue
            {unreadCount > 1 ? 's' : ''}

          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">

            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />

            Actualisation automatique toutes les 30 secondes

          </span>

        </div>

      </header>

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
                Retrouvez rapidement une notification.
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
                placeholder="Rechercher par titre, message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Rechercher une notification"
              />

            </div>

            {/* Filtres */}
            <div className="
              flex flex-wrap items-center gap-2
            ">

              {/* Filtre de lecture */}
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
                      items-center justify-center gap-1.5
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
                            text-slate-600 hover:bg-[#f8f3e8]
                            hover:text-[#a47a35]
                            dark:text-slate-400
                            dark:hover:bg-slate-800
                            dark:hover:text-[#d8b779]
                          `
                      }
                    `}
                  >

                    {f.label}

                    {f.value === 'UNREAD' && unreadCount > 0 && (

                      <span className={`
                        inline-flex h-[17px] min-w-[17px]
                        items-center justify-center
                        rounded-md
                        px-1 text-[10px] font-bold
                        ${
                          filter === 'UNREAD'
                            ? 'bg-[#d8b779] text-[#19324e]'
                            : `
                              bg-[#f0ece2] text-[#8b7652]
                              dark:bg-slate-700 dark:text-slate-200
                            `
                        }
                      `}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>

                    )}

                  </button>

                ))}

              </div>

              {/* Effacer la recherche */}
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
                    dark:bg-slate-900 dark:text-slate-300
                    dark:hover:bg-slate-800
                  "
                  title="Effacer la recherche"
                >
                  <X className="h-3.5 w-3.5" />
                  Effacer
                </button>
              )}

            </div>

          </div>

          {/* Résultats et filtres actifs */}
          {(search || filter !== 'ALL') && (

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
                    FILTER_OPTIONS.find((f) => f.value === filter)?.label
                  }
                </FilterTag>
              )}

            </div>

          )}

        </div>

      </Card>

      {/* ═══════════════════════════════════════════════════════
          LISTE DES NOTIFICATIONS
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
              <Bell className="h-5 w-5" />
            </div>

            <div>

              <h2 className="
                text-sm font-bold
                text-[#24374b] dark:text-white
              ">
                Centre de notifications
              </h2>

              <p className="
                mt-1 text-[11px]
                text-slate-500 dark:text-slate-400
              ">
                Historique des événements de la plateforme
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

            {filtered.length} notification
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
                Chargement des notifications...
              </p>

            </div>

          ) : filtered.length === 0 ? (

            <div className="p-6 sm:p-10">

              <EmptyState
                icon={
                  filter === 'UNREAD' ? BellOff : Bell
                }
                title={
                  search || filter !== 'ALL'
                    ? 'Aucun résultat'
                    : 'Aucune notification'
                }
                description={
                  search || filter !== 'ALL'
                    ? "Essayez d'autres critères de recherche."
                    : 'Les notifications apparaîtront ici automatiquement.'
                }
              />

            </div>

          ) : (

            <div className="
              divide-y divide-[#eeeae1]
              dark:divide-slate-800
            ">

              {paginatedNotifications.map((notif) => {
                const cfg = getTypeConfig(notif.type)
                const Icon = cfg.icon

                return (

                  <article
                    key={notif.id}
                    onClick={() => handleMarkRead(notif)}
                    className={`
                      group cursor-pointer
                      p-4 transition-colors
                      hover:bg-[#fbfaf7]
                      dark:hover:bg-slate-800/40
                      sm:p-5
                      ${
                        !notif.isRead
                          ? 'bg-[#fcfaf5] dark:bg-slate-900/70'
                          : 'bg-white dark:bg-slate-900'
                      }
                    `}
                  >

                    <div className="flex items-start gap-3 sm:gap-4">

                      {/* Icône */}
                      <div className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-md border
                        ${
                          notif.isRead
                            ? `
                              border-[#dedbd2]
                              bg-[#f7f5f0] text-[#8b7652]
                              dark:border-slate-700
                              dark:bg-slate-800
                              dark:text-slate-400
                            `
                            : `
                              border-[#b58b45]/30
                              bg-[#19324e] text-[#e5ca91]
                              dark:border-[#b58b45]/40
                              dark:bg-[#294965]
                            `
                        }
                      `}>
                        <Icon
                          className="h-4 w-4"
                          strokeWidth={2.2}
                        />
                      </div>

                      {/* Contenu */}
                      <div className="min-w-0 flex-1">

                        <div className="
                          flex flex-col gap-3
                          sm:flex-row sm:items-start
                          sm:justify-between
                        ">

                          <div className="min-w-0 flex-1">

                            {/* Titre et statut */}
                            <div className="
                              flex flex-wrap items-center gap-2
                            ">

                              {!notif.isRead && (
                                <span className="
                                  h-1.5 w-1.5 shrink-0
                                  bg-[#b58b45]
                                " />
                              )}

                              <h3 className={`
                                min-w-0 text-sm leading-tight
                                ${
                                  notif.isRead
                                    ? `
                                      font-semibold
                                      text-[#536273]
                                      dark:text-slate-300
                                    `
                                    : `
                                      font-bold
                                      text-[#24374b]
                                      dark:text-white
                                    `
                                }
                              `}>
                                {notif.title}
                              </h3>

                              <NotificationTypeBadge
                                label={cfg.label}
                              />

                            </div>

                            {/* Message */}
                            <p className={`
                              mt-2 text-[13px] leading-relaxed
                              ${
                                notif.isRead
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : 'text-slate-700 dark:text-slate-300'
                              }
                            `}>
                              {notif.message}
                            </p>

                            {/* Lien */}
                            {notif.link && (
                              <Link
                                to={notif.link}
                                onClick={(e) => e.stopPropagation()}
                                className="
                                  mt-3 inline-flex items-center gap-2
                                  rounded-md
                                  text-xs font-bold
                                  text-[#a47a35]
                                  transition-colors
                                  hover:text-[#19324e]
                                  dark:text-[#d8b779]
                                  dark:hover:text-[#e5ca91]
                                "
                              >
                                Voir les détails

                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            )}

                          </div>

                          {/* Actions */}
                          <div className="
                            flex shrink-0 items-center
                            justify-end gap-1
                          ">

                            <NotificationActions
                              notification={notif}
                              onMarkRead={handleMarkRead}
                              onDelete={handleDelete}
                            />

                          </div>

                        </div>

                        {/* Informations de date */}
                        <div className="
                          mt-3 flex flex-wrap
                          items-center gap-x-4 gap-y-2
                          border-t border-[#eeeae1]
                          pt-3 text-[10px] text-slate-500
                          dark:border-slate-800
                          dark:text-slate-400
                        ">

                          <span className="
                            inline-flex items-center gap-1.5
                          ">

                            <Clock className="
                              h-3.5 w-3.5 text-[#a47a35]
                            " />

                            <span className="tabular-nums">
                              {formatDate(
                                notif.createdAt,
                                "dd MMM yyyy 'à' HH:mm"
                              )}
                            </span>

                          </span>

                          {notif.isRead && notif.readAt && (

                            <span className="
                              inline-flex items-center gap-1.5
                            ">

                              <Check className="
                                h-3.5 w-3.5 text-[#a47a35]
                              " />

                              Lu{' '}
                              {formatDate(
                                notif.readAt,
                                'dd MMM à HH:mm'
                              )}

                            </span>

                          )}

                          {!notif.isRead && (

                            <span className="
                              inline-flex items-center gap-1.5
                              font-semibold text-[#a47a35]
                              dark:text-[#d8b779]
                            ">

                              <span className="
                                h-1.5 w-1.5 bg-[#b58b45]
                              " />

                              Non lue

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
            onPageChange={goToPage}
            isFetching={isFetching}
          />
        )}

        {/* Footer de la liste */}
        {filtered.length > 0 && (

          <div className="
            flex flex-wrap items-center
            justify-between gap-2
            border-t border-[#dedbd2]
            bg-[#fbfaf7] px-4 py-3
            text-[10px] text-slate-500
            dark:border-slate-800
            dark:bg-slate-950/50 dark:text-slate-400
            sm:px-5
          ">

            <span className="
              inline-flex items-center gap-2
            ">
              <Bell className="h-3 w-3 text-[#a47a35]" />

              Suivi des notifications
            </span>

            <span className="
              inline-flex items-center gap-2
            ">
              <Activity className="h-3 w-3 text-[#a47a35]" />

              {PAGE_SIZE} notifications maximum par page
            </span>

          </div>

        )}

      </Card>

      {/* ═══════════════════════════════════════════════════════
          MODALE DE SUPPRESSION
      ═══════════════════════════════════════════════════════ */}

      <Modal
        open={deleteOpen}
        onClose={() => {
          if (deleteMutation.isPending) return

          play('click')

          setDeleteOpen(false)
          setDeletingNotif(null)
        }}
        title="Confirmer la suppression"
        size="md"
        footer={
          <>

            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                play('click')

                setDeleteOpen(false)
                setDeletingNotif(null)
              }}
              disabled={deleteMutation.isPending}
              className="!rounded-md"
            >
              Annuler
            </Button>

            <Button
              variant="danger"
              type="button"
              loading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
              className="!rounded-md"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </Button>

          </>
        }
      >

        {deletingNotif && (() => {
          const cfg = getTypeConfig(deletingNotif.type)
          const Icon = cfg.icon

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
                    Voulez-vous vraiment supprimer cette notification ?
                  </p>

                  <p className="
                    mt-1 text-[13px] leading-relaxed
                    text-slate-500 dark:text-slate-400
                  ">
                    Cette action est irréversible.
                  </p>

                </div>

              </div>

              {/* Aperçu de la notification */}
              <div className="
                rounded-md
                border border-[#dedbd2]
                bg-[#fbfaf7] p-3
                dark:border-slate-800 dark:bg-slate-950
              ">

                <p className="
                  mb-3 border-b border-[#e5dfd2]
                  pb-2.5 text-[10px]
                  font-bold uppercase tracking-widest
                  text-[#8b7652]
                  dark:border-slate-800 dark:text-slate-500
                ">
                  Notification à supprimer
                </p>

                <div className="space-y-3">

                  {/* Identité */}
                  <div className="flex items-start gap-3">

                    <div className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-md
                      border border-[#b58b45]/30
                      bg-[#19324e] text-[#e5ca91]
                      dark:bg-[#294965]
                    ">
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={2.2}
                      />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="
                        text-[13px] font-bold
                        text-[#24374b] dark:text-white
                      ">
                        {deletingNotif.title}
                      </p>

                      <div className="mt-2">
                        <NotificationTypeBadge
                          label={cfg.label}
                        />
                      </div>

                    </div>

                  </div>

                  {/* Message */}
                  {deletingNotif.message && (

                    <p className="
                      border-t border-[#e5dfd2]
                      pt-3 text-[12px] leading-relaxed
                      text-slate-600 dark:border-slate-800
                      dark:text-slate-400
                    ">
                      {deletingNotif.message}
                    </p>

                  )}

                  {/* Date et état */}
                  <div className="
                    flex flex-wrap items-center
                    gap-x-3 gap-y-2
                    border-t border-[#e5dfd2]
                    pt-3 text-[11px] text-slate-500
                    dark:border-slate-800 dark:text-slate-400
                  ">

                    <span className="
                      inline-flex items-center gap-1.5
                    ">

                      <Clock className="
                        h-3.5 w-3.5 text-[#a47a35]
                      " />

                      <span className="tabular-nums">
                        {formatDate(
                          deletingNotif.createdAt,
                          "dd MMM yyyy 'à' HH:mm"
                        )}
                      </span>

                    </span>

                    {!deletingNotif.isRead && (

                      <span className="
                        inline-flex items-center gap-1.5
                        font-semibold text-[#a47a35]
                        dark:text-[#d8b779]
                      ">

                        <span className="
                          h-1.5 w-1.5 bg-[#b58b45]
                        " />

                        Non lue

                      </span>

                    )}

                  </div>

                </div>

              </div>

              {/* Avertissement */}
              <div className="
                flex items-start gap-2.5
                rounded-md
                border border-[#dedbd2]
                bg-white p-3
                dark:border-slate-800 dark:bg-slate-900
              ">

                <AlertCircle className="
                  mt-0.5 h-4 w-4 shrink-0
                  text-[#a47a35] dark:text-[#d8b779]
                " />

                <p className="
                  text-[11.5px] leading-relaxed
                  text-slate-500 dark:text-slate-400
                ">
                  Une fois supprimée, cette notification ne pourra pas être récupérée.
                </p>

              </div>

            </div>

          )
        })()}

      </Modal>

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