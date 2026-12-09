import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { loadCitiesRaw } from '@/services/dataSource'
import { validateCities } from '@/services/validateCities'
import { MSG } from '@/constants/messages'
import type { DataStatus } from '@/types/store'
import type { CityItem, SpotItem, SpotTag } from '@/types/domain'

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key])
    }
  }
  return value
}

export const useDataStore = defineStore('data', () => {
  const cities = ref<CityItem[]>([])
  const cityIndex = ref<Record<string, CityItem>>({})
  const spotIndex = ref<Record<string, SpotItem>>({})
  const flatSpots = ref<SpotItem[]>([])
  const status = ref<DataStatus>('idle')
  const errorMessage = ref<string | null>(null)
  const warnings = ref<string[]>([])
  const loadedAt = ref<string | null>(null)

  let loadPromise: Promise<void> | null = null

  const isReady = computed(() => status.value === 'ready')
  const allSpots = computed<readonly SpotItem[]>(() => flatSpots.value)

  function cityById(id: string): CityItem | undefined {
    return cityIndex.value[id]
  }

  function spotById(id: string): SpotItem | undefined {
    return spotIndex.value[id]
  }

  function spotsOfCity(cityId: string): readonly SpotItem[] {
    return cityIndex.value[cityId]?.spotList ?? []
  }

  function cityOfSpot(spotId: string): CityItem | undefined {
    const spot = spotIndex.value[spotId]
    return spot ? cityIndex.value[spot.cityId] : undefined
  }

  const allTags = computed<readonly SpotTag[]>(() => {
    const set = new Set<SpotTag>()
    for (const spot of flatSpots.value) {
      for (const tag of spot.tags) set.add(tag)
    }
    return Array.from(set)
  })

  async function load(force = false): Promise<void> {
    if (!force && status.value === 'ready') return
    if (loadPromise) return loadPromise

    status.value = 'loading'
    errorMessage.value = null

    loadPromise = (async () => {
      try {
        const raw = await loadCitiesRaw()
        const result = validateCities(raw)
        const nextCityIndex: Record<string, CityItem> = {}
        const nextSpotIndex: Record<string, SpotItem> = {}
        const nextFlat: SpotItem[] = []

        for (const city of deepFreeze(result.cities)) {
          nextCityIndex[city.id] = city
          for (const spot of city.spotList) {
            nextSpotIndex[spot.id] = spot
            nextFlat.push(spot)
          }
        }

        cities.value = result.cities
        cityIndex.value = nextCityIndex
        spotIndex.value = nextSpotIndex
        flatSpots.value = nextFlat
        warnings.value = result.warnings
        loadedAt.value = new Date().toISOString()
        status.value = 'ready'
      } catch (error) {
        status.value = 'error'
        errorMessage.value = error instanceof Error && error.message ? error.message : MSG.loadError
        if (cities.value.length === 0) {
          flatSpots.value = []
        }
      }
    })()

    try {
      await loadPromise
    } finally {
      loadPromise = null
    }
  }

  async function retry(): Promise<void> {
    await load(true)
  }

  return {
    cities,
    cityIndex,
    spotIndex,
    flatSpots,
    status,
    errorMessage,
    warnings,
    loadedAt,
    isReady,
    allSpots,
    allTags,
    cityById,
    spotById,
    spotsOfCity,
    cityOfSpot,
    load,
    retry
  }
})