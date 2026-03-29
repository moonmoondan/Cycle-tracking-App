import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { SYMPTOM_OPTIONS } from '@/constants/symptoms'
import {
  dashboardDayKind,
  daysUntilNextPeriodStart,
  type DashboardDayKind,
} from '@/lib/cycle/periodStyle'
import { monthGridMondayFirstFull, toISODate } from '@/lib/cycle/dates'
import { useCycleSettings } from '@/hooks/useCycleSettings'
import { useFlowLog, type FlowIntensity } from '@/hooks/useFlowLog'
import { useSymptomEntries } from '@/hooks/useSymptomEntries'

const BG = '#F8F9FA'

const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const

const FLOW_OPTIONS: { id: FlowIntensity; label: string }[] = [
  { id: 'spotting', label: 'Spotting' },
  { id: 'light', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'heavy', label: 'Heavy' },
]

const QUICK_LINKS: { to: string; label: string }[] = [
  { to: ROUTES.calendar, label: 'Calendar' },
  { to: ROUTES.energy, label: 'Energy' },
  { to: ROUTES.symptoms, label: 'Symptoms' },
  { to: ROUTES.nutrition, label: 'Nutrition' },
  { to: ROUTES.exercise, label: 'Exercise' },
  { to: ROUTES.partner, label: 'Partner' },
  { to: ROUTES.whoop, label: 'WHOOP' },
]

function cellClassForKind(kind: DashboardDayKind): string {
  const base =
    'flex size-9 items-center justify-center rounded-full text-sm font-medium tabular-nums sm:size-10'
  switch (kind) {
    case 'outside-month':
      return `${base} text-stone-300`
    case 'default':
      return `${base} text-[#333333]`
    case 'period-current':
    case 'period-past':
      return `${base} bg-[#FCE4EC] text-[#333333]`
    case 'period-predicted':
      return `${base} border-2 border-dashed border-[#FCE4EC] bg-transparent text-[#333333]`
    case 'today':
      return `${base} bg-[#C2185B] text-white shadow-md shadow-rose-900/20`
    default:
      return base
  }
}

function FlowIcon({ intensity, active }: { intensity: FlowIntensity; active: boolean }) {
  const common = [
    'flex size-12 shrink-0 items-center justify-center rounded-full sm:size-14',
    active ? 'ring-2 ring-[#C2185B] ring-offset-2 ring-offset-[#F8F9FA]' : '',
  ].join(' ')
  switch (intensity) {
    case 'spotting':
      return (
        <div className={`${common} bg-[#FCE4EC]`}>
          <span className="size-1.5 rounded-full bg-[#C2185B]" />
        </div>
      )
    case 'light':
      return (
        <div className={`${common} bg-[#FCE4EC]`}>
          <span className="size-2.5 rounded-full bg-[#C2185B]" />
        </div>
      )
    case 'medium':
      return (
        <div className={`${common} bg-[#C2185B]`}>
          <span className="size-4 rounded-full bg-[#F8BBD0]" />
        </div>
      )
    case 'heavy':
      return (
        <div className={`${common} border-4 border-[#C2185B] bg-white`}>
          <span className="size-2 rounded-full bg-white" />
        </div>
      )
    default:
      return null
  }
}

export function DashboardPage() {
  const { settings } = useCycleSettings()
  const { intensityForDate, setForDate } = useFlowLog()
  const { entryForDate } = useSymptomEntries()

  const now = new Date()
  const todayISO = toISODate(now)
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  const cells = useMemo(
    () => monthGridMondayFirstFull(viewYear, viewMonth),
    [viewYear, viewMonth],
  )

  const daysLeft = daysUntilNextPeriodStart(settings, todayISO)

  const todayEntry = entryForDate(todayISO)
  const symptomLabels = useMemo(() => {
    const ids = new Set(todayEntry?.symptomIds ?? [])
    return SYMPTOM_OPTIONS.filter((o) => ids.has(o.id)).map((o) => o.label)
  }, [todayEntry])

  const selectedFlow = intensityForDate(todayISO)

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
    <div
      className="min-h-full pb-8"
      style={{ backgroundColor: BG, color: '#333333' }}
    >
      <div className="mx-auto max-w-md px-4 pt-4">
        <header className="mb-6 flex items-center justify-between">
          <div
            className="flex size-11 items-center justify-center rounded-full bg-[#FCE4EC]"
            aria-hidden
          >
            <svg
              className="size-7 text-[#C2185B]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden
            >
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#C2185B]">Cycle</h1>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-full text-[#C2185B] transition hover:bg-black/5"
            aria-label="Notifications"
          >
            <svg className="size-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </button>
        </header>

        <p className="text-xs font-medium uppercase tracking-wider text-[#757575]">
          Your cycle flow
        </p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-[#333333]">{monthLabel}</h2>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-[#757575] hover:bg-black/5"
            >
              ←
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-[#757575] hover:bg-black/5"
            >
              →
            </button>
          </div>
        </div>

        <div
          className="mt-4 rounded-[24px] bg-white p-4 shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
        >
          <div className="grid grid-cols-7 gap-y-1 text-center text-[10px] font-medium uppercase tracking-wide text-[#757575] sm:text-xs">
            {WEEKDAYS.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 place-items-center gap-y-1">
            {cells.map((d, i) => {
              const iso = toISODate(d)
              const inMonth =
                d.getMonth() === viewMonth && d.getFullYear() === viewYear
              const kind = dashboardDayKind(iso, settings, todayISO, inMonth)
              return (
                <div
                  key={`${iso}-${i}`}
                  className={cellClassForKind(kind)}
                  title={iso}
                >
                  {d.getDate()}
                </div>
              )
            })}
          </div>
          <Link
            to={ROUTES.calendar}
            className="mt-4 block text-center text-sm font-medium text-[#C2185B] hover:underline"
          >
            Edit cycle &amp; full calendar
          </Link>
        </div>

        <div
          className="mt-5 rounded-[24px] bg-stone-100/90 p-4 shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
        >
          <p className="text-base font-semibold text-[#333333]">Flow intensity</p>
          <p className="mt-0.5 text-xs text-[#757575]">Log today (saved on this device)</p>
          <div className="mt-4 flex justify-between gap-2">
            {FLOW_OPTIONS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  setForDate(todayISO, selectedFlow === id ? null : id)
                }
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
              >
                <FlowIcon intensity={id} active={selectedFlow === id} />
                <span className="text-center text-[10px] text-[#757575] sm:text-xs">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-[24px] bg-white p-4 shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
            <p className="text-base font-semibold text-[#333333]">Today&apos;s symptoms</p>
            {symptomLabels.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {symptomLabels.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-[#FCE4EC] px-3 py-1 text-xs font-medium text-[#333333]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#757575]">None logged yet.</p>
            )}
            <Link
              to={ROUTES.symptoms}
              className="mt-3 inline-block text-sm font-medium text-[#C2185B] hover:underline"
            >
              Log symptoms
            </Link>
          </div>

          <div
            className="relative overflow-hidden rounded-[24px] bg-gradient-to-b from-[#C2185B] to-[#E91E63] p-4 text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)]"
          >
            <span className="text-lg opacity-90" aria-hidden>
              ✦
            </span>
            <p className="mt-1 text-xs font-medium text-white/90">Next cycle in</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#757575]">
            Quick links
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="rounded-full border border-[#FCE4EC] bg-white px-3 py-1.5 text-xs font-medium text-[#C2185B] shadow-sm transition hover:bg-[#FCE4EC]"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
