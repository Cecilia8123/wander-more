import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { JOURNEY_MAX, NICKNAME_MAX } from '@/constants/limits'
import { loadUserState, parsePayload, saveUserState, STORAGE_KEY } from '@/services/storage'
import type { JourneyInput, JourneyItem, SpotItem } from '@/types/domain'
import type { PersistedUserStateV1, StorageStatus } from '@/types/store'
import { useDataStore } from './useDataStore'

function makeJourneyId(): string {
  const cryptoApi = globalThis.crypto as Crypto | undefined
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID()
  }
  return `journey-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export const useUserStore = defineStore('user', () => {
  const data = useDataStore()

  const isLoggedIn = ref(false)
  const nickname = ref('')
  const favoriteIds = ref<string[]>([])
  const visitIds = ref<string[]>([])
  const pendingSpotIds = ref<string[]>([])
  const journeys = ref<JourneyItem[]>([])
  const activeJourneyId = ref<string | null>(null)
  const storageStatus = ref<StorageStatus>('ok')
  const lastPersistError = ref<string | null>(null)
  const hydrated = ref(false)

  const favoriteSpots = computed<readonly SpotItem[]>(() =>
    favoriteIds.value.map((id) => data.spotById(id)).filter((spot): spot is SpotItem => Boolean(spot))
  )
  const visitSpots = computed<readonly SpotItem[]>(() =>
    visitIds.value.map((id) => data.spotById(id)).filter((spot): spot is SpotItem => Boolean(spot))
  )
  const pendingSpots = computed<readonly SpotItem[]>(() =>
    pendingSpotIds.value
      .map((id) => data.spotById(id))
      .filter((spot): spot is SpotItem => Boolean(spot))
  )
  const activeJourney = computed<JourneyItem | null>(() => {
    if (!activeJourneyId.value) return null
    return journeys.value.find((journey) => journey.id === activeJourneyId.value) ?? null
  })
  const favoriteCount = computed(() => favoriteSpots.value.length)
  const visitCount = computed(() => visitSpots.value.length)

  function isFavorite(id: string): boolean {
    return favoriteIds.value.includes(id)
  }
  function isVisited(id: string): boolean {
    return visitIds.value.includes(id)
  }
  function isPending(id: string): boolean {
    return pendingSpotIds.value.includes(id)
  }

  function snapshot(): PersistedUserStateV1 {
    return {
      version: 1,
      isLoggedIn: isLoggedIn.value,
      nickname: nickname.value,
      favoriteIds: [...favoriteIds.value],
      visitIds: [...visitIds.value],
      pendingSpotIds: [...pendingSpotIds.value],
      journeys: journeys.value.map((journey) => ({ ...journey, schedules: [...journey.schedules] })),
      activeJourneyId: activeJourneyId.value,
      savedAt: new Date().toISOString()
    }
  }

  function persist(): boolean {
    const result = saveUserState(snapshot())
    if (!result.ok) {
      storageStatus.value = 'degraded'
      lastPersistError.value = result.message ?? '本地存储不可用'
      return false
    }
    storageStatus.value = 'ok'
    lastPersistError.value = null
    return true
  }

  function applyPayload(payload: PersistedUserStateV1): void {
    isLoggedIn.value = payload.isLoggedIn
    nickname.value = payload.nickname
    favoriteIds.value = payload.favoriteIds
    visitIds.value = payload.visitIds
    pendingSpotIds.value = payload.pendingSpotIds
    journeys.value = payload.journeys
    activeJourneyId.value = payload.activeJourneyId
    storageStatus.value = 'ok'
    lastPersistError.value = null
  }

  function hydrate(): void {
    if (hydrated.value) return
    const result = loadUserState()
    applyPayload(result.state)
    storageStatus.value = result.status === 'ok' ? 'ok' : result.status
    if (result.message) lastPersistError.value = result.message
    hydrated.value = true
  }

  function login(name: string): void {
    const value = name.trim().slice(0, NICKNAME_MAX)
    if (!value) return
    isLoggedIn.value = true
    nickname.value = value
    persist()
  }

  function logout(): void {
    isLoggedIn.value = false
    nickname.value = ''
    persist()
  }

  function toggleFavorite(spotId: string): void {
    const index = favoriteIds.value.indexOf(spotId)
    if (index >= 0) {
      favoriteIds.value.splice(index, 1)
    } else {
      favoriteIds.value.unshift(spotId)
      if (favoriteIds.value.length > 500) favoriteIds.value.length = 500
    }
    persist()
  }

  function removeFavorite(spotId: string): void {
    const index = favoriteIds.value.indexOf(spotId)
    if (index < 0) return
    favoriteIds.value.splice(index, 1)
    persist()
  }

  function recordVisit(spotId: string): void {
    const index = visitIds.value.indexOf(spotId)
    if (index >= 0) visitIds.value.splice(index, 1)
    visitIds.value.unshift(spotId)
    if (visitIds.value.length > 500) visitIds.value.length = 500
    persist()
  }

  function addToPending(spotId: string): boolean {
    if (pendingSpotIds.value.includes(spotId)) return false
    pendingSpotIds.value.unshift(spotId)
    persist()
    return true
  }

  function removeFromPending(spotId: string): void {
    const index = pendingSpotIds.value.indexOf(spotId)
    if (index < 0) return
    pendingSpotIds.value.splice(index, 1)
    persist()
  }

  function clearPending(): void {
    if (pendingSpotIds.value.length === 0) return
    pendingSpotIds.value = []
    persist()
  }

  function saveJourney(input: JourneyInput): JourneyItem {
    const now = new Date().toISOString()
    const id = input.id ?? makeJourneyId()
    const record: JourneyItem = {
      id,
      theme: input.theme.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      schedules: input.schedules.map((row) => ({ ...row })),
      pendingSpotIds: [...input.pendingSpotIds],
      updatedAt: now
    }
    const index = input.id ? journeys.value.findIndex((journey) => journey.id === input.id) : -1
    if (index >= 0) {
      journeys.value[index] = record
    } else {
      journeys.value.unshift(record)
      if (journeys.value.length > JOURNEY_MAX) journeys.value.length = JOURNEY_MAX
    }
    activeJourneyId.value = id
    persist()
    return record
  }

  function deleteJourney(id: string): void {
    const index = journeys.value.findIndex((journey) => journey.id === id)
    if (index < 0) return
    journeys.value.splice(index, 1)
    if (activeJourneyId.value === id) {
      activeJourneyId.value = journeys.value[0]?.id ?? null
    }
    persist()
  }

  function setActiveJourney(id: string): void {
    const journey = journeys.value.find((item) => item.id === id)
    if (!journey) return
    activeJourneyId.value = id
    pendingSpotIds.value = [...journey.pendingSpotIds]
    persist()
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return
      const parsed = parsePayload(event.newValue)
      if (!parsed) return
      applyPayload(parsed)
      hydrated.value = true
    })
  }

  return {
    isLoggedIn,
    nickname,
    favoriteIds,
    visitIds,
    pendingSpotIds,
    journeys,
    activeJourneyId,
    storageStatus,
    lastPersistError,
    hydrated,
    favoriteSpots,
    visitSpots,
    pendingSpots,
    activeJourney,
    favoriteCount,
    visitCount,
    isFavorite,
    isVisited,
    isPending,
    hydrate,
    login,
    logout,
    toggleFavorite,
    removeFavorite,
    recordVisit,
    addToPending,
    removeFromPending,
    clearPending,
    saveJourney,
    deleteJourney,
    setActiveJourney,
    persist
  }
})