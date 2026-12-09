import { computed, type Ref } from 'vue'
import { compareName } from '@/services/text'
import type { CitySortKey, SpotItem } from '@/types/domain'

export function useSortedSpots(source: Ref<readonly SpotItem[]>, key: Ref<CitySortKey>) {
  return computed<SpotItem[]>(() => {
    const list = [...source.value]
    if (key.value === 'star-asc') {
      return list.sort((a, b) => a.star - b.star || compareName(a.name, b.name))
    }
    if (key.value === 'name-asc') {
      return list.sort((a, b) => compareName(a.name, b.name))
    }
    return list.sort((a, b) => b.star - a.star || compareName(a.name, b.name))
  })
}