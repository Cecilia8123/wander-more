<script setup lang="ts">
import { MSG } from '@/constants/messages'

defineProps<{
  message?: string
}>()

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="wm-data-error" role="alert">
    <p class="wm-data-error__title">{{ MSG.loadError }}</p>
    <p class="wm-data-error__hint">{{ message || MSG.dataErrorHint }}</p>
    <button type="button" class="wm-btn wm-btn--ghost wm-btn--sm" @click="emit('retry')">
      {{ MSG.retry }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.wm-data-error {
  display: grid;
  justify-items: center;
  gap: var(--wm-sp-2);
  padding: var(--wm-sp-6) var(--wm-sp-4);
  border: 1.5px dashed var(--wm-red);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  text-align: center;
}

.wm-data-error__title {
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-h3);
  color: var(--wm-ink-strong);
}

.wm-data-error__hint {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}
</style>