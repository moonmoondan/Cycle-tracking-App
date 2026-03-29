import type { CyclePhase } from '@/types'
import { PHASE_TAILWIND_BG } from '@/lib/cycle/phase'

type DayCellProps = {
  day: number | null
  isoDate: string | null
  phase: CyclePhase | null
  isToday: boolean
}

export function DayCell({ day, isoDate, phase, isToday }: DayCellProps) {
  if (day === null || isoDate === null) {
    return <div className="min-h-10 rounded-lg bg-transparent" aria-hidden />
  }
  const bg = phase ? PHASE_TAILWIND_BG[phase] : 'bg-stone-100 dark:bg-stone-800/50'
  return (
    <div
      className={`flex min-h-10 items-center justify-center rounded-lg text-sm font-medium ${bg} ${
        isToday ? 'ring-2 ring-rose-500 ring-offset-2 dark:ring-offset-stone-950' : ''
      }`}
      title={isoDate}
    >
      {day}
    </div>
  )
}
