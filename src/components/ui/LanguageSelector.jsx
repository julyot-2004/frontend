import { useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { useLanguage } from '@/i18n/LanguageContext.jsx'
import { cn } from '@/utils/cn'

export default function LanguageSelector({ compact = false }) {
  const { language, setLanguage, languages, currentLanguage } = useLanguage()
  const [open, setOpen] = useState(false)

  const handleSelect = (code) => {
    setLanguage(code)
    setOpen(false)
  }


  if (compact) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Change language"
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5',
            'border-gray-200/70 dark:border-dark-800/70',
            'bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm',
            'text-[11.5px] font-medium text-gray-600 dark:text-gray-400',
            'hover:border-primary-400/50 hover:text-gray-900 dark:hover:text-gray-200',
            'transition-colors'
          )}
        >
          <span className="text-sm leading-none">
            {currentLanguage.flag}
          </span>
          <span className="font-semibold">{currentLanguage.code}</span>
          <ChevronDown
            className={cn(
              'h-3 w-3 opacity-60 transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>

        {open && (
          <DropdownMenu
            languages={languages}
            currentLanguage={language}
            onSelect={handleSelect}
            onClose={() => setOpen(false)}
          />
        )}
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex items-center gap-2 rounded-xl border px-3 py-2',
          'border-gray-200/70 dark:border-dark-800/70',
          'bg-white/60 dark:bg-dark-900/50 backdrop-blur-sm',
          'text-sm font-medium text-gray-700 dark:text-gray-300',
          'hover:border-primary-400/50 transition-colors'
        )}
      >
        <span className="text-lg leading-none">{currentLanguage.flag}</span>
        <span>{currentLanguage.nativeLabel}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 opacity-60 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <DropdownMenu
          languages={languages}
          currentLanguage={language}
          onSelect={handleSelect}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}


function DropdownMenu({ languages, currentLanguage, onSelect, onClose }) {
  return (
    <>
    
      <div className="fixed inset-0 z-30" onClick={onClose} />

      <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-200/80 dark:border-dark-800/80 bg-white/95 dark:bg-dark-900/95 backdrop-blur-xl shadow-xl shadow-gray-900/10 dark:shadow-black/30 overflow-hidden z-40 animate-slide-in">
        {languages.map((l) => {
          const active = l.code === currentLanguage
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => onSelect(l.code)}
              className={cn(
                'w-full flex items-center justify-between gap-3 px-3 py-2.5',
                'text-[13px] transition-colors text-left',
                active
                  ? 'text-primary-600 dark:text-primary-400 font-semibold bg-primary-50/60 dark:bg-primary-500/10'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-800'
              )}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="text-lg leading-none shrink-0">{l.flag}</span>
                <span className="flex flex-col min-w-0">
                  <span className="truncate">{l.nativeLabel}</span>
                  <span className="text-[10px] font-mono opacity-60 truncate">
                    {l.country}
                  </span>
                </span>
              </span>
              {active && (
                <Check
                  className="h-3.5 w-3.5 text-primary-600 dark:text-primary-400 shrink-0"
                  strokeWidth={2.6}
                />
              )}
            </button>
          )
        })}
      </div>
    </>
  )
}