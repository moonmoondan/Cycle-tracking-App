import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SYMPTOM_OPTIONS } from '@/constants/symptoms'
import { useSymptomEntries } from '@/hooks/useSymptomEntries'

export function SymptomsPage() {
  const { upsertForDate, entryForDate } = useSymptomEntries()
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(today)
  const existing = entryForDate(date)
  const [note, setNote] = useState(() => existing?.note ?? '')

  function toggle(id: string) {
    const next = new Set(existing?.symptomIds ?? [])
    if (next.has(id)) next.delete(id)
    else next.add(id)
    upsertForDate(date, [...next], note || undefined)
  }

  function saveNote() {
    upsertForDate(date, [...(existing?.symptomIds ?? [])], note || undefined)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          Symptoms
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Track symptoms by day. Data stays on this device.
        </p>
      </div>

      <Card title="Date">
        <input
          type="date"
          value={date}
          onChange={(e) => {
            const next = e.target.value
            setDate(next)
            const ent = entryForDate(next)
            setNote(ent?.note ?? '')
          }}
          className="w-full max-w-xs rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100"
        />
      </Card>

      <Card title="Symptoms">
        <ul className="grid gap-2 sm:grid-cols-2">
          {SYMPTOM_OPTIONS.map(({ id, label }) => (
            <li key={id}>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 dark:border-stone-700">
                <input
                  type="checkbox"
                  checked={(existing?.symptomIds ?? []).includes(id)}
                  onChange={() => toggle(id)}
                  className="size-4 rounded border-stone-400 text-rose-600 focus:ring-rose-500"
                />
                <span className="text-sm">{label}</span>
              </label>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Notes">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={saveNote}
          rows={3}
          placeholder="Optional notes for this day"
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100"
        />
        <div className="mt-2">
          <Button variant="secondary" onClick={saveNote}>
            Save note
          </Button>
        </div>
      </Card>
    </div>
  )
}
