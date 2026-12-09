import { computed, type Ref } from 'vue'
import { useDataStore } from '@/stores/useDataStore'
import { normalizeKeyword } from '@/services/text'
import { compareName } from '@/services/text'
import type { CityItem, SpotItem, SpotTag } from '@/types/domain'

export type MatchKind = 'name' | 'tag' | 'summary'

export interface SearchHit {
  spot: SpotItem
  city: CityItem | undefined
  kind: MatchKind
  relevance: number
}

const KIND_WEIGHT: Record<MatchKind, number> = { name: 3, tag: 2, summary: 1 }

export function useSpotSearch(keyword: Ref<string>, tags: Ref<readonly SpotTag[]>) {
  const data = useDataStore()

  const hits = computed<SearchHit[]>(() => {
    const needle = normalizeKeyword(keyword.value)
    const selected = tags.value
    const result: SearchHit[] = []

    for (const spot of data.flatSpots) {
      if (selected.length > 0 && !selected.every((tag) => spot.tags.includes(tag))) continue

      let kind: MatchKind | null = null
      if (needle) {
        if (normalizeKeyword(spot.name).includes(needle)) {
          kind = 'name'
        } else if (spot.tags.some((tag) => normalizeKeyword(tag).includes(needle))) {
          kind = 'tag'
        } else if (normalizeKeyword(spot.summary).includes(needle)) {
          kind = 'summary'
        } else {
          continue
        }
      } else if (selected.length === 0) {
        continue
      }

      const matchKind: MatchKind = kind ?? 'tag'
      result.push({
        spot,
        city: data.cityById(spot.cityId),
        kind: matchKind,
        relevance: KIND_WEIGHT[matchKind] * 10 + spot.star
      })
    }

    result.sort((a, b) => {
      if (b.relevance !== a.relevance) return b.relevance - a.relevance
      const byStar = b.spot.star - a.spot.star
      if (byStar !== 0) return byStar
      return compareName(a.spot.name, b.spot.name)
    })

    return result
  })

  const total = computed(() => hits.value.length)

  return { hits, total }
}