/** Local calendar date as YYYY-MM-DD */
export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function monthGrid(year: number, monthIndex: number): (Date | null)[] {
  const first = new Date(year, monthIndex, 1)
  const last = new Date(year, monthIndex + 1, 0)
  const pad = first.getDay()
  const days: (Date | null)[] = []
  for (let i = 0; i < pad; i++) days.push(null)
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(year, monthIndex, d))
  }
  return days
}

/** Week starts Monday (ISO weekday: Mon=0 … Sun=6). */
export function monthGridMondayFirst(
  year: number,
  monthIndex: number,
): (Date | null)[] {
  const first = new Date(year, monthIndex, 1)
  const last = new Date(year, monthIndex + 1, 0)
  const pad = (first.getDay() + 6) % 7
  const days: (Date | null)[] = []
  for (let i = 0; i < pad; i++) days.push(null)
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(year, monthIndex, d))
  }
  return days
}

/** Full weeks only: includes trailing/leading days from adjacent months (Monday-first). */
export function monthGridMondayFirstFull(year: number, monthIndex: number): Date[] {
  const first = new Date(year, monthIndex, 1)
  const last = new Date(year, monthIndex + 1, 0)
  const padStart = (first.getDay() + 6) % 7
  const daysInMonth = last.getDate()
  const prevLast = new Date(year, monthIndex, 0).getDate()
  const cells: Date[] = []
  for (let i = 0; i < padStart; i++) {
    const day = prevLast - padStart + i + 1
    cells.push(new Date(year, monthIndex - 1, day))
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, monthIndex, d))
  }
  const remainder = cells.length % 7
  const padEnd = remainder === 0 ? 0 : 7 - remainder
  for (let i = 1; i <= padEnd; i++) {
    cells.push(new Date(year, monthIndex + 1, i))
  }
  return cells
}
