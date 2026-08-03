'use client'
import { NumberDisplay } from '@/components/common/NumberDisplay'
import type { ActiveDailyRow, AllSummaryRow } from '@/types/report'

interface Props {
  rows: ActiveDailyRow[]
  allSummary: AllSummaryRow
}

const agentColors: Record<string, string> = {
  'SEO E':    'bg-blue-600',
  'SEO PP T': 'bg-violet-600',
  'SEO PP':   'bg-indigo-600',
  'MOUA1':    'bg-emerald-600',
  'SEO SD':   'bg-amber-600',
  'PRA1':     'bg-orange-600',
  'PRB':      'bg-rose-600',
  'MKT':      'bg-slate-600',
  'HOA1':     'bg-teal-600',
  'MOVA1':    'bg-cyan-600',
}

export function ActiveDailyTable({ rows, allSummary }: Props) {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-5 py-3">
        <h3 className="text-white font-bold text-sm">ACTIVE รายวัน</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <th className="text-left px-4 py-2.5 font-semibold text-gray-600 dark:text-gray-400">Agent</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap">New User</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap">User ฝากถอน</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap">User เดิมพัน</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap">ยอดเดิมพัน</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400">Profit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.agent} className={`border-t border-gray-100 dark:border-gray-800 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-colors ${i % 2 === 1 ? 'bg-gray-50/30 dark:bg-gray-800/20' : ''}`}>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`inline-block w-2 h-2 rounded-full ${agentColors[row.agent] ?? 'bg-gray-400'}`} />
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{row.agent}</span>
                  </div>
                </td>
                <td className="text-right px-3 py-2.5 tabular-nums font-medium">{row.newUser.toLocaleString()}</td>
                <td className="text-right px-3 py-2.5 tabular-nums">{row.activeDeposit.toLocaleString()}</td>
                <td className="text-right px-3 py-2.5 tabular-nums text-blue-600 dark:text-blue-400">{row.activeBet.toLocaleString()}</td>
                <td className="text-right px-3 py-2.5 tabular-nums"><NumberDisplay value={row.betAmount} /></td>
                <td className="text-right px-3 py-2.5 tabular-nums"><NumberDisplay value={row.profit} colored /></td>
              </tr>
            ))}
          </tbody>

          {/* ALL summary */}
          <tfoot>
            <tr className="border-t-2 border-gray-300 dark:border-gray-600 bg-slate-700 text-white font-bold">
              <td className="px-4 py-2.5">ALL</td>
              <td className="text-right px-3 py-2.5 tabular-nums">{allSummary.newUser.toLocaleString()}</td>
              <td className="text-right px-3 py-2.5 tabular-nums">{allSummary.activeDeposit.toLocaleString()}</td>
              <td className="text-right px-3 py-2.5 tabular-nums text-blue-300">
                {typeof allSummary.activeBet === 'number' ? allSummary.activeBet.toLocaleString() : allSummary.activeBet}
              </td>
              <td className="text-right px-3 py-2.5" colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Sub headers for data source */}
      <div className="flex gap-4 px-5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-blue-400 inline-block"/> Daily</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-violet-400 inline-block"/> Active</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-emerald-400 inline-block"/> Win-Lose Agent</span>
      </div>
    </div>
  )
}
