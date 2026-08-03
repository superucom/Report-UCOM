'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { FileDropzone } from '@/components/upload/FileDropzone'
import { UploadProgress } from '@/components/upload/UploadProgress'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadExcelAction, replaceReportAction, checkExistingReportAction } from '@/actions/uploadActions'
import { todayISO } from '@/utils/dateUtils'
import { toast } from 'sonner'
import { Upload, CheckCircle2, AlertTriangle } from 'lucide-react'
import type { UploadState } from '@/types/upload'

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [date, setDate] = useState(todayISO())
  const [uploadState, setUploadState] = useState<UploadState>({ status: 'idle', progress: 0, message: '' })
  const [showReplace, setShowReplace] = useState(false)
  const [isPending, startTransition] = useTransition()

  const doUpload = async (replace = false) => {
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    formData.append('reportDate', date)

    setUploadState({ status: 'reading', progress: 20, message: 'กำลังอ่านไฟล์ Excel...' })

    try {
      setUploadState({ status: 'reading', progress: 30, message: 'กำลังอ่านข้อมูล...' })
      await new Promise(r => setTimeout(r, 300))
      setUploadState({ status: 'calculating', progress: 60, message: 'กำลังคำนวณสูตร...' })
      await new Promise(r => setTimeout(r, 200))
      setUploadState({ status: 'saving', progress: 85, message: 'กำลังบันทึกข้อมูล...' })

      const result = replace
        ? await replaceReportAction(formData)
        : await uploadExcelAction(formData)

      if (result.success) {
        setUploadState({ status: 'done', progress: 100, message: `Import สำเร็จ! วันที่ ${result.reportDate}` })
        toast.success('Import ข้อมูลสำเร็จ!')
        setTimeout(() => router.push('/dashboard'), 1500)
      } else {
        setUploadState({ status: 'error', progress: 0, message: result.error ?? 'เกิดข้อผิดพลาด' })
        toast.error(result.error ?? 'เกิดข้อผิดพลาด')
      }
    } catch (err: any) {
      setUploadState({ status: 'error', progress: 0, message: err.message })
      toast.error(err.message)
    }
  }

  const handleSubmit = () => {
    if (!file) { toast.warning('กรุณาเลือกไฟล์ก่อน'); return }
    startTransition(async () => {
      const exists = await checkExistingReportAction(date)
      if (exists) setShowReplace(true)
      else doUpload(false)
    })
  }

  const REQUIRED_SHEETS = ['Daily', 'Active', 'Overview', 'Member', 'Win-Lose Agent']

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
          <Upload className="h-7 w-7 text-blue-600" />
          อัปโหลดไฟล์ Excel
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">อัปโหลดไฟล์ Excel ที่มี Sheet ครบ 5 ชีต</p>
      </div>

      {/* Required sheets info */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-4">
        <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-2">Sheet ที่ต้องมีในไฟล์:</p>
        <div className="flex flex-wrap gap-2">
          {REQUIRED_SHEETS.map(s => (
            <span key={s} className="px-2.5 py-1 bg-white dark:bg-gray-900 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-lg border border-blue-200 dark:border-blue-700">
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Date picker */}
      <div className="space-y-2">
        <Label htmlFor="report-date" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          วันที่ Report
        </Label>
        <Input
          id="report-date"
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {/* Dropzone */}
      <FileDropzone onFile={setFile} />

      {/* Progress */}
      <UploadProgress status={uploadState.status} message={uploadState.message} />

      {/* Submit button */}
      <Button
        onClick={handleSubmit}
        disabled={!file || isPending || uploadState.status === 'reading' || uploadState.status === 'calculating' || uploadState.status === 'saving'}
        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base rounded-xl shadow-md hover:shadow-lg transition-all"
      >
        {isPending || ['reading','calculating','saving'].includes(uploadState.status) ? (
          <span className="flex items-center gap-2"><Upload className="h-4 w-4 animate-bounce" /> กำลังประมวลผล...</span>
        ) : uploadState.status === 'done' ? (
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Import สำเร็จ!</span>
        ) : (
          <span className="flex items-center gap-2"><Upload className="h-4 w-4" /> Import ข้อมูล</span>
        )}
      </Button>

      {/* Replace dialog */}
      <ConfirmDialog
        trigger={<span />}
        title="⚠️ พบข้อมูลเดิม"
        description={`มีข้อมูลวันที่ ${date} อยู่แล้ว ต้องการแทนที่ข้อมูลเดิมหรือไม่?`}
        confirmLabel="แทนที่"
        cancelLabel="ยกเลิก"
        onConfirm={() => { setShowReplace(false); doUpload(true) }}
        variant="destructive"
      />

      {showReplace && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl max-w-sm w-full mx-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">พบข้อมูลเดิม</h3>
                <p className="text-sm text-gray-500 mt-1">มีข้อมูลวันที่ <strong>{date}</strong> อยู่แล้ว ต้องการแทนที่ข้อมูลเดิมหรือไม่?</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowReplace(false)}>ยกเลิก</Button>
              <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white" onClick={() => { setShowReplace(false); doUpload(true) }}>
                แทนที่
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
