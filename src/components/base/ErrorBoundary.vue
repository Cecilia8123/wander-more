<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import { MSG } from '@/constants/messages'

const hasError = ref(false)
const message = ref('')

onErrorCaptured((error) => {
  hasError.value = true
  message.value = error instanceof Error ? error.message : String(error)
  if (import.meta.env.DEV) console.error(error)
  return false
})

function retry(): void {
  hasError.value = false
  message.value = ''
}
</script>

<template>
  <div v-if="hasError" class="wm-error" role="alert">
    <p class="wm-error__title">{{ MSG.errorBoundary }}</p>

    <button type="button" class="wm-btn wm-btn--ghost wm-btn--sm" @click="retry">
      {{ MSG.errorBoundaryRetry }}
    </button>
  </div>
  <slot v-else />
</template>

<style scoped lang="scss">
.wm-error {
  max-width: 560px;
  margin: var(--wm-sp-7) auto;
  padding: var(--wm-sp-5);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  text-align: center;
}

.wm-error__title {
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-h3);
  color: var(--wm-ink-strong);
}

.wm-error__detail {
  margin: var(--wm-sp-2) 0 var(--wm-sp-4);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}
</style>