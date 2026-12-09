import 'vue-router'

export interface WmRouteMeta {
  title?: string
  titleFrom?: 'city' | 'spot'
  needsData?: boolean
  recordVisit?: boolean
  preloadImage?: string
}

declare module 'vue-router' {
  interface RouteMeta extends WmRouteMeta {}
}