<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const toast = useToast()
</script>

<template>
  <div class="wm-toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="wm-toast">
      <div
        v-for="item in toast.items.value"
        :key="item.id"
        class="wm-toast"
        :class="`wm-toast--${item.tone}`"
        role="status"
      >
        <span class="wm-toast__text">{{ item.message }}</span>
        <button type="button" class="wm-toast__close" aria-label="关闭提示" @click="toast.dismiss(item.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped lang="scss">
.wm-toast-host {
  position: fixed;
  right: var(--wm-sp-4);
  bottom: calc(var(--wm-sp-5) + env(safe-area-inset-bottom, 0px));
  left: var(--wm-sp-4);
  z-index: var(--wm-z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--wm-sp-2);
  pointer-events: none;
}

.wm-toast {
  display: flex;
  align-items: flex-start;
  gap: var(--wm-sp-2);
  max-width: 420px;
  margin-inline: auto;
  padding: 10px 14px;
  border-radius: var(--wm-r-md);
  background: var(--wm-ink-strong);
  color: var(--wm-paper);
  box-shadow: var(--wm-shadow-lift);
  font-size: var(--wm-fs-sm);
  pointer-events: auto;
}

.wm-toast--success {
  background: var(--wm-teal-deep);
}

.wm-toast--error {
  background: var(--wm-red-deep);
}

.wm-toast__text {
  flex: 1;
}

.wm-toast__close {
  color: inherit;
  font-size: 18px;
  line-height: 1;
  opacity: 0.75;
}

.wm-toast-enter-active,
.wm-toast-leave-active {
  transition: opacity 160ms var(--wm-ease), transform 160ms var(--wm-ease);
}

.wm-toast-enter-from,
.wm-toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>