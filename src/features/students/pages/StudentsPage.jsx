import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Plus,
  Search,
  GraduationCap,
  Users,
  Download,
  Filter,
  Mail,
  X,
  Pencil,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  BookMarked,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react'

import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Spinner from '@/components/ui/Spinner.jsx'

import StudentFormModal from '@/features/students/pages/StudentFormModal.jsx'
import DeleteConfirmModal from '@/features/students/pages/DeleteConfirmModal.jsx'
import DuplicateStudentModal from '@/features/students/pages/DuplicateStudentModal.jsx'

import { studentApi } from '@/services/student.api'
import { useDebounce } from '@/hooks/useDebounce'
import { useSound, useSoundUnlock } from '@/hooks/useSound'
import { exportToCsv, formatDateFr } from '@/utils/exportCsv'

import {
  LEVELS,
  PARCOURS,
  LEVEL_TONES,
  PARCOURS_TONES,
  getParcoursForLevel,
} from '@/utils/constants'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════

const PAGE_SIZE = 5
const AVATAR_CLASS = 'bg-[#19324e] dark:bg-[#294965]'
const STUDENTS_BACKGROUND = '/images/verification-hero-background.png'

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

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        <span className="font-bold tabular-nums text-[#24374b] dark:text-white">
          {from}–{to}
        </span>
        {' '}sur{' '}
        <span className="font-bold tabular-nums text-[#24374b] dark:text-white">
          {total}
        </span>
        {' '}étudiant{total > 1 ? 's' : ''}
      </p>

      {/* Pagination desktop */}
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

// ═══════════════════════════════════════════════════════════════
// BADGES DE NIVEAU
// ═══════════════════════════════════════════════════════════════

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

// ═══════════════════════════════════════════════════════════════
// BADGES DE PARCOURS
// ═══════════════════════════════════════════════════════════════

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

// ═══════════════════════════════════════════════════════════════
// ACTIONS SUR UNE LIGNE (Desktop) — Dupliquer retiré
// ═══════════════════════════════════════════════════════════════

function RowActions({ student, onEdit, onDelete }) {

  const stop = (e) => {
    if (!e) return
    e.preventDefault()
    e.stopPropagation()
  }

  const btn = `
    inline-flex h-8 w-8 items-center justify-center
    rounded-md border border-[#dedbd2] bg-white text-slate-500
    transition-all duration-200
    hover:border-[#b58b45] hover:bg-[#f8f3e8] hover:text-[#a47a35]
    focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b45]
    dark:border-slate-700 dark:bg-slate-900
    dark:text-slate-400 dark:hover:bg-slate-800
    dark:hover:text-[#d8b779]
  `

  return (
    <div
      className="inline-flex items-center gap-1"
      onClick={stop}
      onMouseDown={stop}
    >

      {/* Modifier */}
      <button
        type="button"
        onClick={(e) => {
          stop(e)
          onEdit(e, student)
        }}
        className={btn}
        title="Modifier"
        aria-label="Modifier"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>

      {/* Supprimer */}
      <button
        type="button"
        onClick={(e) => {
          stop(e)
          onDelete(e, student)
        }}
        className={`
          ${btn}
          hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600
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

export default function StudentsPage() {

  const { play } = useSound()
  useSoundUnlock()

  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('ALL')
  const [parcoursFilter, setParcoursFilter] = useState('ALL')

  const [formOpen, setFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingStudent, setDeletingStudent] = useState(null)

  const [duplicateOpen, setDuplicateOpen] = useState(false)
  const [duplicatingStudent, setDuplicatingStudent] = useState(null)

  const [page, setPage] = useState(1)

  // RECHERCHE AVEC DEBOUNCE
  const debouncedSearch = useDebounce(search, 400)

  const availableParcoursFilter =
    levelFilter !== 'ALL'
      ? getParcoursForLevel(levelFilter)
      : PARCOURS.map((p) => p.value)

  // FILTRES
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, levelFilter, parcoursFilter])

  useEffect(() => {
    if (levelFilter !== 'ALL' && parcoursFilter !== 'ALL') {
      const available = getParcoursForLevel(levelFilter)

      if (!available.includes(parcoursFilter)) {
        setParcoursFilter('ALL')
      }
    }
  }, [levelFilter, parcoursFilter])

  // REACT QUERY
  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      'students',
      debouncedSearch,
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

      if (debouncedSearch) {
        params.search = debouncedSearch
      }

      if (levelFilter !== 'ALL') {
        params.level = levelFilter
      }

      if (parcoursFilter !== 'ALL') {
        params.parcours = parcoursFilter
      }

      const res = await studentApi.list(params)
      return res.data.data
    },

    keepPreviousData: true,
  })

  const students = data?.data || []
  const pagination = data?.pagination || {}

  const total = pagination.total || 0

  const totalPages =
    pagination.totalPages ||
    (total > 0 ? Math.ceil(total / PAGE_SIZE) : 1)

  const hasActiveFilters =
    search || levelFilter !== 'ALL' || parcoursFilter !== 'ALL'

  // HANDLERS
  const stop = (e) => {
    if (!e) return
    e.preventDefault()
    e.stopPropagation()
  }

  const handleCreate = (e) => {
    stop(e)
    play('click')
    setEditingStudent(null)
    setFormOpen(true)
  }

  const handleEdit = (e, student) => {
    stop(e)
    play('click')
    setEditingStudent(student)
    setFormOpen(true)
  }

  const handleDelete = (e, student) => {
    stop(e)
    play('click')
    setDeletingStudent(student)
    setDeleteOpen(true)
  }

  const handleDuplicate = (e, student) => {
    stop(e)
    play('click')
    setDuplicatingStudent(student)
    setDuplicateOpen(true)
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

  const handleClearFilters = (e) => {
    stop(e)
    play('click')

    setSearch('')
    setLevelFilter('ALL')
    setParcoursFilter('ALL')
    setPage(1)
  }

  // EXPORT CSV
  const handleExport = (e) => {
    stop(e)
    play('click')

    try {
      if (students.length === 0) {
        toast.error('Aucun étudiant à exporter')
        play('error')
        return
      }

      const columns = [
        { key: 'matricule', label: 'Matricule' },
        { key: 'firstName', label: 'Prénom' },
        { key: 'lastName', label: 'Nom' },
        { key: 'gender', label: 'Genre' },

        {
          key: 'dateOfBirth',
          label: 'Date de naissance',
          get: (s) => formatDateFr(s.dateOfBirth),
        },

        { key: 'placeOfBirth', label: 'Lieu de naissance' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Téléphone' },
        { key: 'level', label: 'Niveau' },
        { key: 'parcours', label: 'Parcours' },
        { key: 'address', label: 'Adresse' },
        { key: 'nationality', label: 'Nationalité' },

        {
          key: 'createdAt',
          label: 'Date de création',
          get: (s) => formatDateFr(s.createdAt),
        },
      ]

      const filename = debouncedSearch
        ? `etudiants_recherche_${debouncedSearch.replace(/\s+/g, '_')}`
        : 'etudiants'

      exportToCsv(students, columns, filename)

      toast.success(
        `${students.length} étudiant${students.length > 1 ? 's' : ''} exporté${students.length > 1 ? 's' : ''}`
      )

      play('success')

    } catch (err) {
      console.error('Export error:', err)
      toast.error(err.message || "Erreur lors de l'export")
      play('error')
    }
  }

  // RENDU
  return (
    <div className="w-full min-w-0 space-y-6 text-[#24374b] dark:text-white">

      {/* HEADER INSTITUTIONNEL */}
      <header
        className="relative isolate overflow-hidden border-b-2 border-[#b58b45] bg-[#19324e] px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-9"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(25, 50, 78, 0.97) 0%,
              rgba(25, 50, 78, 0.90) 55%,
              rgba(25, 50, 78, 0.66) 100%
            ),
            url("${STUDENTS_BACKGROUND}")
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
                <GraduationCap className="h-7 w-7" />
              </div>

              <div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Gestion des étudiants
                </h1>

                <p className="mt-2 text-xs leading-6 text-slate-200 sm:text-sm">
                  Gérez et consultez les dossiers des étudiants de votre établissement.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              onClick={handleExport}
              disabled={students.length === 0 || isLoading}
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
              <Download className="h-4 w-4 text-[#e3c58c]" />
              Exporter CSV
            </button>

            <Button
              className="!h-10 !flex-1 !rounded-md !border-[#d8b779] !bg-[#d8b779] !px-4 !text-xs !font-bold !text-[#19324e] hover:!bg-[#e5ca91] sm:!flex-none"
              onClick={handleCreate}
            >
              <Plus className="h-4 w-4" />
              Nouvel étudiant
            </Button>

          </div>
        </div>

        {/* Bas du header */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-4 border-t border-white/15 pt-4 text-[10px] text-slate-300">

          <span className="inline-flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-[#d8b779]" />
            {pagination.total || students.length} dossier
            {(pagination.total || students.length) > 1 ? 's' : ''}
            {' '}étudiant{(pagination.total || students.length) > 1 ? 's' : ''}
          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#d8b779]" />
            Exportation CSV disponible
          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />
            Gestion sécurisée des dossiers
          </span>

        </div>
      </header>

      {/* LISTE DES ÉTUDIANTS — filtres intégrés en haut de la Card */}
      <Card className="!overflow-hidden !rounded-md !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">

        {/* Filtres — fusionnés au-dessus du tableau */}
        <div className="border-b border-[#dedbd2] dark:border-slate-800">

          {/* Sous-header "Recherche et filtres" */}
          <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:px-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-[#a47a35]" />
                  <h2 className="text-sm font-bold text-[#24374b] dark:text-white">
                    Recherche et filtres
                  </h2>
                </div>

                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Retrouvez rapidement un dossier étudiant.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 rounded-md border border-[#e5dfd2] bg-white px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                <Filter className="h-3.5 w-3.5 text-[#a47a35]" />
                Filtres
              </span>

            </div>
          </div>

          {/* Toolbar */}
          <div className="bg-white p-4 dark:bg-slate-900 sm:p-5">

            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

              <div className="min-w-0 flex-1">
                <Input
                  icon={Search}
                  placeholder="Rechercher par nom, prénom, matricule..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Rechercher un étudiant"
                />
              </div>

              {/* Filtres */}
              <div className="flex flex-wrap items-center gap-2">

                {/* Filtre Niveau */}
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

                {/* Filtre Parcours */}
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
                          {p?.label || pValue}
                        </option>
                      )
                    })}
                  </select>
                </div>

                {/* Effacer filtres */}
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

            {/* Résultats et filtres actifs */}
            {hasActiveFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#eeeae1] pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">

                <span className="font-semibold text-[#24374b] dark:text-white">
                  {students.length} résultat{students.length > 1 ? 's' : ''}
                </span>

                {search && (
                  <FilterTag>
                    Recherche : « {search} »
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
        </div>

        {/* Header de la liste */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:px-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#f0ece2] text-[#a47a35] dark:bg-slate-800 dark:text-[#d8b779]">
              <GraduationCap className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#24374b] dark:text-white">
                Répertoire des étudiants
              </h2>

              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Liste des dossiers enregistrés
              </p>
            </div>

          </div>

          <span className="inline-flex items-center gap-2 rounded-md border border-[#dedbd2] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            <Users className="h-3.5 w-3.5 text-[#a47a35]" />
            {total || students.length} étudiant{(total || students.length) > 1 ? 's' : ''}
          </span>

        </div>

        {/* Contenu */}
        <div className={isFetching ? 'opacity-60 transition-opacity' : ''}>

          {isLoading ? (

            <div className="flex min-h-[250px] flex-col items-center justify-center gap-3">
              <Spinner size="lg" />
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Chargement des étudiants...
              </p>
            </div>

          ) : students.length === 0 ? (

            <div className="p-6 sm:p-10">
              <EmptyState
                icon={GraduationCap}
                title={
                  hasActiveFilters
                    ? 'Aucun résultat'
                    : 'Aucun étudiant enregistré'
                }
                description={
                  hasActiveFilters
                    ? "Essayez d'autres filtres ou effacez-les."
                    : 'Commencez par ajouter un nouvel étudiant à la plateforme.'
                }
                action={
                  !hasActiveFilters && (
                    <Button onClick={handleCreate}>
                      <Plus className="h-4 w-4" />
                      Ajouter un étudiant
                    </Button>
                  )
                }
              />
            </div>

          ) : (

            <>

              {/* VERSION MOBILE */}
              <div className="divide-y divide-[#eeeae1] dark:divide-slate-800 lg:hidden">

                {students.map((s) => (

                  <article
                    key={s.id}
                    className="p-4 transition-colors hover:bg-[#fbfaf7] dark:hover:bg-slate-800/40 sm:p-5"
                  >

                    {/* Identité */}
                    <div className="flex items-start gap-3">

                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#b58b45]/30 ${AVATAR_CLASS} text-xs font-bold uppercase text-[#e5ca91]`}>
                        {s.firstName?.[0]}
                        {s.lastName?.[0]}
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-bold text-[#24374b] dark:text-white">
                          {s.firstName} {s.lastName}
                        </p>

                        <div className="mt-1.5">
                          <span className="inline-flex max-w-full items-center rounded-md border border-[#dedbd2] bg-[#fbfaf7] px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {s.matricule}
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Informations académiques */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <LevelBadge level={s.level} />
                      <ParcoursBadge parcours={s.parcours} />
                    </div>

                    {/* Email */}
                    {s.email && (
                      <a
                        href={`mailto:${s.email}`}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-4 inline-flex max-w-full items-center gap-2 text-xs text-slate-500 transition-colors hover:text-[#a47a35] dark:text-slate-400 dark:hover:text-[#d8b779]"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {s.email}
                        </span>
                      </a>
                    )}

                    {/* Actions Mobile */}
                    <div className="mt-4 grid grid-cols-[1fr_1fr_42px] gap-2 border-t border-[#eeeae1] pt-3 dark:border-slate-800">

                      <button
                        type="button"
                        onClick={(e) => handleEdit(e, s)}
                        className="
                          inline-flex h-9 items-center justify-center gap-2
                          rounded-md border border-[#dedbd2] bg-white px-2
                          text-[11px] font-semibold text-[#24374b]
                          transition-colors hover:border-[#b58b45]
                          hover:bg-[#f8f3e8] hover:text-[#a47a35]
                          dark:border-slate-700 dark:bg-slate-900
                          dark:text-slate-300 dark:hover:bg-slate-800
                        "
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Modifier
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDuplicate(e, s)}
                        className="
                          inline-flex h-9 items-center justify-center gap-2
                          rounded-md border border-[#dedbd2] bg-white px-2
                          text-[11px] font-semibold text-[#24374b]
                          transition-colors hover:border-[#b58b45]
                          hover:bg-[#f8f3e8] hover:text-[#a47a35]
                          dark:border-slate-700 dark:bg-slate-900
                          dark:text-slate-300 dark:hover:bg-slate-800
                        "
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Dupliquer
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, s)}
                        className="
                          inline-flex h-9 w-[42px] items-center justify-center
                          rounded-md border border-rose-200 bg-rose-50 text-rose-600
                          transition-colors hover:bg-rose-100
                          dark:border-rose-900/70 dark:bg-rose-950/30
                          dark:text-rose-400 dark:hover:bg-rose-950/60
                        "
                        aria-label="Supprimer"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                    </div>
                  </article>
                ))}

              </div>

              {/* VERSION DESKTOP : TABLEAU */}
              <div className="hidden w-full overflow-x-auto lg:block">

                <table className="w-full min-w-[900px] table-auto">

                  <thead>
                    <tr className="border-b border-[#dedbd2] bg-[#f7f5f0] text-left text-[10px] font-bold uppercase tracking-[0.14em] text-[#8b7652] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">

                      <th className="w-[145px] px-4 py-4">
                        Matricule
                      </th>

                      <th className="w-[240px] px-4 py-4">
                        Étudiant
                      </th>

                      <th className="w-[100px] px-4 py-4">
                        Niveau
                      </th>

                      <th className="w-[125px] px-4 py-4">
                        Parcours
                      </th>

                      <th className="px-4 py-4">
                        Adresse e-mail
                      </th>

                      <th className="w-[125px] px-4 py-4 text-right">
                        Actions
                      </th>

                    </tr>
                  </thead>

                  <tbody>

                    {students.map((s) => (

                      <tr
                        key={s.id}
                        className="
                          border-b border-[#eeeae1] last:border-0
                          transition-colors hover:bg-[#fbfaf7]
                          dark:border-slate-800 dark:hover:bg-slate-800/40
                        "
                      >

                        {/* Matricule */}
                        <td className="px-4 py-4">
                          <span className="inline-flex max-w-full items-center rounded-md border border-[#dedbd2] bg-[#fbfaf7] px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {s.matricule}
                          </span>
                        </td>

                        {/* Étudiant */}
                        <td className="px-4 py-4">

                          <div className="flex min-w-0 items-center gap-3">

                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b58b45]/30 ${AVATAR_CLASS} text-[10px] font-bold uppercase text-[#e5ca91]`}>
                              {s.firstName?.[0]}
                              {s.lastName?.[0]}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#24374b] dark:text-white">
                                {s.firstName} {s.lastName}
                              </p>

                              <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                                Dossier étudiant
                              </p>
                            </div>

                          </div>
                        </td>

                        {/* Niveau */}
                        <td className="px-4 py-4">
                          <LevelBadge level={s.level} />
                        </td>

                        {/* Parcours */}
                        <td className="px-4 py-4">
                          <ParcoursBadge parcours={s.parcours} />
                        </td>

                        {/* Email */}
                        <td className="px-4 py-4">

                          {s.email ? (

                            <a
                              href={`mailto:${s.email}`}
                              onClick={(e) => e.stopPropagation()}
                              className="flex min-w-0 items-center gap-2 text-xs text-slate-500 transition-colors hover:text-[#a47a35] dark:text-slate-400 dark:hover:text-[#d8b779]"
                            >
                              <Mail className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {s.email}
                              </span>
                            </a>

                          ) : (

                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              —
                            </span>

                          )}

                        </td>

                        {/* Actions (Desktop) — Dupliquer retiré */}
                        <td className="px-4 py-4 text-right">
                          <div className="flex justify-end">
                            <RowActions
                              student={s}
                              onEdit={handleEdit}
                              onDelete={handleDelete}
                            />
                          </div>
                        </td>

                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>

            </>
          )}

        </div>

        {/* Pagination */}
        {students.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total || students.length}
            pageSize={PAGE_SIZE}
            onPageChange={handlePageChange}
            isFetching={isFetching}
          />
        )}

        {/* Footer de la liste — ALIGNÉ avec l'en-tête "Répertoire" */}
        {students.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400 sm:px-5">

            {/* pl-8 (32px) = 40px icône + 12px gap de l'en-tête − 12px icône + 8px gap actuels */}
            <span className="inline-flex items-center gap-2 pl-8">
              <Filter className="h-3 w-3 text-[#a47a35]" />
              Trier par matricule
            </span>

            <span className="inline-flex items-center gap-2">
              <Users className="h-3 w-3 text-[#a47a35]" />
              {PAGE_SIZE} étudiants maximum par page
            </span>

          </div>
        )}

      </Card>

      {/* MODALES */}
      <StudentFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingStudent(null)
        }}
        student={editingStudent}
      />

      <DeleteConfirmModal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeletingStudent(null)
        }}
        student={deletingStudent}
      />

      <DuplicateStudentModal
        open={duplicateOpen}
        onClose={() => {
          setDuplicateOpen(false)
          setDuplicatingStudent(null)
        }}
        student={duplicatingStudent}
      />

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANTS SECONDAIRES
// ═══════════════════════════════════════════════════════════════

function FilterTag({ children }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[#e5dfd2] bg-[#fbfaf7] px-2.5 py-1 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
      {children}
    </span>
  )
}