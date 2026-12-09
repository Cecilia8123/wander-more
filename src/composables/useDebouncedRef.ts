import { onScopeDispose, ref, watch, type Ref } from 'vue'

export function useDebouncedRef<T>(source: Ref<T>, delay = 250) {
  const debounced = ref(source.value) as Ref<T>
  let timer: number | undefined

  watch(
    source,
    (value) => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        debounced.value = value
        timer = undefined
      }, delay)
    },
    { flush: 'post' }
  )

  onScopeDispose(() => {
    if (timer) window.clearTimeout(timer)
  })

  function flush(value?: T): void {
    if (timer) window.clearTimeout(timer)
    timer = undefined
    if (value !== undefined) {
      debounced.value = value
    } else {
      debounced.value = source.value
    }
  }

  return { debounced, flush }
}