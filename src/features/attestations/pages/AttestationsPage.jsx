
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Plus,
  FileText,
  Download,
  Eye,
  Hash,
  User,
  Calendar,
  SlidersHorizontal,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileDown,
  Loader2,
  GraduationCap,
  BookMarked,
  ShieldCheck,
} from 'lucide-react'

import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import Badge from '@/components/ui/Badge.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Spinner from '@/components/ui/Spinner.jsx'

import { ATTESTATION_STATUS } from '@/utils/constants'
import { formatDate } from '@/utils/formatDate'
import { attestationApi } from '@/services/attestation.api'
import { useDebounce } from '@/hooks/useDebounce'
import { useSound, useSoundUnlock } from '@/hooks/useSound'

import {
  LEVELS,
  PARCOURS,
  LEVEL_TONES,
  PARCOURS_TONES,
  getParcoursForLevel,
} from '@/utils/constants'



const PAGE_SIZE = 5

const ATTESTATIONS_BACKGROUND =
  '/images/verification-hero-background.png'

const statusDots = {
  ACTIVE: 'bg-emerald-500',
  SIGNED: 'bg-[#b58b45]',
  VALIDATED: 'bg-blue-500',
  DELIVERED: 'bg-emerald-500',
  ARCHIVED: 'bg-slate-400',
  REVOKED: 'bg-rose-500',
  DRAFT: 'bg-slate-400',
}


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
  if (totalPages <= 1) return null

  const pages = getPageNumbers(page, totalPages)

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const btnBase = `
    inline-flex h-9 min-w-9 items-center justify-center gap-1
    rounded-md border text-xs font-semibold transition-all duration-200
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
    <div className="flex flex-col gap-3 border-t border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:flex-row sm:items-center sm:justify-between sm:px-5">

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">
        <span className="font-bold tabular-nums text-[#24374b] dark:text-white">
          {from}–{to}
        </span>
        {' '}sur{' '}
        <span className="font-bold tabular-nums text-[#24374b] dark:text-white">
          {total}
        </span>
        {' '}résultat{total > 1 ? 's' : ''}
      </p>

      <div className="hidden items-center gap-1 sm:flex">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={page === 1 || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Première page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1 || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p, i) =>
          p === '…' ? (
            <span
              key={`e${i}`}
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
              className={`${btnBase} ${p === page ? btnActive : btnIdle}`}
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
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages || isFetching}
          className={`${btnBase} ${btnIdle}`}
          aria-label="Dernière page"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>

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

        <span className="rounded-md border border-[#dedbd2] bg-white px-3 py-2 text-xs font-bold tabular-nums text-[#24374b] dark:border-slate-700 dark:bg-slate-900 dark:text-white">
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



function LevelBadge({ level }) {
  if (!level) {
    return (
      <span className="text-xs text-slate-400 dark:text-slate-500">
        —
      </span>
    )
  }

  const tone = LEVEL_TONES[level] || {}

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-md border px-2 py-1 text-[10px]
        font-bold uppercase tracking-wider
        ${tone.border || ''}
        ${tone.bg || ''}
        ${tone.text || ''}
      `}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot || 'bg-slate-400'}`} />
      {level}
    </span>
  )
}


function ParcoursBadge({ parcours }) {
  if (!parcours) {
    return (
      <span className="text-xs text-slate-400 dark:text-slate-500">
        —
      </span>
    )
  }

  const tone = PARCOURS_TONES[parcours] || {}

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-md border px-2 py-1 text-[10px]
        font-bold uppercase tracking-wider
        ${tone.border || ''}
        ${tone.bg || ''}
        ${tone.text || ''}
      `}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot || 'bg-slate-400'}`} />
      {parcours}
    </span>
  )
}


function StatusIndicator({ status }) {
  const cfg = ATTESTATION_STATUS[status] || ATTESTATION_STATUS.DRAFT
  const dot = statusDots[status] || statusDots.DRAFT

  return (
    <div className="inline-flex items-center gap-2">
      <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
      <Badge color={cfg.color}>
        {cfg.label}
      </Badge>
    </div>
  )
}



export default function AttestationsPage() {
  const { play } = useSound()
  useSoundUnlock()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [levelFilter, setLevelFilter] = useState('ALL')
  const [parcoursFilter, setParcoursFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const [exporting, setExporting] = useState(false)

  const debouncedSearch = useDebounce(search, 400)

  const availableParcoursFilter =
    levelFilter !== 'ALL'
      ? getParcoursForLevel(levelFilter)
      : PARCOURS.map((p) => p.value)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, statusFilter, levelFilter, parcoursFilter])

  useEffect(() => {
    if (levelFilter !== 'ALL' && parcoursFilter !== 'ALL') {
      const available = getParcoursForLevel(levelFilter)

      if (!available.includes(parcoursFilter)) {
        setParcoursFilter('ALL')
      }
    }
  }, [levelFilter, parcoursFilter])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      'attestations',
      debouncedSearch,
      statusFilter,
      levelFilter,
      parcoursFilter,
      page,
      PAGE_SIZE,
    ],

    queryFn: async () => {
      const params = {
        page,
        limit: PAGE_SIZE,
      }

      if (debouncedSearch) params.search = debouncedSearch
      if (statusFilter !== 'ALL') params.status = statusFilter
      if (levelFilter !== 'ALL') params.level = levelFilter
      if (parcoursFilter !== 'ALL') params.parcours = parcoursFilter

      const res = await attestationApi.list(params)
      return res.data.data
    },

    keepPreviousData: true,
  })

  const attestations = data?.data || []
  const pagination = data?.pagination || {}

  const total = pagination.total || 0

  const totalPages =
    pagination.totalPages ||
    (total > 0 ? Math.ceil(total / PAGE_SIZE) : 1)

  const hasActiveFilters =
    search ||
    statusFilter !== 'ALL' ||
    levelFilter !== 'ALL' ||
    parcoursFilter !== 'ALL'


  const handleDownload = async (att) => {
    play('click')

    const t = toast.loading('Génération du PDF…')

    try {
      const res = await attestationApi.downloadPdf(att.id)

      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')

      link.href = url
      link.setAttribute('download', `${att.attestationNumber}.pdf`)

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)

      toast.success('PDF téléchargé', { id: t })
      play('success')

    } catch (err) {
      toast.error('Erreur lors du téléchargement', { id: t })
      play('error')
    }
  }

 

  const handleExportAll = async () => {
    play('click')
    setExporting(true)

    const t = toast.loading(
      'Génération du PDF en cours… Cela peut prendre quelques secondes.',
      { duration: 120000 }
    )

    try {
      const params = {}

      if (statusFilter && statusFilter !== 'ALL') {
        params.status = statusFilter
      }

      const res = await attestationApi.exportAll(params)

      const blob = new Blob([res.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      const date = new Date().toISOString().slice(0, 10)

      link.href = url
      link.download = `attestations_${date}.pdf`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)

      const count = res.headers?.['x-total-count']
      const groups = res.headers?.['x-groups-count']

      toast.success(
        `PDF généré${count ? ` (${count} attestations, ${groups} niveau${groups > 1 ? 'x' : ''})` : ''}`,
        { id: t, duration: 5000 }
      )

      play('success')

    } catch (err) {
      console.error('Export error:', err)

      let msg = "Erreur lors de l'export"

      if (err.response?.status === 404) {
        msg = 'Aucune attestation à exporter'

      } else if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text()
          const parsed = JSON.parse(text)
          msg = parsed?.message || msg
        } catch {
          // ignore
        }

      } else if (err.response?.data?.message) {
        msg = err.response.data.message

      } else if (err.message) {
        msg = err.message
      }

      toast.error(msg, { id: t })
      play('error')

    } finally {
      setExporting(false)
    }
  }



  const handlePageChange = (p) => {
    if (p < 1 || p > totalPages || p === page) return

    play('click')
    setPage(p)

    if (typeof window !== 'undefined') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  }



  const handleClearFilters = () => {
    play('click')

    setSearch('')
    setStatusFilter('ALL')
    setLevelFilter('ALL')
    setParcoursFilter('ALL')
    setPage(1)
  }



  return (
    <div className="w-full min-w-0 space-y-6 text-[#24374b] dark:text-white">


      <header
        className="relative isolate overflow-hidden border-b-2 border-[#b58b45] bg-[#19324e] px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-9"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(25, 50, 78, 0.97) 0%,
              rgba(25, 50, 78, 0.91) 55%,
              rgba(25, 50, 78, 0.65) 100%
            ),
            url("${ATTESTATIONS_BACKGROUND}")
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-14 h-60 w-60 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-[2px] w-8 bg-[#d8b779]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e3c58c]">
                Administration scolaire
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden h-12 w-12 items-center justify-center rounded-md border border-[#d8b779]/40 bg-white/5 text-[#e3c58c] sm:flex">
                <FileText className="h-6 w-6" />
              </div>

              <div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Gestion des attestations
                </h1>

                <p className="mt-2 text-xs leading-6 text-slate-200 sm:text-sm">
                  Gérez, consultez et suivez le cycle de vie des attestations scolaires.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportAll}
              disabled={exporting || isLoading || attestations.length === 0}
              className="
                inline-flex h-10 flex-1 items-center justify-center gap-2
                rounded-md border border-white/30 bg-white/10 px-4
                text-xs font-bold text-white backdrop-blur-sm
                transition-all hover:border-[#e3c58c] hover:bg-white/15
                disabled:cursor-not-allowed disabled:opacity-40
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b779]
                sm:flex-none
              "
            >
              {exporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#e3c58c]" />
                  Génération…
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4 text-[#e3c58c]" />
                  Exporter tout (PDF)
                </>
              )}
            </button>

            <Link
              to="/admin/attestations/new"
              className="
                inline-flex h-10 flex-1 items-center justify-center gap-2
                rounded-md border border-[#d8b779] bg-[#d8b779] px-4
                text-xs font-bold text-[#19324e]
                transition-colors hover:bg-[#e5ca91]
                sm:flex-none
              "
            >
              <Plus className="h-4 w-4" />
              Nouvelle attestation
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-4 border-t border-white/15 pt-4 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-2">
            <FileText className="h-3.5 w-3.5 text-[#d8b779]" />
            {total || attestations.length} attestation
            {(total || attestations.length) > 1 ? 's' : ''}
          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />
            Suivi sécurisé des documents
          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">
            <FileDown className="h-3.5 w-3.5 text-[#d8b779]" />
            Exportation PDF disponible
          </span>
        </div>
      </header>

      {/* RECHERCHE ET FILTRES */}

      <Card className="!overflow-visible !rounded-md !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">

        <div className="rounded-t-md border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-[#a47a35]" />
                <h2 className="text-sm font-bold text-[#24374b] dark:text-white">
                  Recherche et filtres
                </h2>
              </div>

              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Retrouvez une attestation selon son numéro, son statut ou son niveau.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-md border border-[#e5dfd2] bg-white px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#a47a35]" />
              Filtres
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

            <div className="min-w-0 flex-1">
              <Input
                icon={Search}
                placeholder="Rechercher par numéro, étudiant..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Rechercher une attestation"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">

              <div className="relative min-w-0 flex-1 sm:flex-none">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a47a35]" />

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    play('click')
                    setStatusFilter(e.target.value)
                  }}
                  className="
                    h-12 w-full appearance-none rounded-md border border-[#dedbd2]
                    bg-white pl-10 pr-9 text-xs font-medium text-[#24374b]
                    transition-colors hover:border-[#b58b45]
                    focus:border-[#b58b45] focus:outline-none
                    focus:ring-2 focus:ring-[#b58b45]/15
                    dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200
                    sm:w-auto
                  "
                >
                  <option value="ALL">Tous statuts</option>
                  <option value="DRAFT">Brouillon</option>
                  <option value="VALIDATED">Validée</option>
                  <option value="SIGNED">Signée</option>
                  <option value="DELIVERED">Délivrée</option>
                  <option value="ACTIVE">Active</option>
                  <option value="ARCHIVED">Archivée</option>
                  <option value="REVOKED">Révoquée</option>
                </select>
              </div>

              <div className="relative min-w-0 flex-1 sm:flex-none">
                <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a47a35]" />

                <select
                  value={levelFilter}
                  onChange={(e) => {
                    play('click')
                    setLevelFilter(e.target.value)
                  }}
                  className="
                    h-12 w-full appearance-none rounded-md border border-[#dedbd2]
                    bg-white pl-10 pr-9 text-xs font-medium text-[#24374b]
                    transition-colors hover:border-[#b58b45]
                    focus:border-[#b58b45] focus:outline-none
                    focus:ring-2 focus:ring-[#b58b45]/15
                    dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200
                    sm:w-auto
                  "
                >
                  <option value="ALL">Tous niveaux</option>
                  {LEVELS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative min-w-0 flex-1 sm:flex-none">
                <BookMarked className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a47a35]" />

                <select
                  value={parcoursFilter}
                  onChange={(e) => {
                    play('click')
                    setParcoursFilter(e.target.value)
                  }}
                  className="
                    h-12 w-full appearance-none rounded-md border border-[#dedbd2]
                    bg-white pl-10 pr-9 text-xs font-medium text-[#24374b]
                    transition-colors hover:border-[#b58b45]
                    focus:border-[#b58b45] focus:outline-none
                    focus:ring-2 focus:ring-[#b58b45]/15
                    dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200
                    sm:w-auto
                  "
                >
                  <option value="ALL">Tous parcours</option>

                  {availableParcoursFilter.map((pValue) => {
                    const p = PARCOURS.find((x) => x.value === pValue)

                    return (
                      <option key={pValue} value={pValue}>
                        {pValue} — {p?.label?.split('—')[1]?.trim() || ''}
                      </option>
                    )
                  })}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="
                    inline-flex h-12 shrink-0 items-center justify-center gap-2
                    rounded-md border border-[#dedbd2] bg-[#fbfaf7] px-3
                    text-xs font-semibold text-slate-600
                    transition-colors hover:border-[#b58b45]
                    hover:bg-[#f7f1e5] hover:text-[#a47a35]
                    dark:border-slate-700 dark:bg-slate-900
                    dark:text-slate-300 dark:hover:bg-slate-800
                  "
                  title="Effacer tous les filtres"
                >
                  <X className="h-3.5 w-3.5" />
                  Effacer
                </button>
              )}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#eeeae1] pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="font-bold text-[#24374b] dark:text-white">
                {attestations.length} résultat{attestations.length > 1 ? 's' : ''}
              </span>

              {search && (
                <FilterTag>
                  Recherche : « {search} »
                </FilterTag>
              )}

              {statusFilter !== 'ALL' && (
                <FilterTag>
                  Statut : {statusFilter}
                </FilterTag>
              )}

              {levelFilter !== 'ALL' && (
                <FilterTag>
                  Niveau : {levelFilter}
                </FilterTag>
              )}

              {parcoursFilter !== 'ALL' && (
                <FilterTag>
                  Parcours : {parcoursFilter}
                </FilterTag>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* RÉPERTOIRE DES ATTESTATIONS */}

      <Card className="!overflow-hidden !rounded-md !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-md border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#f0ece2] text-[#a47a35] dark:bg-slate-800 dark:text-[#d8b779]">
              <FileText className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#24374b] dark:text-white">
                Répertoire des attestations
              </h2>

              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Liste des documents enregistrés sur la plateforme
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-md border border-[#dedbd2] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            <FileText className="h-3.5 w-3.5 text-[#a47a35]" />
            {total || attestations.length} attestation
            {(total || attestations.length) > 1 ? 's' : ''}
          </span>
        </div>

        <div className={`transition-opacity duration-200 ${isFetching ? 'opacity-60' : ''}`}>

          {isLoading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3">
              <Spinner size="lg" />
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Chargement des attestations...
              </p>
            </div>
          ) : attestations.length === 0 ? (
            <div className="p-6 sm:p-10">
              <EmptyState
                icon={FileText}
                title={hasActiveFilters ? 'Aucun résultat' : 'Aucune attestation'}
                description={
                  hasActiveFilters
                    ? "Essayez d'autres filtres ou effacez-les."
                    : 'Commencez par créer une attestation.'
                }
                action={
                  !hasActiveFilters && (
                    <Link to="/admin/attestations/new">
                      <Button>
                        <Plus className="h-4 w-4" />
                        Nouvelle attestation
                      </Button>
                    </Link>
                  )
                }
              />
            </div>
          ) : (
            <>
              {/* VERSION MOBILE */}

              <div className="divide-y divide-[#eeeae1] dark:divide-slate-800 lg:hidden">
                {attestations.map((a) => {
                  const studentName =
                    `${a.student?.firstName || ''} ${a.student?.lastName || ''}`.trim()

                  return (
                    <article
                      key={a.id}
                      className="p-4 transition-colors hover:bg-[#fbfaf7] dark:hover:bg-slate-800/40 sm:p-5"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[#a47a35]">
                            Numéro d'attestation
                          </p>

                          <span className="inline-flex max-w-full items-center rounded-md border border-[#dedbd2] bg-[#fbfaf7] px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <span className="truncate">
                              {a.attestationNumber}
                            </span>
                          </span>
                        </div>

                        <div className="shrink-0">
                          <StatusIndicator status={a.status} />
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#b58b45]/30 bg-[#19324e] text-[10px] font-bold uppercase text-[#e5ca91]">
                          {a.student?.firstName?.[0]}
                          {a.student?.lastName?.[0]}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#24374b] dark:text-white">
                            {studentName || '—'}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                            Étudiant
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <LevelBadge level={a.level} />
                        <ParcoursBadge parcours={a.parcours} />
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-[#a47a35]" />
                        <span>
                          {formatDate(a.issueDate || a.createdAt)}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-[1fr_42px] gap-2 border-t border-[#eeeae1] pt-3 dark:border-slate-800">
                        <Link
                          to={`/admin/attestations/${a.id}`}
                          className="
                            inline-flex h-10 items-center justify-center gap-2
                            rounded-md border border-[#dedbd2] bg-white
                            text-xs font-semibold text-[#24374b]
                            transition-colors hover:border-[#b58b45]
                            hover:bg-[#f8f3e8] hover:text-[#a47a35]
                            dark:border-slate-700 dark:bg-slate-900
                            dark:text-slate-300 dark:hover:bg-slate-800
                          "
                        >
                          <Eye className="h-4 w-4" />
                          Consulter
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDownload(a)}
                          className="
                            inline-flex h-10 w-[42px] items-center justify-center
                            rounded-md border border-[#dedbd2] bg-white text-[#a47a35]
                            transition-colors hover:border-[#b58b45]
                            hover:bg-[#f8f3e8]
                            dark:border-slate-700 dark:bg-slate-900
                            dark:text-[#d8b779] dark:hover:bg-slate-800
                          "
                          aria-label="Télécharger le PDF"
                          title="Télécharger"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>

              {/* VERSION DESKTOP : TABLEAU */}

              <div className="hidden w-full overflow-x-auto lg:block">
                <table className="w-full min-w-[1050px] table-auto">
                  <thead>
                    <tr className="border-b border-[#dedbd2] bg-[#f7f5f0] text-left text-[10px] font-bold uppercase tracking-[0.13em] text-[#8b7652] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                      <th className="w-[180px] px-4 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          <Hash className="h-3.5 w-3.5" />
                          N° Attestation
                        </span>
                      </th>

                      <th className="w-[210px] px-4 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5" />
                          Étudiant
                        </span>
                      </th>

                      <th className="w-[100px] px-4 py-4">
                        Niveau
                      </th>

                      <th className="w-[120px] px-4 py-4">
                        Parcours
                      </th>

                      <th className="w-[130px] px-4 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          Date
                        </span>
                      </th>

                      <th className="w-[135px] px-4 py-4">
                        Statut
                      </th>

                      <th className="w-[115px] px-4 py-4 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {attestations.map((a) => {
                      const studentName =
                        `${a.student?.firstName || ''} ${a.student?.lastName || ''}`.trim()

                      return (
                        <tr
                          key={a.id}
                          className="
                            border-b border-[#eeeae1] last:border-0
                            transition-colors hover:bg-[#fbfaf7]
                            dark:border-slate-800 dark:hover:bg-slate-800/40
                          "
                        >
                          <td className="px-4 py-4">
                            <span className="inline-flex max-w-full items-center rounded-md border border-[#dedbd2] bg-[#fbfaf7] px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              <span className="truncate">
                                {a.attestationNumber}
                              </span>
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b58b45]/30 bg-[#19324e] text-[10px] font-bold uppercase text-[#e5ca91]">
                                {a.student?.firstName?.[0]}
                                {a.student?.lastName?.[0]}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#24374b] dark:text-white">
                                  {studentName || '—'}
                                </p>

                                <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                                  Dossier étudiant
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <LevelBadge level={a.level} />
                          </td>

                          <td className="px-4 py-4">
                            <ParcoursBadge parcours={a.parcours} />
                          </td>

                          <td className="px-4 py-4">
                            <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                              <Calendar className="h-3 w-3 text-[#a47a35]" />
                              {formatDate(a.issueDate || a.createdAt)}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <StatusIndicator status={a.status} />
                          </td>

                          <td className="px-4 py-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                to={`/admin/attestations/${a.id}`}
                                className="
                                  inline-flex h-8 w-8 items-center justify-center
                                  rounded-md border border-[#dedbd2] bg-white text-slate-500
                                  transition-colors hover:border-[#b58b45]
                                  hover:bg-[#f8f3e8] hover:text-[#a47a35]
                                  dark:border-slate-700 dark:bg-slate-900
                                  dark:text-slate-400 dark:hover:bg-slate-800
                                "
                                title="Voir"
                                aria-label="Voir"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Link>

                              <button
                                type="button"
                                onClick={() => handleDownload(a)}
                                className="
                                  inline-flex h-8 w-8 items-center justify-center
                                  rounded-md border border-[#dedbd2] bg-white text-slate-500
                                  transition-colors hover:border-[#b58b45]
                                  hover:bg-[#f8f3e8] hover:text-[#a47a35]
                                  dark:border-slate-700 dark:bg-slate-900
                                  dark:text-slate-400 dark:hover:bg-slate-800
                                "
                                title="Télécharger"
                                aria-label="Télécharger"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {attestations.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total || attestations.length}
            pageSize={PAGE_SIZE}
            onPageChange={handlePageChange}
            isFetching={isFetching}
          />
        )}

        {attestations.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dedbd2] bg-[#fbfaf7] px-4 py-3 text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400 sm:px-5">
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#a47a35]" />
              {total || attestations.length} attestation
              {(total || attestations.length) > 1 ? 's' : ''} au total
            </span>

            <span className="inline-flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-[#a47a35]" />
              {PAGE_SIZE} documents maximum par page
            </span>
          </div>
        )}
      </Card>
    </div>
  )
}

function FilterTag({ children }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[#e5dfd2] bg-[#fbfaf7] px-2.5 py-1 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
      {children}
    </span>
  )
}
