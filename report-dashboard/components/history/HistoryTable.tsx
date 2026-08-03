'use client'
import { useState, useTransition } from 'react'
import { formatDatetime } from '@/utils/dateUtils'
import { deleteHistoryAction } from '@/actions/historyActions'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Trash2, CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react'
import { toast } from 'sonner'
import type { UploadHistory } from '@/types/database'

interface Props { items: UploadHistory[]; onRefresh: () => void }

const statusIcon = { completed: <CheckCircle2 className="h-4 w-4 text-emerald-500" />, failed: <XCircle className="h-4 w-4 text-red-500" />, processing: <Loader2 className="h-4 w-4 text-blue-500 animate-spin" /> }
const statusLabel = { completed: 'สำเร็จ', failed: 'ล้มเหลว', processing: 'กำลังประมวลผล' }
const statusClass = { completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400', failed: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400', processing: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400' }

export function HistoryTable({ items, onRefresh }: Props) {
  const [pending, startTransition] = useTransition()

  const handleDelete = (id: string, date: string) => {
    startTransition(async () => {
      await deleteHistoryAction(id, date)
      toast.success(`ลบข้อมูลวันที่ ${date} สำเร็จ`)
      onRefresh()
    })
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <Clock className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm font-medium">ยังไม่มีประวัติการ Import</p>
        <p className="text-xs mt-1">อัปโหลดไฟล์ Excel เพื่อเริ่มต้น</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
            <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400">วันที่ Report</th>
            <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400">ชื่อไฟล์</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">วันที่อัปโหลด</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">สถานะ</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={item.id} className={`border-t border-gray-100 dark:border-gray-800 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-colors ${i % 2 === 1 ? 'bg-gray-50/40 dark:bg-gray-800/20' : ''}`}>
              <td className="px-5 py-3.5 font-semibold text-blue-700 dark:text-blue-400">{item.report_date}</td>
              <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400 max-w-xs truncate">{item.filename}</td>
              <td className="px-4 py-3.5 text-gray-500 text-xs">{formatDatetime(item.uploaded_at)}</td>
              <td className="px-4 py-3.5">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusClass[item.status]}`}>
                  {statusIcon[item.status]}
                  {statusLabel[item.status]}
                </span>
                {item.error_message && (
                  <p className="text-xs text-red-500 mt-1 max-w-xs truncate" title={item.error_message}>{item.error_message}</p>
                )}
              </td>
              <td className="px-4 py-3.5 text-right">
                <ConfirmDialog
                  trigger={
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  }
                  title="ลบข้อมูล"
                  description={`คุณต้องการลบข้อมูลวันที่ ${item.report_date} ทั้งหมดหรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`}
                  confirmLabel="ลบ"
                  onConfirm={() => handleDelete(item.id, item.report_date)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
