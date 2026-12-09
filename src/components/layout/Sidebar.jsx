
import { NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'

import {
  LayoutDashboard,
  GraduationCap,
  FileText,
  ScrollText,
  Bell,
  ShieldAlert,
  LogOut,
  X,
  Award,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react'

import { cn } from '@/utils/cn'
import { useAuth } from '@/hooks/useAuth'
import { useNotifications } from '@/context/NotificationContext.jsx'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION DE LA NAVIGATION
// ═══════════════════════════════════════════════════════════════

const navItems = [
  {
    to: '/admin',
    label: 'Tableau de bord',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/admin/students',
    label: 'Étudiants',
    icon: GraduationCap,
  },
  {
    to: '/admin/attestations',
    label: 'Attestations',
    icon: FileText,
  },
  {
    to: '/admin/audit',
    label: "Journal d'audit",
    icon: ScrollText,
    badgeKey: 'audit',
  },
  {
    to: '/admin/security',
    label: 'Sécurité',
    icon: ShieldAlert,
    badgeKey: 'security',
  },
  {
    to: '/admin/notifications',
    label: 'Notifications',
    icon: Bell,
    badgeKey: 'notifications',
  },
  {
    to: '/admin/settings',
    label: 'Paramètres',
    icon: Settings,
  },
]

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : BADGE COMPTEUR
// ═══════════════════════════════════════════════════════════════

function CountBadge({ count, label }) {
  if (!count || count <= 0) return null

  const displayCount = count > 99 ? '99+' : count

  return (
    <span
      className="
        absolute -right-2.5 -top-2.5 z-20
        flex h-5 min-w-5
        items-center justify-center
        rounded-full
        border-2 border-[#fbfaf7]
        bg-red-600 px-1
        text-[9px] font-extrabold
        leading-none text-white
        shadow-sm
        dark:border-slate-950
      "
      aria-label={`${count} ${label}`}
      title={`${count} ${label}`}
    >
      {displayCount}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// MODALE DE CONFIRMATION DE DÉCONNEXION
// ═══════════════════════════════════════════════════════════════

function LogoutConfirmModal({ open, onClose, onConfirm }) {
  if (!open) return null

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-slate-950/60
        px-4 py-6
        backdrop-blur-[2px]
      "
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-modal-title"
        aria-describedby="logout-modal-description"
        className="
          relative w-full max-w-sm
          overflow-hidden rounded-xl
          border border-[#dedbd2]
          bg-[#fbfaf7]
          shadow-2xl
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        {/* Accent supérieur */}
        <div className="h-1 w-full bg-rose-500" />

        {/* Bouton fermer */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="
            absolute right-3 top-4
            flex h-8 w-8 items-center justify-center
            rounded-md
            text-slate-400
            transition-colors
            hover:bg-slate-100 hover:text-slate-700
            dark:hover:bg-slate-800 dark:hover:text-white
          "
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pb-6 pt-7">

          {/* Icône */}
          <div className="
            mx-auto mb-4 flex h-14 w-14
            items-center justify-center
            rounded-full
            border border-rose-200
            bg-rose-50
            text-rose-600
            dark:border-rose-900/50
            dark:bg-rose-950/40
            dark:text-rose-400
          ">
            <AlertTriangle className="h-6 w-6" strokeWidth={2} />
          </div>

          {/* Titre et description */}
          <div className="text-center">
            <h3
              id="logout-modal-title"
              className="
                text-base font-bold
                text-[#19324e]
                dark:text-white
              "
            >
              Confirmer la déconnexion
            </h3>

            <p
              id="logout-modal-description"
              className="
                mx-auto mt-2 max-w-xs
                text-[12px] leading-relaxed
                text-slate-500
                dark:text-slate-400
              "
            >
              Voulez-vous vraiment vous déconnecter de votre espace administrateur ?
            </p>
          </div>

          {/* Informations */}
          <div className="
            mt-5 flex items-center gap-2.5
            rounded-lg
            border border-[#e5dfd2]
            bg-white px-3 py-2.5
            dark:border-slate-700
            dark:bg-slate-950
          ">
            <ShieldCheck className="
              h-4 w-4 shrink-0
              text-[#a47a35]
              dark:text-[#d8b779]
            " />

            <p className="
              text-[10px] leading-relaxed
              text-slate-500
              dark:text-slate-400
            ">
              Votre session administrateur prendra fin après confirmation.
            </p>
          </div>

          {/* Boutons */}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">

            <button
              type="button"
              onClick={onClose}
              className="
                flex h-10 flex-1
                items-center justify-center
                rounded-md
                border border-[#dedbd2]
                bg-white px-4
                text-xs font-semibold
                text-slate-600
                transition-all duration-200
                hover:border-slate-400
                hover:bg-slate-50
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#b58b45]
                dark:border-slate-700
                dark:bg-slate-800
                dark:text-slate-300
                dark:hover:bg-slate-700
              "
            >
              Annuler
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="
                flex h-10 flex-1
                items-center justify-center gap-2
                rounded-md
                border border-rose-600
                bg-rose-600 px-4
                text-xs font-bold text-white
                transition-all duration-200
                hover:border-rose-700
                hover:bg-rose-700
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-rose-500
                focus-visible:ring-offset-2
                dark:focus-visible:ring-offset-slate-900
              "
            >
              <LogOut className="h-4 w-4" />
              Confirmer
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}


export default function Sidebar({
  open,
  onClose,
  collapsed = false,
  onToggleCollapse,


  securityCount = 0,
  auditCount = 0,
}) {
  const { user, logout } = useAuth()
  const { unreadCount = 0 } = useNotifications()

  const [logoutModalOpen, setLogoutModalOpen] = useState(false)


  const badgeCounts = {
    notifications: Number(unreadCount) || 0,
    security: Number(securityCount) || 0,
    audit: Number(auditCount) || 0,
  }


  const openLogoutModal = () => {
    setLogoutModalOpen(true)
  }

  const closeLogoutModal = () => {
    setLogoutModalOpen(false)
  }

  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false)
    logout()
  }

 
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && open) {
        onClose?.()
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [open, onClose])


  const userInitials = [
    user?.firstName?.[0],
    user?.lastName?.[0],
  ]
    .filter(Boolean)
    .join('')

 

  return (
    <>
      {/* OVERLAY MOBILE */}
      {open && (
        <div
          className="
            fixed inset-0 z-40
            bg-black/60
            lg:hidden
          "
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        aria-label="Navigation principale"
        className={cn(
          'fixed left-0 top-0 z-50',
          'flex h-full flex-col',

          'w-64',
          collapsed ? 'lg:w-20' : 'lg:w-64',

          'border-r border-[#dedbd2]',
          'bg-[#fbfaf7] text-[#24374b]',
          'dark:border-slate-800',
          'dark:bg-slate-950 dark:text-slate-200',

          'transition-[width,transform]',
          'duration-300 ease-out',

          open
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        )}
      >

        {/* EN-TÊTE / LOGO / BOUTONS */}
        <div
          className={cn(
            'relative flex shrink-0 items-center',
            'border-b border-[#dedbd2]',
            'dark:border-slate-800',
            'transition-all duration-300',

            collapsed
              ? 'justify-between gap-2 p-3 lg:flex-col lg:justify-center lg:gap-3'
              : 'justify-between gap-2 p-4'
          )}
        >

          {/* Logo et nom */}
          <div
            className={cn(
              'flex min-w-0 items-center gap-3',
              collapsed && 'lg:justify-center'
            )}
          >
            <div className="
              relative flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-md
              border border-[#b58b45]/50
              bg-[#19324e] text-[#e5ca91]
              dark:bg-[#294965]
            ">
              <Award className="h-5 w-5" strokeWidth={2.2} />

              <span className="
                absolute bottom-0 left-0 right-0
                h-[2px] bg-[#d8b779]
              " />
            </div>

            <div
              className={cn(
                'min-w-0 leading-tight',
                collapsed && 'lg:hidden'
              )}
            >
              <p className="
                truncate font-serif text-sm
                font-bold tracking-wide
                text-[#19324e]
                dark:text-white
              ">
                Attestations
              </p>

              <p className="
                mt-1 text-[9px] font-bold
                uppercase tracking-[0.18em]
                text-[#a47a35]
                dark:text-[#d8b779]
              ">
                Plateforme
              </p>
            </div>
          </div>

          {/* Boutons */}
          <div
            className={cn(
              'flex shrink-0 items-center gap-1',
              collapsed && 'lg:flex-col lg:gap-2'
            )}
          >
            {/* Toggle collapse desktop */}
            <button
              onClick={onToggleCollapse}
              type="button"
              aria-label={
                collapsed ? 'Déplier le menu' : 'Replier le menu'
              }
              title={
                collapsed ? 'Déplier le menu' : 'Replier le menu'
              }
              className="
                hidden h-8 w-8
                items-center justify-center
                rounded-md
                border border-transparent
                text-slate-500
                transition-all duration-200
                hover:border-[#b58b45]/30
                hover:bg-[#f0ece2]
                hover:text-[#a47a35]
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#b58b45]
                dark:text-slate-400
                dark:hover:bg-slate-800
                dark:hover:text-[#d8b779]
                lg:flex
              "
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={2.2} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={2.2} />
              )}
            </button>

            {/* Fermer mobile */}
            <button
              onClick={onClose}
              type="button"
              aria-label="Fermer le menu"
              title="Fermer le menu"
              className="
                flex h-8 w-8 items-center
                justify-center
                rounded-md
                border border-transparent
                text-slate-500
                transition-all duration-200
                hover:border-[#b58b45]/30
                hover:bg-[#f0ece2]
                hover:text-[#a47a35]
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#b58b45]
                dark:text-slate-400
                dark:hover:bg-slate-800
                dark:hover:text-[#d8b779]
                lg:hidden
              "
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* INDICATEUR ADMINISTRATION */}
        {!collapsed && (
          <div className="
            mx-3 mt-4 flex items-center gap-2
            rounded-md
            border border-[#e5dfd2]
            bg-white px-3 py-2
            dark:border-slate-800
            dark:bg-slate-900
          ">
            <ShieldCheck className="
              h-3.5 w-3.5 shrink-0
              text-[#a47a35] dark:text-[#d8b779]
            " />

            <span className="
              truncate text-[9px] font-bold
              uppercase tracking-[0.16em]
              text-slate-500 dark:text-slate-400
            ">
              Espace administrateur
            </span>

            <span className="
              ml-auto h-1.5 w-1.5 shrink-0
              rounded-full bg-[#b58b45]
            " />
          </div>
        )}

        {/* NAVIGATION */}
        <nav
          className={cn(
            'relative flex-1 space-y-1',
            'overflow-y-auto overflow-x-hidden',
            'px-2 py-4',
            '[scrollbar-width:none]',
            '[&::-webkit-scrollbar]:hidden'
          )}
        >
          {!collapsed && (
            <p className="
              mb-3 px-3 text-[9px]
              font-bold uppercase
              tracking-[0.18em]
              text-slate-400 dark:text-slate-500
            ">
              Navigation principale
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon

            const badgeCount = item.badgeKey
              ? badgeCounts[item.badgeKey]
              : 0

            const badgeLabel = {
              notifications: 'notifications non lues',
              security: 'événements de sécurité',
              audit: "événements d'audit",
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                className={({ isActive }) =>
                  cn(
                    'group relative flex min-w-0',
                    'items-center rounded-md',
                    'transition-all duration-200',

                    collapsed
                      ? 'justify-center px-2 py-3 lg:justify-center'
                      : 'gap-3 px-3 py-3',

                    isActive
                      ? `
                        border border-[#19324e]
                        bg-[#19324e] text-white
                        dark:border-[#b58b45]
                        dark:bg-[#19324e]
                      `
                      : `
                        border border-transparent
                        text-slate-600
                        hover:border-[#e5dfd2]
                        hover:bg-[#f0ece2]
                        hover:text-[#19324e]
                        dark:text-slate-400
                        dark:hover:border-slate-700
                        dark:hover:bg-slate-800
                        dark:hover:text-white
                      `
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Barre verticale active */}
                    {isActive && (
                      <span className="
                        absolute bottom-2 left-0 top-2
                        w-[3px] rounded-r-full
                        bg-[#d8b779]
                      " />
                    )}

                    {/* Icône et compteur */}
                    <div className="
                      relative flex h-5 w-5
                      shrink-0 items-center justify-center
                    ">
                      <Icon
                        className={cn(
                          'h-[18px] w-[18px]',
                          'transition-colors duration-200',

                          isActive
                            ? 'text-[#e5ca91]'
                            : `
                              text-slate-500
                              group-hover:text-[#a47a35]
                              dark:text-slate-400
                              dark:group-hover:text-[#d8b779]
                            `
                        )}
                        strokeWidth={2.2}
                      />

                      <CountBadge
                        count={badgeCount}
                        label={badgeLabel[item.badgeKey]}
                      />
                    </div>

                    {/* Libellé */}
                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate',
                        'text-[12px] font-semibold',
                        collapsed && 'lg:hidden'
                      )}
                    >
                      {item.label}
                    </span>

                    {/* Indicateur actif */}
                    {!collapsed && isActive && (
                      <span className="
                        h-1.5 w-1.5 shrink-0
                        rounded-full bg-[#d8b779]
                      " />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* PIED DE SIDEBAR / UTILISATEUR */}
        <div className="
          relative shrink-0
          border-t border-[#dedbd2]
          bg-[#f7f5f0] p-3
          dark:border-slate-800
          dark:bg-slate-950
        ">
          {!collapsed ? (
            <div className="flex items-center gap-2">

              {/* Informations utilisateur */}
              <div className="
                flex min-w-0 flex-1
                items-center gap-2.5
                rounded-md
                border border-[#e5dfd2]
                bg-white px-2.5 py-2
                dark:border-slate-800
                dark:bg-slate-900
              ">
                {/* Avatar */}
                <div className="
                  flex h-9 w-9 shrink-0
                  items-center justify-center
                  rounded-full
                  border border-[#b58b45]/40
                  bg-[#19324e]
                  text-[11px] font-bold
                  uppercase text-[#e5ca91]
                  dark:bg-[#294965]
                ">
                  {userInitials}
                </div>

                {/* Nom et email */}
                <div className="min-w-0 flex-1">
                  <p className="
                    truncate text-[11px]
                    font-bold text-[#24374b]
                    dark:text-white
                  ">
                    {user?.firstName} {user?.lastName}
                  </p>

                  <p className="
                    mt-1 truncate text-[9px]
                    text-slate-500 dark:text-slate-400
                  ">
                    {user?.email}
                  </p>
                </div>
              </div>

              {/* Déconnexion */}
              <button
                onClick={openLogoutModal}
                type="button"
                aria-label="Déconnexion"
                title="Déconnexion"
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-md
                  border border-[#dedbd2]
                  bg-white text-slate-500
                  transition-all duration-200
                  hover:border-rose-300
                  hover:bg-rose-50 hover:text-rose-600
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#b58b45]
                  dark:border-slate-800
                  dark:bg-slate-900 dark:text-slate-400
                  dark:hover:border-rose-900
                  dark:hover:bg-rose-950/30
                  dark:hover:text-rose-400
                "
              >
                <LogOut className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          ) : (
            <div className="
              flex flex-col items-center gap-3
              lg:flex-col
            ">
              {/* Avatar */}
              <div
                className="
                  flex h-9 w-9 items-center
                  justify-center
                  rounded-full
                  border border-[#b58b45]/40
                  bg-[#19324e]
                  text-[11px] font-bold
                  uppercase text-[#e5ca91]
                  dark:bg-[#294965]
                "
                title={`${user?.firstName || ''} ${user?.lastName || ''}`}
              >
                {userInitials}
              </div>

              {/* Déconnexion */}
              <button
                onClick={openLogoutModal}
                type="button"
                aria-label="Déconnexion"
                title="Déconnexion"
                className="
                  flex h-9 w-9 items-center
                  justify-center
                  rounded-md
                  border border-transparent
                  text-slate-500
                  transition-all duration-200
                  hover:border-rose-200
                  hover:bg-rose-50 hover:text-rose-600
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#b58b45]
                  dark:text-slate-400
                  dark:hover:border-rose-900
                  dark:hover:bg-rose-950/30
                  dark:hover:text-rose-400
                "
              >
                <LogOut className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

       
        </div>
      </aside>

      {/* MODALE DE CONFIRMATION */}
      <LogoutConfirmModal
        open={logoutModalOpen}
        onClose={closeLogoutModal}
        onConfirm={handleLogoutConfirm}
      />
    </>
  )
}
