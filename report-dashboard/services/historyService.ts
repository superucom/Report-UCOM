'use server'
import { createServiceClient } from '@/lib/supabase/server'
import type { UploadHistory } from '@/types/database'

export async function getAllUploads(): Promise<UploadHistory[]> {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('upload_history').select('*').order('uploaded_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function deleteUploadById(id: string, reportDate: string): Promise<void> {
  const supabase = createServiceClient()
  await Promise.all([
    supabase.from('upload_history').delete().eq('id', id),
    supabase.from('report_summary').delete().eq('report_date', reportDate),
    supabase.from('report_lines').delete().eq('report_date', reportDate),
  ])
}
