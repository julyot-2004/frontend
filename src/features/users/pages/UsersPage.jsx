import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Plus, Search, Users as UsersIcon, MoreVertical, Download, Filter,
  Sparkles, ArrowUpRight, Mail, X, Pencil, Trash2,
  Shield, UserCog,
} from 'lucide-react'
import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import Badge from '@/components/ui/Badge.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import UserFormModal from '@/features/users/pages/UserFormModal.jsx'
import DeleteUserConfirmModal from '@/features/users/pages/DeleteUserConfirmModal.jsx'
import { userApi, ROLES } from '@/services/user.api'
import { formatDate } from '@/utils/formatDate'

// ── Gradients ho an'ny avatar ──
const avatarGradients = [
  'from-blue-500 to-indigo-600',
  'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-blue-600',
]
const getAvatarGradient = (id) =>
  avatarGradients[Math.abs(String(id).charCodeAt(0)) % avatarGradients.length]

// ── Info role — ✅ ADMIN + VERIFIER ihany ──
const roleConfig = {
  ADMIN:    { label: 'Administrateur',        color: 'blue',   icon: Shield },
  VERIFIER: { label: 'Agent de vérification', color: 'indigo', icon: UserCog },
}

// ── Info statut ──
const statusConfig = {
  ACTIVE:    { label: 'Actif',    color: 'green' },
  INACTIVE:  { label: 'Inactif',  color: 'gray' },
  SUSPENDED: { label: 'Suspendu', color: 'red' },
}

export default function UsersPage() {
  const [search, setSearch]         = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [formOpen, setFormOpen]     = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingUser, setDeletingUser] = useState(null)
  const [openMenu, setOpenMenu]     = useState(null)

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await userApi.list({ limit: 200 })
      // ⚠️ res.data      = { statusCode, data, message, success }
      //    res.data.data = { data: [...users], pagination: {...} }
      //    res.data.data.data = [...users]  ✅
      return res.data?.data?.data ?? []
    },
  })

  const filtered = users.filter((u) => {
    const haystack = `${u.firstName ?? ''} ${u.lastName ?? ''} ${u.email ?? ''}`.toLowerCase()
    const matchesSearch = haystack.includes(search.toLowerCase())
    const matchesRole   = roleFilter === 'ALL' || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  const handleCreate = () => {
    setEditingUser(null)
    setFormOpen(true)
  }
  const handleEdit = (user) => {
    setEditingUser(user)
    setFormOpen(true)
    setOpenMenu(null)
  }
  const handleDelete = (user) => {
    setDeletingUser(user)
    setDeleteOpen(true)
    setOpenMenu(null)
  }

  return (
    <div className="relative space-y-8 animate-fade-in">
      {/* ─────── AMBIENT BACKGROUND ─────── */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] text-gray-900 dark:text-white"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage:
              'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 90%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 90%)',
          }}
        />
        <div className="absolute -top-24 left-1/3 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.14),transparent)] dark:bg-[radial-gradient(closest-side,rgba(139,92,246,0.09),transparent)] blur-3xl" />
      </div>

      {/* ─────── HEADER ─────── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gray-200/70 dark:border-dark-800/70 bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-gray-500 dark:text-dark-400 mb-3">
            <UsersIcon className="h-3 w-3 text-purple-500" />
            {users.length} compte{users.length > 1 ? 's' : ''}
          </div>
          <h1 className="text-[26px] sm:text-[32px] leading-tight font-semibold tracking-[-0.02em] text-gray-900 dark:text-white">
            Utilisateurs
          </h1>
          <p className="text-[13.5px] text-gray-500 dark:text-gray-400 mt-1.5">
            Gestion des comptes, rôles et permissions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border border-gray-200/80 dark:border-dark-800/80 bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm px-3.5 py-2 text-[13px] font-medium text-gray-700 dark:text-gray-300 hover:border-primary-400/50 hover:-translate-y-0.5 transition-all duration-200">
            <Download className="h-3.5 w-3.5" />
            Exporter
          </button>
          <Button className="group" onClick={handleCreate}>
            <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
            Nouvel utilisateur
          </Button>
        </div>
      </div>

      {/* ─────── MAIN CARD ─────── */}
      <Card className="relative !rounded-[24px] border border-gray-200/80 dark:border-dark-800/80 bg-white/70 dark:bg-dark-900/60 backdrop-blur-2xl overflow-hidden !p-0">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 dark:via-white/10 to-transparent" />
        <div className="pointer-events-none absolute -top-32 -right-32 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

        {/* Toolbar */}
        <div className="relative p-5 sm:p-6 border-b border-gray-100 dark:border-dark-800/60">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <Input
                icon={Search}
                placeholder="Rechercher par nom, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-gray-200/80 dark:border-dark-800/80 bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm px-3 py-2.5 text-[13px] font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="ALL">Tous les rôles</option>
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>

              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200/80 dark:border-dark-800/80 bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm px-3 py-2.5 text-[12px] font-medium text-gray-500 dark:text-gray-400 hover:text-rose-500 hover:border-rose-300/60 transition-all duration-200"
                >
                  <X className="h-3 w-3" />
                  Effacer
                </button>
              )}
            </div>
          </div>

          {search && (
            <div className="mt-3 flex items-center gap-2 text-[12px] text-gray-500 dark:text-dark-400">
              <Sparkles className="h-3 w-3 text-purple-500" />
              <span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {filtered.length}
                </span>{' '}
                résultat{filtered.length > 1 ? 's' : ''} pour « {search} »
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="relative p-5 sm:p-6">
          {isLoading ? (
            <div className="py-16">
              <Spinner size="lg" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={UsersIcon}
              title={search ? 'Aucun résultat' : 'Aucun utilisateur'}
              description={
                search
                  ? 'Essayez un autre terme de recherche.'
                  : 'Commencez par ajouter un utilisateur.'
              }
              action={
                !search && (
                  <Button onClick={handleCreate}>
                    <Plus className="h-4 w-4" />
                    Ajouter un utilisateur
                  </Button>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto -mx-5 sm:-mx-6">
              <table className="w-full min-w-[820px]">
                <thead>
                  <tr className="text-left text-[10.5px] font-semibold tracking-widest uppercase text-gray-400 dark:text-dark-500">
                    <th className="pb-4 pl-5 sm:pl-6 pr-4 font-semibold">Utilisateur</th>
                    <th className="pb-4 pr-4 font-semibold">Email</th>
                    <th className="pb-4 pr-4 font-semibold">Rôle</th>
                    <th className="pb-4 pr-4 font-semibold">Statut</th>
                    <th className="pb-4 pr-4 font-semibold">Dernière connexion</th>
                    <th className="pb-4 pr-5 sm:pr-6 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => {
                    const gradient = getAvatarGradient(u.id)
                    const rc = roleConfig[u.role] || roleConfig.ADMIN
                    const sc = statusConfig[u.status] || statusConfig.INACTIVE
                    const RoleIcon = rc.icon
                    return (
                      <tr
                        key={u.id}
                        className="group border-t border-gray-100/80 dark:border-dark-800/60 hover:bg-gray-50/60 dark:hover:bg-dark-800/40 transition-colors duration-200"
                      >
                        <td className="py-3.5 pl-5 sm:pl-6 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="relative shrink-0">
                              <div
                                className={`absolute inset-0 rounded-full bg-gradient-to-br ${gradient} blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-300`}
                              />
                              <div
                                className={`relative w-9 h-9 rounded-full bg-gradient-to-br ${gradient} text-white flex items-center justify-center text-[11px] font-bold ring-2 ring-white dark:ring-dark-900`}
                              >
                                {u.firstName?.[0]}
                                {u.lastName?.[0]}
                              </div>
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-semibold text-gray-900 dark:text-white truncate">
                                {u.firstName} {u.lastName}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 pr-4">
                          <a
                            href={`mailto:${u.email}`}
                            className="inline-flex items-center gap-1.5 text-[12.5px] text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            {u.email}
                          </a>
                        </td>

                        <td className="py-3.5 pr-4">
                          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-gray-700 dark:text-gray-300">
                            <RoleIcon className="h-3.5 w-3.5 text-gray-400 dark:text-dark-500" />
                            {rc.label}
                          </span>
                        </td>

                        <td className="py-3.5 pr-4">
                          <Badge color={sc.color}>{sc.label}</Badge>
                        </td>

                        <td className="py-3.5 pr-4">
                          <span className="text-[12.5px] text-gray-500 dark:text-gray-400">
                            {u.lastLoginAt
                              ? formatDate(u.lastLoginAt, "dd MMM yyyy 'à' HH:mm")
                              : 'Jamais'}
                          </span>
                        </td>

                        <td className="py-3.5 pr-5 sm:pr-6 text-right relative">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleEdit(u)}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium text-gray-500 dark:text-gray-400 opacity-0 group-hover:opacity-100 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all duration-200"
                              aria-label="Modifier"
                            >
                              Modifier
                              <ArrowUpRight className="h-3 w-3" strokeWidth={2.6} />
                            </button>
                            <button
                              onClick={() =>
                                setOpenMenu(openMenu === u.id ? null : u.id)
                              }
                              className="p-2 rounded-lg text-gray-400 dark:text-dark-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors duration-200"
                              aria-label="Plus d'actions"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </div>

                          {openMenu === u.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setOpenMenu(null)}
                              />
                              <div className="absolute right-5 sm:right-6 top-full mt-1 w-44 bg-white dark:bg-dark-900 rounded-xl shadow-lg border border-gray-100 dark:border-dark-800 py-1 z-20 animate-fade-in text-left">
                                <button
                                  onClick={() => handleEdit(u)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-800"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Modifier
                                </button>
                                <button
                                  onClick={() => handleDelete(u)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Supprimer
                                </button>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="relative px-5 sm:px-6 py-4 border-t border-gray-100 dark:border-dark-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-[11.5px] text-gray-400 dark:text-dark-500">
              Affichage de{' '}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {filtered.length}
              </span>{' '}
              sur{' '}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {users.length}
              </span>{' '}
              utilisateur{users.length > 1 ? 's' : ''}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 dark:text-dark-500">
              <Filter className="h-3 w-3" />
              <span>Trier par rôle</span>
            </div>
          </div>
        )}
      </Card>

      {/* Modals */}
      <UserFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingUser(null)
        }}
        user={editingUser}
      />
      <DeleteUserConfirmModal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeletingUser(null)
        }}
        user={deletingUser}
      />
    </div>
  )
}