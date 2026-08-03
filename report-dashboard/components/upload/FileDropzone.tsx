'use client'
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileSpreadsheet, X, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  onFile: (file: File) => void
  accept?: string[]
  maxSize?: number
}

export function FileDropzone({ onFile, accept = ['.xlsx', '.xls'], maxSize = 20 * 1024 * 1024 }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    setError(null)
    if (rejected.length > 0) {
      const err = rejected[0]?.errors?.[0]
      if (err?.code === 'file-too-large') setError('ไฟล์ต้องไม่เกิน 20MB')
      else if (err?.code === 'file-invalid-type') setError('รองรับเฉพาะไฟล์ .xlsx และ .xls')
      else setError('ไฟล์ไม่ถูกต้อง')
      return
    }
    if (accepted.length > 0) {
      setPreview(accepted[0].name)
      onFile(accepted[0])
    }
  }, [onFile])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'] },
    maxSize,
    multiple: false,
  })

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={cn(
          'relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200',
          isDragActive && !isDragReject ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 scale-[1.01]' : '',
          isDragReject ? 'border-red-500 bg-red-50 dark:bg-red-950/30' : '',
          !isDragActive ? 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-950/20' : '',
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div className={cn(
            'p-4 rounded-2xl transition-colors',
            isDragActive ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-800'
          )}>
            {isDragReject
              ? <AlertCircle className="h-8 w-8 text-red-500" />
              : preview
              ? <FileSpreadsheet className="h-8 w-8 text-emerald-500" />
              : <Upload className="h-8 w-8 text-blue-500" />
            }
          </div>
          {preview ? (
            <div className="space-y-1">
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">✓ {preview}</p>
              <p className="text-xs text-gray-400">คลิกหรือลากไฟล์ใหม่เพื่อเปลี่ยน</p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {isDragActive ? 'วางไฟล์ที่นี่...' : 'ลากและวางไฟล์ Excel ที่นี่'}
              </p>
              <p className="text-xs text-gray-400">หรือคลิกเพื่อเลือกไฟล์</p>
              <p className="text-xs text-gray-400 mt-1">รองรับ .xlsx, .xls ขนาดไม่เกิน 20MB</p>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
    </div>
  )
}
