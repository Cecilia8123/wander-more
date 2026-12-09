import { ID_PATTERN, ID_LIST_MAX, JOURNEY_MAX, NICKNAME_MAX, SCHEDULE_MAX, STORAGE_MAX_BYTES } from '@/constants/limits'
import { MSG } from '@/constants/messages'
import type { PersistedUserStateV1, StorageStatus } from '@/types/store'
import type { JourneyItem, ScheduleItem } from '@/types/domain'

export const STORAGE_KEY = 'wander-more:user:v1'
export const STORAGE_VERSION = 1

export function defaultPersistedState(): PersistedUserStateV1 {
  return {
    version: 1,
    isLoggedIn: false,
    nickname: '',
    favoriteIds: [],
    visitIds: [],
    pendingSpotIds: [],
    journeys: [],
    activeJourneyId: null,
    savedAt: new Date().toISOString()
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function sanitizeIdList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') continue
    const id = item.trim()
    if (!ID_PATTERN.test(id) || seen.has(id)) continue
    seen.add(id)
    out.push(id)
    if (out.length >= ID_LIST_MAX) break
  }
  return out
}

function sanitizeSchedules(value: unknown): ScheduleItem[] {
  if (!Array.isArray(value)) return []
  const out: ScheduleItem[] = []
  for (const item of value.slice(0, SCHEDULE_MAX)) {
    if (!isRecord(item)) continue
    const date = typeof item.date === 'string' ? item.date : ''
    const place = typeof item.place === 'string' ? item.place : ''
    const plan = typeof item.plan === 'string' ? item.plan : ''
    if (!date || !place || !plan) continue
    out.push({
      id: typeof item.id === 'string' && item.id ? item.id : `s-${out.length + 1}`,
      date,
      place,
      plan,
      stay: typeof item.stay === 'string' ? item.stay : '',
      note: typeof item.note === 'string' ? item.note : ''
    })
  }
  return out
}

function sanitizeJourneys(value: unknown): JourneyItem[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const out: JourneyItem[] = []
  for (const item of value.slice(0, JOURNEY_MAX)) {
    if (!isRecord(item)) continue
    const id = typeof item.id === 'string' ? item.id.trim() : ''
    const theme = typeof item.theme === 'string' ? item.theme.trim() : ''
    const startDate = typeof item.startDate === 'string' ? item.startDate : ''
    const endDate = typeof item.endDate === 'string' ? item.endDate : ''
    if (!id || !theme || !startDate || !endDate || seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      theme,
      startDate,
      endDate,
      schedules: sanitizeSchedules(item.schedules),
      pendingSpotIds: sanitizeIdList(item.pendingSpotIds),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString()
    })
  }
  return out
}

export function sanitizePayload(raw: Record<string, unknown>): PersistedUserStateV1 {
  const journeys = sanitizeJourneys(raw.journeys)
  const rawActive = typeof raw.activeJourneyId === 'string' ? raw.activeJourneyId : null
  const activeJourneyId = rawActive && journeys.some((j) => j.id === rawActive) ? rawActive : null
  const nickname = typeof raw.nickname === 'string' ? raw.nickname.slice(0, NICKNAME_MAX) : ''

  return {
    version: 1,
    isLoggedIn: raw.isLoggedIn === true && nickname.length > 0,
    nickname,
    favoriteIds: sanitizeIdList(raw.favoriteIds),
    visitIds: sanitizeIdList(raw.visitIds),
    pendingSpotIds: sanitizeIdList(raw.pendingSpotIds),
    journeys,
    activeJourneyId,
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : new Date().toISOString()
  }
}

const MIGRATIONS: Record<number, (raw: Record<string, unknown>) => Record<string, unknown>> = {
  0: (raw) => ({
    ...raw,
    version: 1,
    pendingSpotIds: Array.isArray(raw.pendingSpotIds) ? raw.pendingSpotIds : [],
    activeJourneyId: typeof raw.activeJourneyId === 'string' ? raw.activeJourneyId : null
  })
}

export function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  let current = raw
  let version = typeof raw.version === 'number' ? raw.version : 0
  let guard = 0
  while (version < STORAGE_VERSION && guard < 10) {
    const step = MIGRATIONS[version]
    if (!step) break
    current = step(current)
    const next = typeof current.version === 'number' ? current.version : version + 1
    if (next === version) break
    version = next
    guard += 1
  }
  return current
}

export interface LoadUserResult {
  state: PersistedUserStateV1
  status: StorageStatus
  message?: string
}

export function parsePayload(json: string): PersistedUserStateV1 | null {
  try {
    const parsed: unknown = JSON.parse(json)
    if (!isRecord(parsed)) return null
    if (typeof parsed.version === 'number' && parsed.version > STORAGE_VERSION) return null
    return sanitizePayload(migrate(parsed))
  } catch {
    return null
  }
}

export function loadUserState(): LoadUserResult {
  let rawValue: string | null = null
  try {
    rawValue = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return {
      state: defaultPersistedState(),
      status: 'degraded',
      message: MSG.toastStorageDegraded
    }
  }

  if (!rawValue) {
    return { state: defaultPersistedState(), status: 'ok' }
  }

  try {
    const parsed: unknown = JSON.parse(rawValue)
    if (!isRecord(parsed)) throw new Error('invalid payload')
    if (typeof parsed.version === 'number' && parsed.version > STORAGE_VERSION) {
      throw new Error('unsupported version')
    }
    return { state: sanitizePayload(migrate(parsed)), status: 'ok' }
  } catch {
    const fallback = defaultPersistedState()
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback))
    } catch {
      /* 存储不可用时仅保留内存态 */
    }
    return { state: fallback, status: 'reset', message: MSG.toastStorageReset }
  }
}

export interface SaveUserResult {
  ok: boolean
  message?: string
}

export function saveUserState(state: PersistedUserStateV1): SaveUserResult {
  try {
    const json = JSON.stringify(state)
    if (new Blob([json]).size > STORAGE_MAX_BYTES) {
      return { ok: false, message: MSG.toastStorageFull }
    }
    window.localStorage.setItem(STORAGE_KEY, json)
    return { ok: true }
  } catch {
    return { ok: false, message: MSG.toastStorageDegraded }
  }
}