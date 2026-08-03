'use server'
import { revalidatePath } from 'next/cache'
import { loadDashboardData, getAvailableDates } from '@/services/reportService'
import type { DashboardData } from '@/types/report'

export async function getReportDataAction(reportDate: string): Promise<DashboardData | null> {
  return loadDashboardData(reportDate)
}

export async function getAvailableDatesAction(): Promise<string[]> {
  return getAvailableDates()
}
