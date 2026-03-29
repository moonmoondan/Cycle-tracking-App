import { useCallback, useEffect, useState } from 'react'
import { loadJSON, saveJSON } from '@/lib/storage/local'

export type FlowIntensity = 'spotting' | 'light' | 'medium' | 'heavy'

type FlowByDate = Record<string, FlowIntensity | undefined>

const STORAGE_KEY = 'flow-by-date'

export function useFlowLog() {
  const [byDate, setByDate] = useState<FlowByDate>(() =>
    loadJSON(STORAGE_KEY, {}),
  )

  useEffect(() => {
    saveJSON(STORAGE_KEY, byDate)
  }, [byDate])

  const setForDate = useCallback((date: string, intensity: FlowIntensity | null) => {
    setByDate((prev) => {
      const next = { ...prev }
      if (intensity === null) delete next[date]
      else next[date] = intensity
      return next
    })
  }, [])

  const intensityForDate = useCallback(
    (date: string) => byDate[date],
    [byDate],
  )

  return { intensityForDate, setForDate }
}
