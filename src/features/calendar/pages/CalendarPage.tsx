import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MonthGrid } from '@/features/calendar/components/MonthGrid'
import { useCycleSettings } from '@/hooks/useCycleSettings'
import { PHASE_LABEL } from '@/lib/cycle/phase'
import { useTodayPhase } from '@/hooks/useTodayPhase'

export function CalendarPage() {
  const { settings, update } = useCycleSettings()
  const { cycleDay, phase } = useTodayPhase()
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  const label = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  function prevMonth() {
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1)
        return 11
      }
      return m - 1
    })
  }

  function nextMonth() {
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1)
        return 0
      }
      return m + 1
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          Cycle calendar
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Today is cycle day {cycleDay} — {PHASE_LABEL[phase]} phase.
        </p>
      </div>

      <Card title="Your cycle">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-stone-600 dark:text-stone-400">Last period start</span>
            <input
              type="date"
              value={settings.lastPeriodStart}
              onChange={(e) => update({ lastPeriodStart: e.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-600 dark:text-stone-400">Cycle length (days)</span>
            <input
              type="number"
              min={21}
              max={45}
              value={settings.cycleLengthDays}
              onChange={(e) =>
                update({ cycleLengthDays: Number(e.target.value) || 28 })
              }
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-stone-600 dark:text-stone-400">Period length (days)</span>
            <input
              type="number"
              min={1}
              max={14}
              value={settings.periodLengthDays}
              onChange={(e) =>
                update({ periodLengthDays: Number(e.target.value) || 5 })
              }
              className="mt-1 w-full max-w-xs rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100"
            />
          </label>
        </div>
      </Card>

      <Card title={label}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <Button type="button" variant="secondary" onClick={prevMonth}>
            Previous
          </Button>
          <Button type="button" variant="secondary" onClick={nextMonth}>
            Next
          </Button>
        </div>
        <MonthGrid year={viewYear} monthIndex={viewMonth} settings={settings} />
      </Card>
    </div>
  )
}
