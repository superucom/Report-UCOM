import { format, parseISO, isValid } from 'date-fns'
import { th } from 'date-fns/locale'

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return '-'
  return format(d, 'yyyy-MM-dd')
}

export function formatDateThai(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return '-'
  return format(d, 'd MMM yyyy', { locale: th })
}

export function formatDatetime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return '-'
  return format(d, 'dd/MM/yyyy HH:mm')
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function prevDay(date: string): string {
  const d = parseISO(date)
  d.setDate(d.getDate() - 1)
  return format(d, 'yyyy-MM-dd')
}

export function nextDay(date: string): string {
  const d = parseISO(date)
  d.setDate(d.getDate() + 1)
  return format(d, 'yyyy-MM-dd')
}
