import { useCallback, useEffect, useState } from 'react'
import type { SymptomEntry } from '@/types'
import { loadJSON, saveJSON } from '@/lib/storage/local'

const STORAGE_KEY = 'symptom-entries'

export function useSymptomEntries() {
  const [entries, setEntries] = useState<SymptomEntry[]>(() =>
    loadJSON(STORAGE_KEY, []),
  )

  useEffect(() => {
    saveJSON(STORAGE_KEY, entries)
  }, [entries])

  const upsertForDate = useCallback(
    (date: string, symptomIds: string[], note?: string) => {
      setEntries((prev) => {
        const existing = prev.find((e) => e.date === date)
        if (existing) {
          return prev.map((e) =>
            e.date === date ? { ...e, symptomIds, note } : e,
          )
        }
        return [
          {
            id: crypto.randomUUID(),
            date,
            symptomIds,
            note,
          },
          ...prev,
        ]
      })
    },
    [],
  )

  const entryForDate = useCallback(
    (date: string) => entries.find((e) => e.date === date),
    [entries],
  )

  return { entries, upsertForDate, entryForDate }
}
