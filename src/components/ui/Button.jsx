
import { cn } from '@/utils/cn'

// Styles institutionnels
const variants = {
  primary: [
    'border border-[#24374b]',
    'bg-[#24374b] text-white',
    'hover:border-[#344e68] hover:bg-[#344e68]',
    'active:bg-[#1b2b3d]',
    'focus-visible:ring-[#b58b45]',
    'dark:border-[#b58b45]/40',
    'dark:bg-[#24374b] dark:text-white',
    'dark:hover:border-[#d8b779] dark:hover:bg-[#344e68]',
  ].join(' '),

  secondary: [
    'border border-[#dedbd2]',
    'bg-[#fbfaf7] text-[#24374b]',
    'hover:border-[#b58b45] hover:bg-[#f0ece2]',
    'active:bg-[#e9e3d7]',
    'focus-visible:ring-[#b58b45]',
    'dark:border-slate-700',
    'dark:bg-slate-900 dark:text-slate-200',
    'dark:hover:border-[#b58b45] dark:hover:bg-slate-800',
  ].join(' '),

  danger: [
    'border border-rose-600',
    'bg-rose-600 text-white',
    'hover:border-rose-700 hover:bg-rose-700',
    'active:bg-rose-800',
    'focus-visible:ring-rose-500',
    'dark:border-rose-600',
    'dark:bg-rose-700 dark:text-white',
    'dark:hover:bg-rose-600',
  ].join(' '),

  ghost: [
    'border border-transparent',
    'bg-transparent text-[#24374b]',
    'hover:border-[#dedbd2] hover:bg-[#f0ece2]',
    'active:bg-[#e9e3d7]',
    'focus-visible:ring-[#b58b45]',
    'dark:text-slate-300',
    'dark:hover:border-slate-700 dark:hover:bg-slate-800',
    'dark:hover:text-white',
  ].join(' '),
}

// Tailles des boutons
const sizes = {
  sm: 'min-h-9 px-3 py-1.5 text-xs',
  md: 'min-h-10 px-4 py-2.5 text-sm',
  lg: 'min-h-12 px-6 py-3 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  ...props
}) {
  return (
    <button
      className={cn(
        // Base commune
        'inline-flex items-center justify-center gap-2',
        'rounded-none whitespace-nowrap',
        'font-semibold tracking-[0.01em]',
        'transition-all duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950',

        // Effets
        'active:scale-[0.99]',
        'disabled:pointer-events-none disabled:cursor-not-allowed',
        'disabled:opacity-50',

        // Variante et taille
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,

        // Classes personnalisées
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {/* Indicateur de chargement */}
      {loading && (
        <svg
          className="h-4 w-4 shrink-0 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />

          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"
          />
        </svg>
      )}

      {children}
    </button>
  )
}
