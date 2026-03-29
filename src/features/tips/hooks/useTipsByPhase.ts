import { useMemo } from 'react'
import type { CyclePhase, Tip } from '@/types'

export function useTipsByPhase(tips: Tip[], phase: CyclePhase | null) {
  return useMemo(() => {
    if (!phase) return tips
    return tips.filter((t) => !t.phases?.length || t.phases.includes(phase))
  }, [tips, phase])
}
