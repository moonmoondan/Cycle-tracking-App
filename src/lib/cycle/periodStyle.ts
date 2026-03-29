import { cycleDayForDate } from '@/lib/cycle/phase'
import { toISODate } from '@/lib/cycle/dates'
import type { CycleSettings } from '@/types'

export type DashboardDayKind =
  | 'default'
  | 'outside-month'
  | 'period-current'
  | 'period-past'
  | 'period-predicted'
  | 'today'

/** First calendar day of the menstrual window containing `dateISO`, or null if not menstrual. */
export function menstrualPeriodStartISO(
  dateISO: string,
  settings: CycleSettings,
): string | null {
  const cd = cycleDayForDate(
    settings.lastPeriodStart,
    dateISO,
    settings.cycleLengthDays,
  )
  if (cd > settings.periodLengthDays) return null
  const d = new Date(dateISO + 'T12:00:00')
  d.setDate(d.getDate() - (cd - 1))
  return toISODate(d)
}

/** Days until the next cycle day 1 (next period start), inclusive of today if today is day 1. */
export function daysUntilNextPeriodStart(
  settings: CycleSettings,
  todayISO: string,
): number {
  const cd = cycleDayForDate(
    settings.lastPeriodStart,
    todayISO,
    settings.cycleLengthDays,
  )
  return settings.cycleLengthDays - cd + 1
}

export function dashboardDayKind(
  dateISO: string,
  settings: CycleSettings,
  todayISO: string,
  inMonth: boolean,
): DashboardDayKind {
  if (dateISO === todayISO) return 'today'

  if (!inMonth) return 'outside-month'

  const pCell = menstrualPeriodStartISO(dateISO, settings)
  if (pCell === null) {
    return 'default'
  }

  const pToday = menstrualPeriodStartISO(todayISO, settings)

  if (pToday !== null) {
    if (pCell === pToday) return 'period-current'
    if (pCell > pToday) return 'period-predicted'
    return 'period-past'
  }

  if (dateISO > todayISO) return 'period-predicted'
  return 'period-past'
}
