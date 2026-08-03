import { NumberDisplay } from '@/components/common/NumberDisplay'
import type { UCompanyRow } from '@/types/report'

interface Props {
  rows: UCompanyRow[]
  total: UCompanyRow
  grandTotal: UCompanyRow
  mktDetailRows: UCompanyRow[]
  mktDetailTotal: UCompanyRow
}

function URow({ row, highlight }: { row: UCompanyRow; highlight?: boolean }) {
  return (
    <tr className={`border-t border-gray-100 dark:border-gray-800 text-xs ${highlight ? 'font-bold bg-slate-700 text-white' : 'hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-colors'}`}>
      <td className="px-4 py-2 font-semibold">{row.name}</td>
      <td className="text-right px-3 py-2 tabular-nums">{row.activeBet.toLocaleString()}</td>
      <td className="text-right px-3 py-2 tabular-nums">{row.activeNew.toLocaleString()}</td>
      <td className="text-right px-3 py-2 tabular-nums">{row.newMember.toLocaleString()}</td>
      <td className="text-right px-3 py-2 tabular-nums"><NumberDisplay value={row.betAmount} /></td>
      <td className="text-right px-3 py-2 tabular-nums">
        <NumberDisplay value={row.profit} colored={!highlight} />
      </td>
    </tr>
  )
}

function SectionHeader({ label, colSpan = 6 }: { label: string; colSpan?: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-2 text-xs font-bold text-white bg-blue-700">{label}</td>
    </tr>
  )
}

const colHeaders = ['ชื่อ','User เดิมพัน','ACTIVE (NEW USER)','สมัครจริง','TurnOver','ผลต่าง']

export function UCompanyTable({ rows, total, grandTotal, mktDetailRows, mktDetailTotal }: Props) {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-700 to-indigo-600 px-5 py-3">
        <h3 className="text-white font-bold text-sm">ACTIVE รายวัน — UCOMPANY</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              {colHeaders.map(h => (
                <th key={h} className={`px-3 py-2.5 font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap ${h === 'ชื่อ' ? 'text-left px-4' : 'text-right'}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <SectionHeader label="MYUFA" />
            {rows.map(r => <URow key={r.name} row={r} />)}
            <tr className="border-t border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/30 font-bold text-xs">
              <td className="px-4 py-2 text-indigo-800 dark:text-indigo-200">{total.name}</td>
              <td className="text-right px-3 py-2 tabular-nums text-indigo-800 dark:text-indigo-200">{total.activeBet.toLocaleString()}</td>
              <td className="text-right px-3 py-2 tabular-nums text-indigo-800 dark:text-indigo-200">{total.activeNew.toLocaleString()}</td>
              <td className="text-right px-3 py-2 tabular-nums text-indigo-800 dark:text-indigo-200">{total.newMember.toLocaleString()}</td>
              <td className="text-right px-3 py-2 tabular-nums text-indigo-800 dark:text-indigo-200"><NumberDisplay value={total.betAmount} /></td>
              <td className="text-right px-3 py-2 tabular-nums"><NumberDisplay value={total.profit} colored /></td>
            </tr>

            <SectionHeader label="MKT" />
            {mktDetailRows.map(r => <URow key={r.name} row={r} />)}
            <tr className="border-t border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 font-bold text-xs">
              <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{mktDetailTotal.name}</td>
              <td className="text-right px-3 py-2 tabular-nums">{mktDetailTotal.activeBet.toLocaleString()}</td>
              <td className="text-right px-3 py-2 tabular-nums">{mktDetailTotal.activeNew.toLocaleString()}</td>
              <td className="text-right px-3 py-2 tabular-nums">{mktDetailTotal.newMember.toLocaleString()}</td>
              <td className="text-right px-3 py-2 tabular-nums"><NumberDisplay value={mktDetailTotal.betAmount} /></td>
              <td className="text-right px-3 py-2 tabular-nums"><NumberDisplay value={mktDetailTotal.profit} colored /></td>
            </tr>
          </tbody>
          <tfoot>
            <URow row={grandTotal} highlight />
          </tfoot>
        </table>
      </div>
    </div>
  )
}
