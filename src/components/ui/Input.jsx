
import { forwardRef } from 'react'
import { cn } from '@/utils/cn'

const Input = forwardRef(
  ({ label, error, icon: Icon, className, ...props }, ref) => {
    return (
      <div className="w-full min-w-0">

        {/* Label */}
        {label && (
          <label
            htmlFor={props.id}
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#24374b] dark:text-slate-300"
          >
            {label}
          </label>
        )}

        {/* Input container */}
        <div className="relative w-full">

          {/* Icon */}
          {Icon && (
            <Icon
              className={cn(
                'pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2',
                error
                  ? 'text-red-500 dark:text-red-400'
                  : 'text-[#a47a35] dark:text-[#d8b779]'
              )}
              strokeWidth={1.9}
              aria-hidden="true"
            />
          )}

          {/* Input field */}
          <input
            ref={ref}
            className={cn(
              'block h-12 w-full min-w-0 rounded-none border border-[#dedbd2] bg-white px-4 py-3 text-sm font-medium text-[#24374b]',
              'placeholder:font-normal placeholder:text-slate-400',
              'transition-all duration-200',
              'hover:border-[#c8ae80]',
              'focus:border-[#b58b45] focus:outline-none focus:ring-2 focus:ring-[#b58b45]/15',
              'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60',
              'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100',
              'dark:placeholder:text-slate-500 dark:hover:border-slate-600',
              'dark:focus:border-[#b58b45] dark:focus:ring-[#b58b45]/20',
              Icon && 'pl-11',
              error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500 dark:focus:border-red-500',
              className
            )}
            aria-invalid={error ? 'true' : undefined}
            {...props}
          />

        </div>

        {/* Error message */}
        {error && (
          <p
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-xs font-medium leading-5 text-red-600 dark:text-red-400"
          >
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
            {error}
          </p>
        )}

      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
