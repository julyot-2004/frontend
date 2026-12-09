import { cn } from '@/utils/cn'

const colors = {
  gray:   'bg-gray-100   text-gray-700   dark:bg-gray-800   dark:text-gray-300',
  blue:   'bg-blue-100   text-blue-700   dark:bg-blue-900/40   dark:text-blue-300',
  green:  'bg-green-100  text-green-700  dark:bg-green-900/40  dark:text-green-300',
  yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  red:    'bg-red-100    text-red-700    dark:bg-red-900/40    dark:text-red-300',
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
}

export default function Badge({ children, color = 'gray', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
        colors[color] || colors.gray,
        className
      )}
    >
      {children}
    </span>
  )
}