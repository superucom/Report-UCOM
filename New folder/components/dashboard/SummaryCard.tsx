import { cn } from '@/lib/utils'
import { formatNumber, formatCompact } from '@/utils/numberFormat'
import { LucideIcon } from 'lucide-react'

interface Props {
  title: string
  value: number
  subtitle?: string
  icon?: LucideIcon
  iconColor?: string
  trend?: number
  format?: 'number' | 'integer' | 'compact'
  className?: string
  valueColor?: 'auto' | 'blue' | 'green' | 'red' | 'gray'
}

export function SummaryCard({
  title, value, subtitle, icon: Icon, iconColor = 'text-blue-500',
  trend, format = 'number', className, valueColor = 'gray'
}: Props) {
  const displayValue = format === 'compact'
    ? formatCompact(value)
    : format === 'integer'
    ? Math.round(value).toLocaleString('en-US')
    : formatNumber(value)

  const autoColor = valueColor === 'auto'
    ? value < 0 ? 'text-red-600' : value > 0 ? 'text-emerald-600' : 'text-gray-700'
    : valueColor === 'blue' ? 'text-blue-600'
    : valueColor === 'green' ? 'text-emerald-600'
    : valueColor === 'red' ? 'text-red-600'
    : 'text-gray-800 dark:text-white'

  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 shadow-sm hover:shadow-md transition-all duration-200 group',
      className
    )}>
      {/* Decorative gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 to-transparent dark:from-blue-950/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{title}</p>
        {Icon && (
          <div className="p-2 rounded-xl bg-gray-50 dark:bg-gray-800">
            <Icon className={cn('h-4 w-4', iconColor)} />
          </div>
        )}
      </div>

      <p className={cn('text-2xl font-bold tabular-nums leading-none', autoColor)}>{displayValue}</p>

      {subtitle && <p className="mt-1.5 text-xs text-gray-400">{subtitle}</p>}

      {trend !== undefined && (
        <div className={cn(
          'mt-2 inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
          trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
        )}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
        </div>
      )}
    </div>
  )
}
