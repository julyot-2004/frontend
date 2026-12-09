// src/components/layout/Topbar.jsx

import { useState, useRef, useEffect } from 'react'
import {
  Menu,
  Bell,
  Search,
  X,
  Command,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'

import { useAuth } from '@/hooks/useAuth'
import { useNotifications } from '@/context/NotificationContext.jsx'
import { useSound } from '@/hooks/useSound'

import ThemeToggle from '@/components/ui/ThemeToggle.jsx'
import SoundToggle from '@/components/ui/SoundToggle.jsx'


export default function Topbar({ onMenuClick }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { play } = useSound()
  const { unreadCount = 0 } = useNotifications()

  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)

  const inputRef = useRef(null)

  const hasNotifications = unreadCount > 0

  const displayCount =
    unreadCount > 99 ? '99+' : String(unreadCount)


  const userInitials = [
    user?.firstName?.[0],
    user?.lastName?.[0],
  ]
    .filter(Boolean)
    .join('')


  useEffect(() => {
    const onKey = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }

    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [])


  const handleSubmit = (e) => {
    e.preventDefault()

    const q = query.trim()

    if (!q) return

    play('click')

    navigate(`/admin/search?q=${encodeURIComponent(q)}`)

    setQuery('')
    inputRef.current?.blur()
  }

  const handleClear = () => {
    setQuery('')
    inputRef.current?.focus()
  }


  const handleBellClick = () => {
    play('click')
    navigate('/admin/notifications')
  }


  return (
    <header className="
      sticky top-0 z-30
      border-b-2 border-[#b58b45]
      bg-[#fbfaf7]
      dark:border-[#b58b45]
      dark:bg-slate-950
    ">

      <div className="
        flex h-16 items-center gap-3
        px-3 sm:gap-4 sm:px-6
        lg:px-8
      ">


        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
          title="Ouvrir le menu"
          className="
            flex h-9 w-9 shrink-0
            items-center justify-center
            border border-[#dedbd2]
            bg-white text-[#19324e]
            transition-all duration-200
            hover:border-[#b58b45]
            hover:bg-[#f0ece2]
            hover:text-[#a47a35]
            focus:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#b58b45]
            dark:border-slate-700
            dark:bg-slate-900
            dark:text-slate-300
            dark:hover:border-[#b58b45]
            dark:hover:bg-slate-800
            dark:hover:text-[#d8b779]
            lg:hidden
          "
        >
          <Menu className="h-5 w-5" />
        </button>

        <form
          onSubmit={handleSubmit}
          className="
            hidden w-full max-w-md
            flex-1 md:block
          "
        >

          <div className="relative">

      
            <Search className="
              pointer-events-none absolute
              left-3 top-1/2 h-4 w-4
              -translate-y-1/2
              text-[#a47a35]
            " />


            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Rechercher un étudiant, une attestation..."
              aria-label="Recherche globale"
              className="
                h-10 w-full
                rounded-xl
                border border-[#dedbd2]
                bg-white
                py-2 pl-10 pr-24
                text-xs font-medium
                text-[#24374b]
                placeholder:text-slate-400
                transition-all duration-200
                hover:border-[#b58b45]
                focus:border-[#b58b45]
                focus:outline-none
                focus:ring-2
                focus:ring-[#b58b45]/15
                dark:border-slate-700
                dark:bg-slate-900
                dark:text-slate-100
                dark:placeholder:text-slate-500
                dark:focus:border-[#b58b45]
              "
            />

      
            {query && (

              <button
                type="button"
                onClick={handleClear}
                className="
                  absolute right-12 top-1/2
                  flex h-6 w-6
                  -translate-y-1/2
                  items-center justify-center
                  rounded-md
                  text-slate-400
                  transition-colors
                  hover:bg-[#f0ece2]
                  hover:text-[#a47a35]
                  dark:hover:bg-slate-800
                  dark:hover:text-[#d8b779]
                "
                aria-label="Effacer la recherche"
                title="Effacer"
              >
                <X className="h-3.5 w-3.5" />
              </button>

            )}

            {!query && !focused && (

              <span className="
                pointer-events-none absolute
                right-3 top-1/2 hidden
                -translate-y-1/2
                items-center gap-1.5
                rounded-md
                border border-[#dedbd2]
                bg-[#fbfaf7] px-2 py-1
                text-[9px] font-bold
                text-slate-400
                dark:border-slate-700
                dark:bg-slate-800
                dark:text-slate-500
                lg:flex
              ">

                <Command className="h-3 w-3" />

                K

              </span>

            )}

            {/* Indication recherche */}
            {!query && focused && (

              <span className="
                pointer-events-none absolute
                right-3 top-1/2
                -translate-y-1/2
                text-[9px] font-semibold
                text-[#a47a35]
                dark:text-[#d8b779]
              ">
                Entrée pour rechercher
              </span>

            )}

          </div>

        </form>

        {/* ═══════════════════════════════════════════════════════
            ACTIONS À DROITE
        ═══════════════════════════════════════════════════════ */}

        <div className="
          ml-auto flex shrink-0
          items-center gap-1.5 sm:gap-2
        ">

          {/* Son ON/OFF */}
          <SoundToggle />

          {/* Thème clair / sombre */}
          <ThemeToggle compact />

          {/* Séparateur */}
          <span className="
            mx-1 hidden h-7 w-px
            bg-[#dedbd2]
            dark:bg-slate-800
            sm:block
          " />

          {/* ═════════════════════════════════════════════════════
              NOTIFICATIONS
          ═════════════════════════════════════════════════════ */}

          <button
            type="button"
            onClick={handleBellClick}
            className="
              relative flex h-10 w-10
              shrink-0 items-center justify-center
              rounded-full
              border border-[#dedbd2]
              bg-white text-[#19324e]
              transition-all duration-200
              hover:border-[#b58b45]
              hover:bg-[#f0ece2]
              hover:text-[#a47a35]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#b58b45]
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-300
              dark:hover:border-[#b58b45]
              dark:hover:bg-slate-800
              dark:hover:text-[#d8b779]
            "
            aria-label={
              hasNotifications
                ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
                : 'Notifications'
            }
            title={
              hasNotifications
                ? `${unreadCount} notification(s) non lue(s)`
                : 'Notifications'
            }
          >

            <Bell
              className="h-[18px] w-[18px]"
              strokeWidth={2}
            />

            {/* BADGE COMPTEUR ROUGE ET CIRCULAIRE */}
            {hasNotifications && (

              <span
                key={unreadCount}
                className="
                  absolute -right-1.5 -top-1.5 z-10
                  flex h-5 min-w-5
                  items-center justify-center
                  rounded-full
                  border-2 border-[#fbfaf7]
                  bg-red-600 px-1
                  text-[9px] font-extrabold
                  leading-none text-white
                  shadow-sm
                  dark:border-slate-950
                  dark:bg-red-600
                "
              >
                {displayCount}
              </span>

            )}

          </button>

          {/* ═════════════════════════════════════════════════════
              PROFIL UTILISATEUR
          ═════════════════════════════════════════════════════ */}

          <div className="
            ml-1 hidden items-center gap-2.5
            border-l border-[#dedbd2]
            pl-3 dark:border-slate-800
            sm:flex
          ">

            {/* Avatar circulaire */}
            <div className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-full
              border border-[#b58b45]/40
              bg-[#19324e]
              text-[11px] font-bold
              uppercase text-[#e5ca91]
              shadow-sm
              dark:bg-[#294965]
            ">
              {userInitials}
            </div>

            {/* Nom */}
            <div className="hidden min-w-0 md:block">

              <p className="
                max-w-[150px] truncate
                text-[11px] font-bold
                text-[#24374b]
                dark:text-white
              ">
                {user?.firstName} {user?.lastName}
              </p>

              <p className="
                mt-1 text-[9px] font-semibold
                uppercase tracking-wider
                text-[#a47a35]
                dark:text-[#d8b779]
              ">
                Administrateur
              </p>

            </div>

          </div>

        </div>

      </div>

    </header>
  )
}