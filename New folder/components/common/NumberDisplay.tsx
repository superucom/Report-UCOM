import { cn } from '@/lib/utils'
import { formatNumber } from '@/utils/numberFormat'

interface Props {
  value: number | string
  className?: string
  colored?: boolean // red for negative, green for positive
  decimals?: number
  prefix?: string
}

export function NumberDisplay({ value, className, colored = false, decimals = 2, prefix }: Props) {
  if (typeof value === 'string') {
    return <span className={className}>{value}</span>
  }
  const formatted = formatNumber(value, decimals)
  const colorClass = colored
    ? value < 0 ? 'text-red-600 font-semibold' : value > 0 ? 'text-emerald-600 font-semibold' : ''
    : ''
  return (
    <span className={cn(colorClass, className)}>
      {prefix}{formatted}
    </span>
  )
}
