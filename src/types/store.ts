import type { CityItem, JourneyInput, JourneyItem, SpotItem } from './domain'

export type DataStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface DataState {
  cities: CityItem[]
  cityIndex: Record<string, CityItem>
  spotIndex: Record<string, SpotItem>
  flatSpots: SpotItem[]
  status: DataStatus
  errorMessage: string | null
  warnings: string[]
  loadedAt: string | null
}

export type StorageStatus = 'ok' | 'reset' | 'degraded'

export interface UserState {
  isLoggedIn: boolean
  nickname: string
  favoriteIds: string[]
  visitIds: string[]
  pendingSpotIds: string[]
  journeys: JourneyItem[]
  activeJourneyId: string | null
  storageStatus: StorageStatus
  lastPersistError: string | null
  hydrated: boolean
}

export interface PersistedUserStateV1 {
  version: 1
  isLoggedIn: boolean
  nickname: string
  favoriteIds: string[]
  visitIds: string[]
  pendingSpotIds: string[]
  journeys: JourneyItem[]
  activeJourneyId: string | null
  savedAt: string
}

export type UserActionKey =
  | 'hydrate'
  | 'login'
  | 'logout'
  | 'toggleFavorite'
  | 'removeFavorite'
  | 'recordVisit'
  | 'addToPending'
  | 'removeFromPending'
  | 'clearPending'
  | 'saveJourney'
  | 'deleteJourney'
  | 'setActiveJourney'
  | 'persist'

export type SaveJourneyFn = (input: JourneyInput) => JourneyItem