import { NICKNAME_MAX, NICKNAME_MIN, PHONE_PATTERN } from '@/constants/limits'
import { MSG } from '@/constants/messages'
import { countGraphemes } from './text'

export function validateNickname(raw: string): string | null {
  const value = raw.trim()
  if (value.length === 0) {
    return raw.length > 0 ? MSG.nicknameBlank : MSG.nicknameRequired
  }
  const length = countGraphemes(value)
  if (length < NICKNAME_MIN || length > NICKNAME_MAX) {
    return MSG.nicknameRequired
  }
  return null
}

export function validatePhone(raw: string): string | null {
  const value = raw.trim()
  if (!value) return MSG.phoneRequired
  if (!PHONE_PATTERN.test(value)) return MSG.phoneInvalid
  return null
}

export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [yearText, monthText, dayText] = value.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false
  if (month < 1 || month > 12 || day < 1) return false
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export interface JourneyDateContext {
  startDate: string
}

export function validateJourneyDates(
  endDate: string,
  ctx: JourneyDateContext
): string | null {
  if (!ctx.startDate || !endDate) return MSG.journeyDateRequired
  if (!isRealDate(ctx.startDate) || !isRealDate(endDate)) return MSG.journeyDateRequired
  if (endDate < ctx.startDate) return MSG.journeyDateOrder
  return null
}

export function validateTheme(raw: string): string | null {
  return raw.trim().length === 0 ? MSG.journeyThemeRequired : null
}