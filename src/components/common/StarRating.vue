<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    size?: number
    readonly?: boolean
    label?: string
  }>(),
  { size: 18, readonly: true, label: undefined }
)

const clamped = computed(() => {
  const rounded = Math.floor(Number(props.value))
  if (!Number.isFinite(rounded)) return 1
  return Math.min(5, Math.max(1, rounded))
})

const stars = computed(() => [1, 2, 3, 4, 5])
const accessibleName = computed(
  () => props.label ?? `推荐指数 ${clamped.value} 星（满分 5 星）`
)
</script>

<template>
  <span
    class="wm-stars"
    :class="{ 'wm-stars--readonly': readonly }"
    role="img"
    :aria-label="accessibleName"
  >
    <svg
      v-for="index in stars"
      :key="index"
      class="wm-stars__item"
      :class="{ 'is-on': index <= clamped }"
      :width="size"
      :height="size"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"
        :fill="index <= clamped ? 'currentColor' : 'none'"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
    </svg>
  </span>
</template>

<style scoped lang="scss">
.wm-stars {
  display: inline-flex;
  gap: 2px;
  color: var(--wm-star);
}

.wm-stars__item {
  opacity: 0.9;
}

.wm-stars__item:not(.is-on) {
  color: var(--wm-line);
}
</style>