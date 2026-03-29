import { monthGrid, toISODate } from '@/lib/cycle/dates'
import {
  cycleDayForDate,
  getPhaseForCycleDay,
  PHASE_LABEL,
  PHASE_TAILWIND_BG,
} from '@/lib/cycle/phase'
import type { CyclePhase } from '@/types'
import type { CycleSettings } from '@/types'
import { DayCell } from '@/features/calendar/components/DayCell'

type MonthGridProps = {
  year: number
  monthIndex: number
  settings: CycleSettings
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

export function MonthGrid({ year, monthIndex, settings }: MonthGridProps) {
  const cells = monthGrid(year, monthIndex)
  const todayISO = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-stone-500 dark:text-stone-400">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) {
            return <DayCell key={`e-${i}`} day={null} isoDate={null} phase={null} isToday={false} />
          }
          const iso = toISODate(d)
          const cycleDay = cycleDayForDate(
            settings.lastPeriodStart,
            iso,
            settings.cycleLengthDays,
          )
          const phase = getPhaseForCycleDay(
            cycleDay,
            settings.cycleLengthDays,
            settings.periodLengthDays,
          )
          return (
            <DayCell
              key={iso}
              day={d.getDate()}
              isoDate={iso}
              phase={phase}
              isToday={iso === todayISO}
            />
          )
        })}
      </div>
      <ul className="flex flex-wrap gap-4 text-xs text-stone-600 dark:text-stone-400">
        {(Object.keys(PHASE_LABEL) as CyclePhase[]).map((p) => (
          <li key={p} className="flex items-center gap-2">
            <span
              className={`inline-block size-3 shrink-0 rounded-sm ${PHASE_TAILWIND_BG[p]}`}
            />
            <span className="font-medium">{PHASE_LABEL[p]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
