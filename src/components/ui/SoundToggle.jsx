// src/components/ui/SoundToggle.jsx
import { Volume2, VolumeX } from 'lucide-react'
import { useSound } from '@/hooks/useSound'

export default function SoundToggle() {
  const { enabled, toggle, play } = useSound()

  const handleToggle = () => {

    if (!enabled) {
   
      toggle()
   
      setTimeout(() => play('success'), 100)
    } else {
      
      toggle()
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
    
      aria-label={enabled ? 'Désactiver le son' : 'Activer le son'}
      title={enabled ? 'Son activé' : 'Son désactivé'}
      className={`group inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-[12.5px] font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-95
        ${
          enabled
            ? 'border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300'
            : 'border-gray-200/80 dark:border-dark-800/80 bg-white/60 dark:bg-dark-900/50 text-gray-500 dark:text-gray-400'
        }
        hover:border-primary-400/50`}
    >
      {enabled ? (
        <Volume2 className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" />
      )}
      <span className="hidden sm:inline">
        {enabled ? 'Son activé' : 'Son coupé'}
      </span>
    </button>
  )
}