import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useEnergyLogs } from '@/hooks/useEnergyLogs'

const LEVELS = [1, 2, 3, 4, 5] as const

export function EnergyPage() {
  const { logs, addLog, removeLog } = useEnergyLogs()
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(3)
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          Energy
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Log how energetic you feel (1 = low, 5 = high).
        </p>
      </div>

      <Card title="Log today">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setLevel(n)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  level === n
                    ? 'bg-rose-600 text-white dark:bg-rose-500'
                    : 'bg-stone-100 text-stone-800 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <Button onClick={() => addLog(today, level)}>Save for {today}</Button>
        </div>
      </Card>

      <Card title="Recent logs">
        {logs.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">No entries yet.</p>
        ) : (
          <ul className="divide-y divide-stone-200 dark:divide-stone-700">
            {logs.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between gap-2 py-2 text-sm first:pt-0 last:pb-0"
              >
                <span>
                  <span className="font-medium text-stone-900 dark:text-stone-100">
                    {log.date}
                  </span>
                  <span className="text-stone-500 dark:text-stone-400">
                    {' '}
                    — energy {log.level}/5
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeLog(log.id)}
                  className="text-rose-600 hover:underline dark:text-rose-400"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
