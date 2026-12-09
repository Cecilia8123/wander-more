import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

export interface UnsavedGuardOptions {
  isDirty: Ref<boolean>
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
}

export function useUnsavedGuard(options: UnsavedGuardOptions) {
  const isConfirmOpen = ref(false)
  let pendingResolve: ((value: boolean) => void) | null = null
  let allowLeave = false

  function requestConfirm(): Promise<boolean> {
    if (!options.isDirty.value) return Promise.resolve(true)
    isConfirmOpen.value = true
    return new Promise<boolean>((resolve) => {
      pendingResolve = resolve
    })
  }

  function resolveConfirm(value: boolean): void {
    isConfirmOpen.value = false
    pendingResolve?.(value)
    pendingResolve = null
  }

  function beforeUnload(event: BeforeUnloadEvent): void {
    if (!options.isDirty.value) return
    event.preventDefault()
    event.returnValue = ''
  }

  onMounted(() => window.addEventListener('beforeunload', beforeUnload))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))

  onBeforeRouteLeave(async () => {
    if (allowLeave || !options.isDirty.value) return true
    const ok = await requestConfirm()
    if (ok) allowLeave = true
    return ok
  })

  return {
    isConfirmOpen,
    requestConfirm,
    resolveConfirm,
    title: options.title ?? '行程还没保存',
    description: options.description ?? '离开后这次的修改会丢失，确定离开吗？',
    confirmLabel: options.confirmLabel ?? '放弃修改',
    cancelLabel: options.cancelLabel ?? '继续编辑'
  }
}