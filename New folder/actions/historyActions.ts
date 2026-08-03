'use server'
import { revalidatePath } from 'next/cache'
import { getAllUploads, deleteUploadById } from '@/services/historyService'
import type { UploadHistory } from '@/types/database'

export async function listHistoryAction(): Promise<UploadHistory[]> {
  return getAllUploads()
}

export async function deleteHistoryAction(id: string, reportDate: string): Promise<void> {
  await deleteUploadById(id, reportDate)
  revalidatePath('/history')
  revalidatePath('/dashboard')
}
