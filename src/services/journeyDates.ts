import { isRealDate } from './validators'

const DAY_MS = 24 * 60 * 60 * 1000

function toUtc(value: string): number | null {
  if (!isRealDate(value)) return null
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5, 7))
  const day = Number(value.slice(8, 10))
  return Date.UTC(year, month - 1, day)
}

export function countJourneyDays(startDate: string, endDate: string): number {
  const start = toUtc(startDate)
  const end = toUtc(endDate)
  if (start === null || end === null || end < start) return 0
  return Math.floor((end - start) / DAY_MS) + 1
}

export function journeyDayDates(startDate: string, endDate: string): string[] {
  const total = countJourneyDays(startDate, endDate)
  if (total === 0) return []
  const start = toUtc(startDate)
  if (start === null) return []
  return Array.from({ length: total }, (_, index) => {
    const date = new Date(start + index * DAY_MS)
    const year = date.getUTCFullYear()
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const day = String(date.getUTCDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  })
}