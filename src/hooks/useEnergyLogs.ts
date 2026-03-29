import { useCallback, useEffect, useState } from 'react'
import type { EnergyLog } from '@/types'
import { loadJSON, saveJSON } from '@/lib/storage/local'

const STORAGE_KEY = 'energy-logs'

export function useEnergyLogs() {
  const [logs, setLogs] = useState<EnergyLog[]>(() => loadJSON(STORAGE_KEY, []))

  useEffect(() => {
    saveJSON(STORAGE_KEY, logs)
  }, [logs])

  const addLog = useCallback((date: string, level: EnergyLog['level']) => {
    const entry: EnergyLog = {
      id: crypto.randomUUID(),
      date,
      level,
    }
    setLogs((prev) => [entry, ...prev].slice(0, 90))
  }, [])

  const removeLog = useCallback((id: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== id))
  }, [])

  return { logs, addLog, removeLog }
}
