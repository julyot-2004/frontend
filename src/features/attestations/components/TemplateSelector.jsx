import { Check, Palette } from 'lucide-react'
import { TEMPLATES } from '@/features/attestations/templates/templateRegistry'
import { cn } from '@/utils/cn'

export default function TemplateSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white shadow-md shadow-purple-500/25">
          <Palette className="h-4 w-4" strokeWidth={2.2} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Modèle du diplôme
          </h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Choisissez le style visuel du diplôme
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {TEMPLATES.map((t) => {
          const isActive = value === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              className={cn(
                'group relative text-left rounded-xl border-2 p-2.5 transition-all duration-200 overflow-hidden',
                isActive
                  ? 'border-primary-500 dark:border-primary-400 bg-primary-50/60 dark:bg-primary-500/[0.08] shadow-md shadow-primary-500/15'
                  : 'border-gray-200 dark:border-dark-800 bg-white/60 dark:bg-dark-900/40 hover:border-primary-400/50 hover:-translate-y-0.5'
              )}
            >
              {isActive && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-md z-10">
                  <Check className="h-3 w-3" strokeWidth={3} />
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
    </div>
  )
}