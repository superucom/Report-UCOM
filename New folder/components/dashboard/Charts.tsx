'use client'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import type { ActiveDailyRow } from '@/types/report'
import { formatCompact } from '@/utils/numberFormat'

const COLORS = ['#3b82f6','#8b5cf6','#6366f1','#10b981','#f59e0b','#f97316','#ef4444','#64748b','#14b8a6','#06b6d4']

interface ChartsProps { rows: ActiveDailyRow[] }

const fmtY = (v: number) => formatCompact(v)

export function ActiveCharts({ rows }: ChartsProps) {
  const depositsData = rows.map(r => ({ name: r.agent, ยอดเดิมพัน: r.betAmount, Profit: r.profit }))
  const activeData = rows.map(r => ({ name: r.agent, 'New User': r.newUser, 'User ฝากถอน': r.activeDeposit, 'User เดิมพัน': r.activeBet }))
  const pieData = rows.filter(r => r.betAmount > 0).map(r => ({ name: r.agent, value: Math.abs(r.betAmount) }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Bar Chart — Bet vs Profit */}
      <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
        <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">ยอดเดิมพัน vs Profit รายทีม</h4>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={depositsData} margin={{ top: 0, right: 10, left: 10, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tickFormatter={fmtY} tick={{ fontSize: 10 }} />
            <Tooltip formatter={(v) => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2 })} />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
            <Bar dataKey="ยอดเดิมพัน" fill="#3b82f6" radius={[4,4,0,0]} />
            <Bar dataKey="Profit" fill="#10b981" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart — Bet Distribution */}
      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
        <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">สัดส่วนยอดเดิมพัน</h4>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false} fontSize={9}>
              {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v) => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2 })} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Line Chart — Active Trend */}
      <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
        <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">Active Users รายทีม</h4>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={activeData} margin={{ top: 0, right: 10, left: 10, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
            <Bar dataKey="New User" fill="#8b5cf6" radius={[4,4,0,0]} />
            <Bar dataKey="User ฝากถอน" fill="#3b82f6" radius={[4,4,0,0]} />
            <Bar dataKey="User เดิมพัน" fill="#10b981" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
