<script setup lang="ts">
export type IconName =
  | 'compass'
  | 'user'
  | 'star'
  | 'heart'
  | 'ticket'
  | 'clock'
  | 'arrow-left'
  | 'search'
  | 'close'
  | 'plus'
  | 'trash'
  | 'share'
  | 'calendar'
  | 'pin'
  | 'check'
  | 'info'
  | 'chevron-down'

withDefaults(
  defineProps<{
    name: IconName
    size?: number
    label?: string
  }>(),
  { size: 20, label: undefined }
)
</script>

<template>
  <svg
    class="wm-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    :aria-hidden="label ? undefined : 'true'"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    focusable="false"
  >
    <template v-if="name === 'compass'">
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </template>
    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1.4-3.6 4-5.4 7-5.4s5.6 1.8 7 5.4" />
    </template>
    <template v-else-if="name === 'star'">
      <path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z" />
    </template>
    <template v-else-if="name === 'heart'">
      <path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z" />
    </template>
    <template v-else-if="name === 'ticket'">
      <path d="M4 8a2 2 0 002-2h12a2 2 0 002 2v3a2 2 0 000 4v3a2 2 0 00-2 2H6a2 2 0 00-2-2v-3a2 2 0 000-4z" />
      <path d="M12 8v8" stroke-dasharray="2 3" />
    </template>
    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </template>
    <template v-else-if="name === 'arrow-left'">
      <path d="M14.5 5L7.5 12l7 7" />
      <path d="M8 12h11" />
    </template>
    <template v-else-if="name === 'search'">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </template>
    <template v-else-if="name === 'close'">
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </template>
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </template>
    <template v-else-if="name === 'trash'">
      <path d="M4.5 7h15" />
      <path d="M9 7V5h6v2" />
      <path d="M6.5 7l1 12h9l1-12" />
      <path d="M10 11v5M14 11v5" />
    </template>
    <template v-else-if="name === 'share'">
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="17" cy="6.5" r="2.5" />
      <circle cx="17" cy="17.5" r="2.5" />
      <path d="M8.2 10.8l6.6-3.4M8.2 13.2l6.6 3.4" />
    </template>
    <template v-else-if="name === 'calendar'">
      <rect x="4" y="6" width="16" height="14" rx="2.5" />
      <path d="M8 4v4M16 4v4M4 11h16" />
    </template>
    <template v-else-if="name === 'pin'">
      <path d="M12 21s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z" />
      <circle cx="12" cy="11" r="2.2" />
    </template>
    <template v-else-if="name === 'check'">
      <path d="M5 12.5l4.5 4.5L19 7" />
    </template>
    <template v-else-if="name === 'info'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </template>
    <template v-else-if="name === 'chevron-down'">
      <path d="M6 9.5l6 6 6-6" />
    </template>
  </svg>
</template>

<style scoped lang="scss">
.wm-icon {
  display: block;
  flex: none;
}
</style>