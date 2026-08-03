'use client'
import { useEffect, useState, useTransition } from 'react'
import { HistoryTable } from '@/components/history/HistoryTable'
import { listHistoryAction } from '@/actions/historyActions'
import { TableSkeleton } from '@/components/common/LoadingSkeleton'
import type { UploadHistory } from '@/types/database'
import { History, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function HistoryPage() {
  const [items, setItems] = useState<UploadHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  const load = () => {
    startTransition(async () => {
      const data = await listHistoryAction()
      setItems(data)
      setLoading(false)
    })
  }

  useEffect(() => { load() }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
            <History className="h-7 w-7 text-blue-600" />
            ประวัติการ Import
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">รายการอัปโหลดทั้งหมด</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={isPending} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${isPending ? 'animate-spin' : ''}`} />
          รีเฟรช
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'ทั้งหมด', value: items.length, color: 'text-gray-700' },
          { label: 'สำเร็จ', value: items.filter(i => i.status === 'completed').length, color: 'text-emerald-600' },
          { label: 'ล้มเหลว', value: items.filter(i => i.status === 'failed').length, color: 'text-red-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm text-center">
            <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {loading ? <TableSkeleton /> : <HistoryTable items={items} onRefresh={load} />}
    </div>
  )
}
