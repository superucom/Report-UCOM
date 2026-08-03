import { ActiveDailyTable } from './ActiveDailyTable'
import { UCompanyTable } from './UCompanyTable'
import { MKTBettingTable } from './MKTBettingTable'
import { ActiveCharts } from './Charts'
import { SummaryCard } from './SummaryCard'
import { Users, BarChart3, TrendingUp, Award } from 'lucide-react'
import type { ActiveReport } from '@/types/report'

interface Props { report: ActiveReport }

export function ActiveReportTab({ report }: Props) {
  const { activeDailyRows, allSummary, ucompanyRows, ucompanyTotal, mktBettingRows, mktDetailRows, mktDetailTotal, grandTotal } = report

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryCard title="New User (รวม)" value={allSummary.newUser} icon={Users} iconColor="text-blue-500" format="integer" valueColor="blue" />
        <SummaryCard title="User ฝากถอน" value={allSummary.activeDeposit} icon={BarChart3} iconColor="text-violet-500" format="integer" valueColor="blue" />
        <SummaryCard title="TurnOver (รวม)" value={grandTotal.betAmount} icon={Award} iconColor="text-amber-500" format="compact" />
        <SummaryCard title="Profit/Loss (รวม)" value={grandTotal.profit} icon={TrendingUp} iconColor={grandTotal.profit >= 0 ? "text-emerald-500" : "text-red-500"} format="compact" valueColor="auto" />
      </div>

      {/* Main tables — 2 columns */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ActiveDailyTable rows={activeDailyRows} allSummary={allSummary} />
        <UCompanyTable
          rows={ucompanyRows}
          total={ucompanyTotal}
          grandTotal={grandTotal}
          mktDetailRows={mktDetailRows}
          mktDetailTotal={mktDetailTotal}
        />
      </div>

      {/* MKT Betting */}
      {mktBettingRows.length > 0 && (
        <div className="max-w-sm">
          <MKTBettingTable rows={mktBettingRows} />
        </div>
      )}

      {/* Charts */}
      <div className="pt-2">
        <h3 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-3 uppercase tracking-wide">📊 Charts</h3>
        <ActiveCharts rows={activeDailyRows} />
      </div>
    </div>
  )
}
