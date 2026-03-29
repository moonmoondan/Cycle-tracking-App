export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal'

export interface CycleSettings {
  cycleLengthDays: number
  periodLengthDays: number
  lastPeriodStart: string
}

export interface EnergyLog {
  id: string
  date: string
  level: 1 | 2 | 3 | 4 | 5
}

export interface SymptomEntry {
  id: string
  date: string
  symptomIds: string[]
  note?: string
}

export interface Tip {
  id: string
  title: string
  body: string
  phases?: CyclePhase[]
}
