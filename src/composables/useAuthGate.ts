import { ref } from 'vue'
import { useToast } from './useToast'
import { useUserStore } from '@/stores/useUserStore'
import { MSG } from '@/constants/messages'

export type AuthIntent =
  | { type: 'favorite'; spotId: string }
  | { type: 'pending'; spotId: string }
  | { type: 'journal' }

const isOpen = ref(false)
const currentIntent = ref<AuthIntent | null>(null)
let triggerElement: HTMLElement | null = null

export function useAuthGate() {
  const user = useUserStore()
  const toast = useToast()

  function runIntent(intent: AuthIntent): void {
    if (intent.type === 'favorite') {
      const wasFavorite = user.isFavorite(intent.spotId)
      user.toggleFavorite(intent.spotId)
      toast.push(wasFavorite ? MSG.toastUnfavorite : MSG.toastFavorite)
      return
    }
    if (intent.type === 'pending') {
      const added = user.addToPending(intent.spotId)
      toast.push(added ? MSG.toastPending : MSG.toastPendingExists)
    }
  }

  function requireAuth(intent: AuthIntent, trigger?: HTMLElement | null): boolean {
    if (user.isLoggedIn) {
      runIntent(intent)
      return true
    }
    currentIntent.value = intent
    triggerElement = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    isOpen.value = true
    return false
  }

  function completeLogin(name: string): void {
    user.login(name)
    const intent = currentIntent.value
    close(false)
    if (intent) {
      window.setTimeout(() => runIntent(intent), 0)
    }
  }

  function close(restoreFocus = true): void {
    isOpen.value = false
    currentIntent.value = null
    if (restoreFocus && triggerElement && document.contains(triggerElement)) {
      triggerElement.focus()
    }
    triggerElement = null
  }

  return {
    isOpen,
    intent: currentIntent,
    requireAuth,
    completeLogin,
    close
  }
}