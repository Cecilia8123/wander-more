<script setup lang="ts">
import { RouterLink } from 'vue-router'
import WmIcon from '@/components/base/WmIcon.vue'

withDefaults(
  defineProps<{
    title: string
    description?: string
    actionLabel?: string
    to?: string | Record<string, unknown>
    icon?: 'pin' | 'heart' | 'search' | 'info' | 'calendar' | 'compass'
  }>(),
  { description: '', actionLabel: '', to: undefined, icon: 'pin' }
)
</script>

<template>
  <div class="wm-empty">
    <div class="wm-empty__art" aria-hidden="true">
      <span class="wm-tape wm-tape--teal" />
      <WmIcon :name="icon" :size="36" />
    </div>
    <p class="wm-empty__title">{{ title }}</p>
    <p v-if="description" class="wm-empty__desc">{{ description }}</p>
    <RouterLink v-if="actionLabel && to" class="wm-btn wm-btn--ghost wm-btn--sm" :to="to">
      {{ actionLabel }}
    </RouterLink>
  </div>
</template>

<style scoped lang="scss">
.wm-empty {
  display: grid;
  justify-items: center;
  gap: var(--wm-sp-2);
  padding: var(--wm-sp-6) var(--wm-sp-4);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  text-align: center;
}

.wm-empty__art {
  position: relative;
  display: grid;
  width: 88px;
  height: 88px;
  place-items: center;
  border-radius: 50%;
  background: var(--wm-tint-accent);
  color: var(--wm-accent-press);
}

.wm-empty__art .wm-tape {
  top: -10px;
  left: 6px;
  width: 56px;
  height: 18px;
}

.wm-empty__title {
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-h3);
  color: var(--wm-ink-strong);
}

.wm-empty__desc {
  max-width: 36ch;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-empty .wm-btn {
  margin-top: var(--wm-sp-2);
}
</style>