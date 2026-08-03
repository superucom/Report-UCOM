import type { MKTBettingRow } from '@/types/report'

interface Props { rows: MKTBettingRow[] }

export function MKTBettingTable({ rows }: Props) {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-slate-700 to-slate-600 px-5 py-3">
        <h3 className="text-white font-bold text-sm">ACTIVE เดิมพัน MKT</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <th className="text-left px-4 py-2.5 font-semibold text-gray-600 dark:text-gray-400">Agent</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400">New User</th>
              <th className="text-right px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400">User เดิมพัน</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.agent} className={`border-t border-gray-100 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${i % 2 === 1 ? 'bg-gray-50/40' : ''}`}>
                <td className="px-4 py-2 font-semibold text-gray-700 dark:text-gray-300">{row.agent}</td>
                <td className="text-right px-3 py-2 tabular-nums">{row.newUser.toLocaleString()}</td>
                <td className="text-right px-3 py-2 tabular-nums text-blue-600 dark:text-blue-400">{row.activeBet.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-300 dark:border-gray-600 bg-slate-700 text-white font-bold text-xs">
              <td className="px-4 py-2.5">รวม</td>
              <td className="text-right px-3 py-2.5 tabular-nums">{rows.reduce((s,r)=>s+r.newUser,0).toLocaleString()}</td>
              <td className="text-right px-3 py-2.5 tabular-nums">{rows.reduce((s,r)=>s+r.activeBet,0).toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
