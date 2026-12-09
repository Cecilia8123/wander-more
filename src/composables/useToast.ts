import { readonly, ref } from 'vue'

export interface ToastItem {
  id: number
  message: string
  tone: 'info' | 'success' | 'error'
}

const items = ref<ToastItem[]>([])
let seq = 0
const timers = new Map<number, number>()

export function useToast() {
  function dismiss(id: number): void {
    const timer = timers.get(id)
    if (timer) window.clearTimeout(timer)
    timers.delete(id)
    items.value = items.value.filter((item) => item.id !== id)
  }

  function push(message: string, tone: ToastItem['tone'] = 'info', duration = 2800): number {
    seq += 1
    const id = seq
    items.value = [...items.value, { id, message, tone }]
    if (items.value.length > 3) {
      const oldest = items.value[0]
      if (oldest) dismiss(oldest.id)
    }
    const timer = window.setTimeout(() => dismiss(id), duration)
    timers.set(id, timer)
    return id
  }

  return {
    items: readonly(items),
    push,
    dismiss,
    success: (message: string) => push(message, 'success'),
    error: (message: string) => push(message, 'error', 3600),
    info: (message: string) => push(message, 'info')
  }
}