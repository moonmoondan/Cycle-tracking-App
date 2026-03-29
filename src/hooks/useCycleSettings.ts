import { useCallback, useEffect, useState } from 'react'
import type { CycleSettings } from '@/types'
import { loadJSON, saveJSON } from '@/lib/storage/local'

const STORAGE_KEY = 'cycle-settings'

const defaultSettings = (): CycleSettings => ({
  cycleLengthDays: 28,
  periodLengthDays: 5,
  lastPeriodStart: new Date().toISOString().slice(0, 10),
})

export function useCycleSettings() {
  const [settings, setSettings] = useState<CycleSettings>(() =>
    loadJSON(STORAGE_KEY, defaultSettings()),
  )

  useEffect(() => {
    saveJSON(STORAGE_KEY, settings)
  }, [settings])

  const update = useCallback((partial: Partial<CycleSettings>) => {
    setSettings((s) => ({ ...s, ...partial }))
  }, [])

  return { settings, update }
}
