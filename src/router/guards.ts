import type { Router } from 'vue-router'
import { MSG } from '@/constants/messages'
import { useDataStore } from '@/stores/useDataStore'

function resolveTitle(router: Router): string {
  const route = router.currentRoute.value
  const meta = route.meta
  if (meta.titleFrom === 'city') {
    const id = route.params.cityId
    const city = typeof id === 'string' ? useDataStore().cityById(id) : undefined
    return city?.name ?? MSG.cityNotFound
  }
  if (meta.titleFrom === 'spot') {
    const id = route.params.spotId
    const spot = typeof id === 'string' ? useDataStore().spotById(id) : undefined
    return spot?.name ?? MSG.spotNotFound
  }
  return meta.title ?? MSG.appName
}

export function setupGuards(router: Router): void {
  router.beforeEach(async (to) => {
    if (to.meta.needsData) {
      const data = useDataStore()
      if (!data.isReady) await data.load()
    }
    return true
  })

  router.afterEach(() => {
    const title = resolveTitle(router)
    document.title = title === MSG.appName ? MSG.appName : `${title} · ${MSG.appName}`
  })
}