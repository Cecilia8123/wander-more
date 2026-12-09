import { onBeforeUnmount, watch, type Ref } from 'vue'

export function useScrollLock(active: Ref<boolean>) {
  let locked = false
  let previousOverflow = ''
  let previousPadding = ''
  let scrollY = 0

  function lock(): void {
    if (locked) return
    locked = true
    scrollY = window.scrollY
    previousOverflow = document.body.style.overflow
    previousPadding = document.body.style.paddingRight
    const gap = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (gap > 0) document.body.style.paddingRight = `${gap}px`
    document.body.style.top = `-${scrollY}px`
    document.body.style.position = 'fixed'
    document.body.style.width = '100%'
  }

  function unlock(): void {
    if (!locked) return
    locked = false
    document.body.style.overflow = previousOverflow
    document.body.style.paddingRight = previousPadding
    document.body.style.position = ''
    document.body.style.top = ''
    document.body.style.width = ''
    window.scrollTo(0, scrollY)
  }

  watch(active, (value) => (value ? lock() : unlock()), { immediate: true })
  onBeforeUnmount(unlock)

  return { lock, unlock }
}