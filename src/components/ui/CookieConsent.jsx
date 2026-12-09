import { useEffect, useState } from 'react'
import { Cookie, X, ShieldCheck } from 'lucide-react'
import Button from '@/components/ui/Button.jsx'

const STORAGE_KEY = 'attestations.cookie.consent'
const CONSENT_VERSION = 1

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        // Petit délai pour laisser la page se charger
        const t = setTimeout(() => setVisible(true), 800)
        return () => clearTimeout(t)
      }
      const parsed = JSON.parse(raw)
      if (!parsed || parsed.version !== CONSENT_VERSION) {
        setVisible(true)
      }
    } catch {
      setVisible(true)
    }
  }, [])

  const accept = (type = 'all') => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: CONSENT_VERSION,
          type, // 'all' | 'essential'
          acceptedAt: new Date().toISOString(),
        })
      )
    } catch {
      /* ignore */
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Consentement cookies"
      className="fixed inset-x-0 bottom-0 z-[9999] px-3 pb-3 sm:px-5 sm:pb-5 animate-fade-in"
    >
      <div className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[22px] border border-gray-200/80 dark:border-dark-800/80 bg-white/90 dark:bg-dark-900/85 backdrop-blur-2xl shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)] dark:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
          {/* top gradient line */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary-500/60 to-transparent" />
          {/* glow */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-primary-500/10 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row items-start gap-4 p-4 sm:p-5">
            {/* Icon */}
            <div className="shrink-0">
              <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 blur-md opacity-40" />
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
                  <Cookie className="h-5 w-5" strokeWidth={2.2} />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-gray-900 dark:text-white">
                  Nous respectons votre vie privée
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold tracking-widest uppercase text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-500/[0.08]">
                  <ShieldCheck className="h-2.5 w-2.5" />
                  RGPD
                </span>
              </div>
              <p className="text-[12.5px] leading-relaxed text-gray-500 dark:text-gray-400">
                Ce site utilise des cookies essentiels pour assurer la vérification
                sécurisée des attestations. Vous pouvez accepter tous les cookies ou
                uniquement les cookies essentiels.
              </p>
            </div>

            {/* Actions */}
            <div className="flex w-full sm:w-auto shrink-0 flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                onClick={() => accept('essential')}
                className="inline-flex items-center justify-center rounded-xl border border-gray-200/80 dark:border-dark-800/80 bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm px-3.5 py-2 text-[12.5px] font-medium text-gray-700 dark:text-gray-300 hover:border-primary-400/50 hover:-translate-y-0.5 transition-all duration-200"
              >
                Essentiels uniquement
              </button>
              <Button
                onClick={() => accept('all')}
                className="!h-[38px] px-4 text-[12.5px]"
              >
                Tout accepter
              </Button>
              <button
                onClick={() => setVisible(false)}
                aria-label="Fermer"
                className="hidden sm:flex items-center justify-center h-9 w-9 rounded-xl text-gray-400 dark:text-dark-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}