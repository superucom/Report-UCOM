'use server'
import { createServiceClient } from '@/lib/supabase/server'
import { parseExcelBuffer } from '@/utils/excelParser'
import { calculateReports } from '@/utils/reportCalculator'
import { saveDashboardData, checkReportExists, deleteReportByDate } from './reportService'
import type { UploadResult } from '@/types/upload'

export async function processExcelUpload(
  buffer: ArrayBuffer,
  filename: string,
  reportDate: string
): Promise<UploadResult> {
  const supabase = createServiceClient()

  // Insert upload_history record
  const { data: histRecord, error: histErr } = await supabase
    .from('upload_history')
    .insert({ report_date: reportDate, filename, status: 'processing', created_by: 'system' })
    .select().single()

  if (histErr) return { success: false, error: histErr.message }

  try {
    // 1. Parse Excel
    const parsed = parseExcelBuffer(buffer)

    // 2. Calculate all values
    const dashboardData = calculateReports(reportDate, parsed)

    // 3. Save to Supabase
    await saveDashboardData(dashboardData)

    // 4. Update history to completed
    await supabase
      .from('upload_history')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', histRecord.id)

    return { success: true, reportDate }
  } catch (err: any) {
    // Mark as failed
    await supabase
      .from('upload_history')
      .update({ status: 'failed', error_message: err.message, completed_at: new Date().toISOString() })
      .eq('id', histRecord.id)

    return { success: false, error: err.message }
  }
}
