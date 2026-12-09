import { Palette, X } from 'lucide-react'
import { TEMPLATES } from '@/features/attestations/templates/templateRegistry'
import { cn } from '@/utils/cn'

export default function TemplateSelectorModal({ open, onClose, value, onChange }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-dark-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-dark-800 overflow-hidden animate-slide-in"
        onClick={(e) => e.stopPropagation()}
      >
      
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-dark-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white shadow-md shadow-purple-500/25">
              <Palette className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Choisir un modèle
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Sélectionnez le style visuel du diplôme
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

     
        <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TEMPLATES.map((t) => {
            const isActive = value === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onChange(t.id)
                  onClose()
                }}
                className={cn(
                  'group relative text-left rounded-xl border-2 p-2.5 transition-all duration-200 overflow-hidden',
                  isActive
                    ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-500/[0.08] shadow-md shadow-primary-500/15'
                    : 'border-gray-200 dark:border-dark-800 bg-white dark:bg-dark-900/40 hover:border-primary-400/50 hover:-translate-y-0.5'
                )}
              >
                {isActive && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-md z-10 text-[10px] font-bold">
                    ✓
                  </div>
                )}

                <div
                  className="w-full aspect-[10/7] rounded-lg mb-2 flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${t.colors.primary} 0%, ${t.colors.primary}ee 100%)`,
                  }}
                >
                  <div
                    className="absolute inset-1.5 rounded border"
                    style={{ borderColor: t.colors.accent, opacity: 0.6 }}
                  />
                  <div
                    className="absolute inset-3 rounded-sm border"
                    style={{ borderColor: t.colors.accent, opacity: 0.3 }}
                  />
                  <div className="relative z-10 text-center px-1">
                    <div
                      className="text-[8px] font-bold tracking-wider uppercase"
                      style={{ color: t.colors.accent }}
                    >
                      DIPLOME
                    </div>
                    <div className="text-[5px] mt-0.5 text-white/70">
                      Aperçu
                    </div>
                  </div>
                  <div
                    className="absolute top-1 left-1 w-2.5 h-2.5 rounded-full"
                    style={{ background: t.colors.accent }}
                  />
                  <div
                    className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full"
                    style={{ background: t.colors.accent }}
                  />
                </div>

                <div className="min-w-0">
                  <p
                    className={cn(
                      'text-xs font-semibold truncate',
                      isActive
                        ? 'text-primary-700 dark:text-primary-300'
                        : 'text-gray-900 dark:text-gray-100'
                    )}
                  >
                    {t.name}
                  </p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {t.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 dark:border-dark-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-800 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}