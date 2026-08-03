import { NumberDisplay } from '@/components/common/NumberDisplay'
import type { SeoSection } from '@/types/report'

interface Props {
  section: SeoSection
  accentColor?: string
}

const colorMap: Record<string, { bg: string; border: string; header: string; badge: string }> = {
  blue:   { bg: 'bg-blue-50 dark:bg-blue-950/30',   border: 'border-blue-200 dark:border-blue-800',   header: 'bg-blue-600', badge: 'bg-blue-100 text-blue-700' },
  violet: { bg: 'bg-violet-50 dark:bg-violet-950/30', border: 'border-violet-200 dark:border-violet-800', header: 'bg-violet-600', badge: 'bg-violet-100 text-violet-700' },
  emerald:{ bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800', header: 'bg-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  amber:  { bg: 'bg-amber-50 dark:bg-amber-950/30',  border: 'border-amber-200 dark:border-amber-800',  header: 'bg-amber-600',  badge: 'bg-amber-100 text-amber-700' },
  rose:   { bg: 'bg-rose-50 dark:bg-rose-950/30',   border: 'border-rose-200 dark:border-rose-800',   header: 'bg-rose-600',   badge: 'bg-rose-100 text-rose-700' },
}

export function SeoSection({ section, accentColor = 'blue' }: Props) {
  const c = colorMap[accentColor] ?? colorMap.blue

  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} overflow-hidden shadow-sm`}>
      {/* Header */}
      <div className={`${c.header} px-5 py-3 flex items-center justify-between`}>
        <h3 className="text-white font-bold text-sm tracking-wide">{section.title}</h3>
        <span className={`${c.badge} text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 text-white`}>
          New User: {section.totalNewUser}
        </span>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 divide-x divide-y sm:divide-y-0 border-b border-gray-200 dark:border-gray-700">
        {[
          { label: 'ยอดฝาก', value: section.summary.deposit },
          { label: 'ยอดถอน', value: section.summary.withdraw },
          { label: 'ยอดโบนัส', value: section.summary.bonus },
          { label: 'สมาชิกใช้งาน', value: section.summary.activeMember, integer: true },
        ].map(({ label, value, integer }) => (
          <div key={label} className="p-4 bg-white dark:bg-gray-900">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-base font-bold text-gray-800 dark:text-white tabular-nums">
              <NumberDisplay value={value} decimals={integer ? 0 : 2} />
            </p>
          </div>
        ))}
      </div>

      {/* Line table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-gray-500">
              <th className="text-left px-4 py-2 font-semibold">Line @</th>
              <th className="text-center px-3 py-2 font-semibold">สมัคร</th>
              <th className="text-center px-3 py-2 font-semibold">ตามสมัคร</th>
              <th className="text-center px-3 py-2 font-semibold">ทัก</th>
            </tr>
          </thead>
          <tbody>
            {section.lines.map((line, i) => (
              <tr key={i} className="border-t border-gray-100 dark:border-gray-800 hover:bg-white/80 dark:hover:bg-gray-800/50">
                <td className="px-4 py-2 font-medium text-gray-700 dark:text-gray-300">{line.lineAt}</td>
                <td className="text-center px-3 py-2">{line.register}</td>
                <td className="text-center px-3 py-2">{line.followUp}</td>
                <td className="text-center px-3 py-2">
                  {line.talk === 'Coming Soon' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 text-xs font-medium">
                      🔜 Coming Soon
                    </span>
                  ) : line.talk}
                </td>
              </tr>
            ))}
            {/* Auto & รวม rows */}
            <tr className="border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30">
              <td className="px-4 py-2 text-gray-600 dark:text-gray-400">Auto</td>
              <td className="text-center px-3 py-2 font-semibold">{section.autoMember}</td>
              <td colSpan={2} />
            </tr>
            <tr className="border-t border-gray-200 dark:border-gray-700 font-bold bg-blue-50/50 dark:bg-blue-950/20">
              <td className="px-4 py-2 text-gray-700 dark:text-gray-300">รวม</td>
              <td className="text-center px-3 py-2 text-blue-700 dark:text-blue-400 text-sm">{section.totalNewUser}</td>
              <td colSpan={2} />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
