'use client'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatDateThai, prevDay, nextDay, todayISO } from '@/utils/dateUtils'
import { useState } from 'react'

interface Props {
  date: string
  onChange: (date: string) => void
  availableDates?: string[]
}

export function DateFilter({ date, onChange, availableDates = [] }: Props) {
  const [open, setOpen] = useState(false)

  const handleSelect = (d: string) => {
    onChange(d)
    setOpen(false)
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" onClick={() => onChange(prevDay(date))}>
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="min-w-[180px] gap-2 font-semibold">
            <Calendar className="h-4 w-4 text-blue-500" />
            <span className="text-sm">{formatDateThai(date)}</span>
            <span className="text-xs text-gray-400 font-normal">({date})</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="center">
          <div className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">วันที่มีข้อมูล</div>
          {availableDates.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-2">ยังไม่มีข้อมูล</p>
          ) : (
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {availableDates.map(d => (
                <button
                  key={d}
                  onClick={() => handleSelect(d)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    d === date
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {formatDateThai(d)}
                  <span className="ml-2 text-xs opacity-60">{d}</span>
                </button>
              ))}
            </div>
          )}
          <div className="mt-3 pt-3 border-t">
            <input
              type="date"
              defaultValue={date}
              onChange={e => handleSelect(e.target.value)}
              className="w-full text-sm border rounded-lg px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </PopoverContent>
      </Popover>

      <Button variant="outline" size="icon" onClick={() => onChange(nextDay(date))}>
        <ChevronRight className="h-4 w-4" />
      </Button>

      <Button variant="ghost" size="sm" onClick={() => onChange(todayISO())} className="text-xs text-blue-600">
        วันนี้
      </Button>
    </div>
  )
}
