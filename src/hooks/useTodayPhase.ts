import { useMemo } from 'react'
import { cycleDayForDate, getPhaseForCycleDay } from '@/lib/cycle/phase'
import { useCycleSettings } from '@/hooks/useCycleSettings'

export function useTodayPhase() {
  const { settings } = useCycleSettings()
  return useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const cycleDay = cycleDayForDate(
      settings.lastPeriodStart,
      today,
      settings.cycleLengthDays,
    )
    const phase = getPhaseForCycleDay(
      cycleDay,
      settings.cycleLengthDays,
      settings.periodLengthDays,
    )
    return { today, cycleDay, phase }
  }, [settings])
}
