import type { CyclePhase } from '@/types'

export function cycleDayForDate(
  lastPeriodStartISO: string,
  dateISO: string,
  cycleLengthDays: number,
): number {
  const start = new Date(lastPeriodStartISO + 'T12:00:00')
  const day = new Date(dateISO + 'T12:00:00')
  const diffMs = day.getTime() - start.getTime()
  const diffDays = Math.floor(diffMs / 86_400_000)
  const mod = ((diffDays % cycleLengthDays) + cycleLengthDays) % cycleLengthDays
  return mod + 1
}

export function getPhaseForCycleDay(
  cycleDay: number,
  cycleLengthDays: number,
  periodLengthDays: number,
): CyclePhase {
  if (cycleDay <= periodLengthDays) return 'menstrual'
  const ovulationDay = Math.max(
    periodLengthDays + 1,
    Math.round(cycleLengthDays * 0.5),
  )
  if (Math.abs(cycleDay - ovulationDay) <= 1) return 'ovulatory'
  if (cycleDay < ovulationDay) return 'follicular'
  return 'luteal'
}

export const PHASE_LABEL: Record<CyclePhase, string> = {
  menstrual: 'Menstrual',
  follicular: 'Follicular',
  ovulatory: 'Ovulatory',
  luteal: 'Luteal',
}

export const PHASE_TAILWIND_BG: Record<CyclePhase, string> = {
  menstrual: 'bg-rose-200/80 dark:bg-rose-900/50',
  follicular: 'bg-emerald-200/80 dark:bg-emerald-900/50',
  ovulatory: 'bg-amber-200/80 dark:bg-amber-900/50',
  luteal: 'bg-violet-200/80 dark:bg-violet-900/50',
}
