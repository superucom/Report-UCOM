'use server'
import { revalidatePath } from 'next/cache'
import { processExcelUpload } from '@/services/uploadService'
import { checkReportExists, deleteReportByDate } from '@/services/reportService'
import type { UploadResult } from '@/types/upload'

const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

export async function uploadExcelAction(formData: FormData): Promise<UploadResult> {
  const file = formData.get('file') as File | null
  const reportDate = formData.get('reportDate') as string | null

  if (!file) return { success: false, error: 'ไม่พบไฟล์ที่อัปโหลด' }
  if (!reportDate) return { success: false, error: 'กรุณาระบุวันที่' }

  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!['xlsx', 'xls'].includes(ext ?? '')) return { success: false, error: 'รองรับเฉพาะไฟล์ .xlsx และ .xls' }
  if (file.size > MAX_FILE_SIZE) return { success: false, error: 'ไฟล์ต้องไม่เกิน 20MB' }

  const buffer = await file.arrayBuffer()
  const result = await processExcelUpload(buffer, file.name, reportDate)
  if (result.success) revalidatePath('/dashboard')
  return result
}

export async function replaceReportAction(formData: FormData): Promise<UploadResult> {
  const reportDate = formData.get('reportDate') as string
  await deleteReportByDate(reportDate)
  return uploadExcelAction(formData)
}

export async function checkExistingReportAction(reportDate: string): Promise<boolean> {
  return checkReportExists(reportDate)
}
