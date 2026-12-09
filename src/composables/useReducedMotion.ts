import { onScopeDispose, readonly, ref, type Ref } from 'vue'

const query = '(prefers-reduced-motion: reduce)'

export function useReducedMotion(): Readonly<Ref<boolean>> {
  const matches = ref(false)
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mql = window.matchMedia(query)
    matches.value = mql.matches
    const onChange = (event: MediaQueryListEvent) => {
      matches.value = event.matches
    }
    mql.addEventListener?.('change', onChange)
    onScopeDispose(() => mql.removeEventListener?.('change', onChange))
  }
  return readonly(matches)
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(query).matches
}