'use client'
import { useState, useEffect, useTransition } from 'react'
import { DateFilter } from '@/components/dashboard/DateFilter'
import { SendJobReportTab } from '@/components/dashboard/SendJobReportTab'
import { ActiveReportTab } from '@/components/dashboard/ActiveReportTab'
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getReportDataAction, getAvailableDatesAction } from '@/actions/reportActions'
import { todayISO } from '@/utils/dateUtils'
import type { DashboardData } from '@/types/report'
import { FileSpreadsheet, AlertCircle, Upload as UploadIcon } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [date, setDate] = useState(todayISO())
  const [data, setData] = useState<DashboardData | null>(null)
  const [availableDates, setAvailableDates] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  // Load available dates once
  useEffect(() => {
    getAvailableDatesAction().then(setAvailableDates)
  }, [])

  // Load report data whenever date changes
  useEffect(() => {
    setLoading(true)
    startTransition(async () => {
      const result = await getReportDataAction(date)
      setData(result)
      setLoading(false)
    })
  }, [date])

  const handleDateChange = (newDate: string) => {
    setDate(newDate)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
            <FileSpreadsheet className="h-7 w-7 text-blue-600" />
            UCOM Report Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">สรุปรายงานประจำวันจากข้อมูล Excel</p>
        </div>
        <DateFilter date={date} onChange={handleDateChange} availableDates={availableDates} />
      </div>

      {/* Content */}
      {loading || isPending ? (
        <DashboardSkeleton />
      ) : !data ? (
        <NoDataState date={date} />
      ) : (
        <Tabs defaultValue="send_job" className="space-y-6">
          <TabsList className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-1 w-full sm:w-auto shadow-sm">
            <TabsTrigger value="send_job" className="rounded-lg text-sm font-semibold data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6">
              📋 ส่งงาน Report
            </TabsTrigger>
            <TabsTrigger value="active" className="rounded-lg text-sm font-semibold data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6">
              📊 Active Report
            </TabsTrigger>
          </TabsList>

          <TabsContent value="send_job" className="mt-0">
            <SendJobReportTab report={data.sendJobReport} />
          </TabsContent>
          <TabsContent value="active" className="mt-0">
            <ActiveReportTab report={data.activeReport} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

function NoDataState({ date }: { date: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
      <div className="p-5 bg-gray-100 dark:bg-gray-800 rounded-3xl">
        <AlertCircle className="h-12 w-12 text-gray-400" />
      </div>
      <div>
        <p className="text-lg font-bold text-gray-700 dark:text-gray-300">ไม่มีข้อมูลสำหรับวันที่ {date}</p>
        <p className="text-sm text-gray-400 mt-1">กรุณาอัปโหลดไฟล์ Excel ก่อนเพื่อดูข้อมูล</p>
      </div>
      <Link
        href="/upload"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
      >
        <UploadIcon className="h-4 w-4" />
        อัปโหลดไฟล์ Excel
      </Link>
    </div>
  )
}
