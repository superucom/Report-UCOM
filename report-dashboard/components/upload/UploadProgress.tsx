import { CheckCircle2, Circle, Loader2 } from 'lucide-react'

const STEPS = [
  { id: 'reading', label: 'อ่านไฟล์ Excel' },
  { id: 'calculating', label: 'คำนวณสูตร' },
  { id: 'saving', label: 'บันทึกข้อมูล' },
  { id: 'done', label: 'เสร็จสิ้น' },
]

type Status = 'idle' | 'reading' | 'calculating' | 'saving' | 'done' | 'error'

interface Props { status: Status; message?: string }

export function UploadProgress({ status, message }: Props) {
  const currentIdx = STEPS.findIndex(s => s.id === status)

  if (status === 'idle') return null

  return (
    <div className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {STEPS.map((step, i) => {
          const done = currentIdx > i || status === 'done'
          const active = STEPS[currentIdx]?.id === step.id && status !== 'done'
          const error = status === 'error' && active

          return (
            <div key={step.id} className="flex items-center gap-2">
              {done ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              ) : active ? (
                error
                  ? <Circle className="h-5 w-5 text-red-500 shrink-0" />
                  : <Loader2 className="h-5 w-5 text-blue-500 animate-spin shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-gray-300 shrink-0" />
              )}
              <span className={`text-sm ${done ? 'text-emerald-600 font-medium' : active ? 'text-blue-700 dark:text-blue-300 font-semibold' : 'text-gray-400'}`}>
                {step.label}
              </span>
              {i < STEPS.length - 1 && (
                <span className="hidden sm:block text-gray-300 mx-1">→</span>
              )}
            </div>
          )
        })}
      </div>
      {message && (
        <p className={`mt-3 text-xs ${status === 'error' ? 'text-red-600' : 'text-blue-600 dark:text-blue-400'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
