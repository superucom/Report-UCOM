'use client'
import { useState, useMemo } from 'react'
import { NumberDisplay } from '@/components/common/NumberDisplay'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { MKTRow, MKTSummaryStats } from '@/types/report'
import { ChevronUp, ChevronDown, Download, Search } from 'lucide-react'

interface Props {
  rows: MKTRow[]
  stats: MKTSummaryStats
}

type SortKey = keyof MKTRow
type SortDir = 'asc' | 'desc'

function exportCSV(rows: MKTRow[]) {
  const headers = ['Agent','ยอดฝากรวม','ยอดฝากแรก','ยอดถอน','ยอดโบนัส','สมาชิกใช้งาน','Auto','สมัครรวม']
  const lines = [
    headers.join(','),
    ...rows.map(r => [r.agent,r.deposit,r.firstDeposit,r.withdraw,r.bonus,r.activeMember,r.autoApprove,r.totalRegister].join(','))
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = 'mkt_report.csv'; a.click()
  URL.revokeObjectURL(url)
}

export function MKTTable({ rows, stats }: Props) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('agent')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(1)
  const pageSize = 10

  const filtered = useMemo(() => {
    let data = [...rows]
    if (search) data = data.filter(r => r.agent.toLowerCase().includes(search.toLowerCase()))
    data.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey]
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av))
    })
    return data
  }, [rows, search, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const SortIcon = ({ k }: { k: SortKey }) => sortKey === k
    ? sortDir === 'asc' ? <ChevronUp className="h-3 w-3 inline ml-1" /> : <ChevronDown className="h-3 w-3 inline ml-1" />
    : <span className="h-3 w-3 inline-block ml-1 opacity-0 group-hover:opacity-40">↕</span>

  const cols: { key: SortKey; label: string; right?: boolean }[] = [
    { key: 'agent', label: 'Agent' },
    { key: 'deposit', label: 'ยอดฝากรวม', right: true },
    { key: 'firstDeposit', label: 'ยอดฝากแรก', right: true },
    { key: 'withdraw', label: 'ยอดถอน', right: true },
    { key: 'bonus', label: 'ยอดโบนัส', right: true },
    { key: 'activeMember', label: 'สมาชิกใช้งาน', right: true },
    { key: 'autoApprove', label: 'Auto', right: true },
    { key: 'totalRegister', label: 'สมัครรวม', right: true },
  ]

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-slate-700 to-slate-800">
        <h3 className="text-white font-bold text-sm">ส่งงาน MKT</h3>
        <div className="flex items-center gap-2">
          {/* Stats pills */}
          <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full">สมัครรวม: {stats.webRegister}</span>
          <span className="bg-emerald-500/30 text-emerald-200 text-xs px-2.5 py-1 rounded-full">✓ {stats.approveCount}</span>
          <span className="bg-red-500/30 text-red-200 text-xs px-2.5 py-1 rounded-full">✗ {stats.rejectCount}</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 dark:border-gray-800">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <Input
            placeholder="ค้นหา Agent..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="pl-9 h-8 text-xs"
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => exportCSV(filtered)} className="gap-1.5 text-xs">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800">
              {cols.map(col => (
                <th
                  key={col.key}
                  className={`group px-4 py-2.5 font-semibold text-gray-600 dark:text-gray-400 cursor-pointer select-none whitespace-nowrap ${col.right ? 'text-right' : 'text-left'}`}
                  onClick={() => handleSort(col.key)}
                >
                  {col.label}<SortIcon k={col.key} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-8 text-gray-400">ไม่พบข้อมูล</td></tr>
            ) : paged.map((row, i) => (
              <tr key={row.agent} className={`border-t border-gray-100 dark:border-gray-800 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-colors ${i % 2 === 1 ? 'bg-gray-50/50 dark:bg-gray-800/30' : ''}`}>
                <td className="px-4 py-2 font-semibold text-gray-800 dark:text-gray-200">{row.agent}</td>
                <td className="px-4 py-2 text-right tabular-nums text-blue-700 dark:text-blue-400"><NumberDisplay value={row.deposit} /></td>
                <td className="px-4 py-2 text-right tabular-nums"><NumberDisplay value={row.firstDeposit} /></td>
                <td className="px-4 py-2 text-right tabular-nums text-red-600 dark:text-red-400"><NumberDisplay value={row.withdraw} /></td>
                <td className="px-4 py-2 text-right tabular-nums text-amber-600"><NumberDisplay value={row.bonus} /></td>
                <td className="px-4 py-2 text-right tabular-nums">{row.activeMember.toLocaleString()}</td>
                <td className="px-4 py-2 text-right tabular-nums">{row.autoApprove}</td>
                <td className="px-4 py-2 text-right tabular-nums font-semibold">{row.totalRegister}</td>
              </tr>
            ))}
          </tbody>
          {/* Totals */}
          <tfoot>
            <tr className="border-t-2 border-gray-300 dark:border-gray-600 bg-slate-100 dark:bg-slate-800 font-bold">
              <td className="px-4 py-2.5 text-gray-700 dark:text-gray-300">รวม</td>
              <td className="px-4 py-2.5 text-right tabular-nums text-blue-700"><NumberDisplay value={rows.reduce((s,r)=>s+r.deposit,0)} /></td>
              <td className="px-4 py-2.5 text-right tabular-nums"><NumberDisplay value={rows.reduce((s,r)=>s+r.firstDeposit,0)} /></td>
              <td className="px-4 py-2.5 text-right tabular-nums text-red-600"><NumberDisplay value={rows.reduce((s,r)=>s+r.withdraw,0)} /></td>
              <td className="px-4 py-2.5 text-right tabular-nums text-amber-600"><NumberDisplay value={rows.reduce((s,r)=>s+r.bonus,0)} /></td>
              <td className="px-4 py-2.5 text-right tabular-nums">{rows.reduce((s,r)=>s+r.activeMember,0).toLocaleString()}</td>
              <td className="px-4 py-2.5 text-right tabular-nums">{rows.reduce((s,r)=>s+r.autoApprove,0)}</td>
              <td className="px-4 py-2.5 text-right tabular-nums">{rows.reduce((s,r)=>s+r.totalRegister,0)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-gray-800">
          <span className="text-xs text-gray-400">{filtered.length} รายการ</span>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="h-7 text-xs">←</Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)} className="h-7 w-7 text-xs p-0">{p}</Button>
            ))}
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="h-7 text-xs">→</Button>
          </div>
        </div>
      )}
    </div>
  )
}
