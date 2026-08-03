import { SeoSection } from './SeoSection'
import { MKTTable } from './MKTTable'
import { SummaryCard } from './SummaryCard'
import { TrendingUp, TrendingDown, Users, Wallet, Coins, Star } from 'lucide-react'
import type { SendJobReport } from '@/types/report'

interface Props { report: SendJobReport }

export function SendJobReportTab({ report }: Props) {
  const { seoE, seoPPT, seoINK, seoMOU, seoSD, mktRows, mktStats } = report

  // Grand totals across all SEO sections
  const allSections = [seoE, seoPPT, seoINK, seoMOU, seoSD]
  const totalDeposit  = allSections.reduce((s, r) => s + r.summary.deposit, 0)
  const totalWithdraw = allSections.reduce((s, r) => s + r.summary.withdraw, 0)
  const totalBonus    = allSections.reduce((s, r) => s + r.summary.bonus, 0)
  const totalActive   = allSections.reduce((s, r) => s + r.summary.activeMember, 0)
  const totalNewUser  = allSections.reduce((s, r) => s + r.totalNewUser, 0)
  const totalProfit   = totalDeposit - totalWithdraw - totalBonus

  return (
    <div className="space-y-6">
      {/* Top summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <SummaryCard title="ยอดฝาก (รวม)" value={totalDeposit} icon={Wallet} iconColor="text-blue-500" format="compact" valueColor="blue" />
        <SummaryCard title="ยอดถอน (รวม)" value={totalWithdraw} icon={TrendingDown} iconColor="text-red-500" format="compact" valueColor="red" />
        <SummaryCard title="ยอดโบนัส" value={totalBonus} icon={Coins} iconColor="text-amber-500" format="compact" />
        <SummaryCard title="สมาชิกใช้งาน" value={totalActive} icon={Users} iconColor="text-violet-500" format="integer" valueColor="blue" />
        <SummaryCard title="New User" value={totalNewUser} icon={Star} iconColor="text-emerald-500" format="integer" valueColor="green" />
        <SummaryCard title="Profit / Loss" value={totalProfit} icon={TrendingUp} iconColor={totalProfit >= 0 ? "text-emerald-500" : "text-red-500"} format="compact" valueColor="auto" />
      </div>

      {/* SEO Sections */}
      <div className="space-y-5">
        <SeoSection section={seoE}   accentColor="blue" />
        <SeoSection section={seoPPT} accentColor="violet" />
        <SeoSection section={seoINK} accentColor="emerald" />
        <SeoSection section={seoMOU} accentColor="amber" />
        <SeoSection section={seoSD}  accentColor="rose" />
      </div>

      {/* MKT Table */}
      <MKTTable rows={mktRows} stats={mktStats} />
    </div>
  )
}
