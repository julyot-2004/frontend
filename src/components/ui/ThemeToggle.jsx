import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext.jsx'
import { cn } from '@/utils/cn'

export default function ThemeToggle({ compact = false }) {
  const { theme, setTheme } = useTheme()

  const options = [
    { value: 'light', icon: Sun, label: 'Clair' },
    { value: 'dark', icon: Moon, label: 'Sombre' },
    { value: 'system', icon: Monitor, label: 'Système' },
  ]

  if (compact) {
    const current = options.find((o) => o.value === theme) || options[2]
    const Icon = current.icon
    const next =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    return (
      <button
        onClick={() => setTheme(next)}
        title={`Thème : ${current.label}`}
        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 text-gray-600 dark:text-gray-300 transition"
      >
        <Icon className="h-5 w-5" />
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-dark-800">
      {options.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          title={label}
          className={cn(
            'p-2 rounded-md transition',
            theme === value
              ? 'bg-white dark:bg-dark-700 text-primary-600 dark:text-primary-400 shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  )
}