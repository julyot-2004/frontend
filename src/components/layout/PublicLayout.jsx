
import { Outlet } from 'react-router-dom'
import Footer from './Footer.jsx'
import { Award, ShieldCheck } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle.jsx'
import LanguageSelector from '@/components/ui/LanguageSelector.jsx'
import { useLanguage } from '@/i18n/LanguageContext.jsx'

export default function PublicLayout() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen w-full flex flex-col overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-50 via-white to-gray-50 dark:from-dark-900 dark:via-dark-950 dark:to-dark-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">

      {/* ═══════════ HEADER ═══════════ */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200/50 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-dark-950/70">

        {/* Header full width */}
        <div className="w-full flex items-center justify-between h-20 px-3 sm:px-5 lg:px-7">

          {/* Logo & Titre */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center justify-center w-11 h-11 shrink-0 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/25 ring-1 ring-white/20 dark:ring-white/10">
              <Award className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight text-gray-700 dark:text-white">
                {t('app.title')}
              </h1>

              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {t('')}
              </p>
            </div>
          </div>

          {/* Actions & Badges */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Secure badge */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 dark:bg-green-500/10 border border-green-200/50 dark:border-green-500/20">
              <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400" />

              <span className="text-xs font-medium text-green-700 dark:text-green-400">
                {t('app.secureConnection')}
              </span>
            </div>

            {/* Divider */}
            <div className="hidden md:block h-6 w-px bg-gray-200 dark:bg-gray-800" />

            {/* Language selector */}
            <LanguageSelector compact />

            {/* Theme toggle */}
            <ThemeToggle compact />

          </div>
        </div>
      </header>

      {/* ═══════════ MAIN CONTENT : FULL WIDTH ═══════════ */}
      <main className="relative flex flex-1 w-full min-w-0 max-w-none flex-col m-0 p-0">

        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 bg-primary-500/5 dark:bg-primary-500/10 blur-[100px] rounded-full pointer-events-none" />

        {/* Pages */}
        <div className="relative w-full min-w-0 max-w-none flex-1">
          <Outlet />
        </div>

      </main>

      {/* Footer */}
      <Footer />

    </div>
  )
}
