<script setup lang="ts">
import type { SpotTag } from '@/types/domain'

withDefaults(
  defineProps<{
    tag: SpotTag | string
    pressed?: boolean
    size?: 'sm' | 'md'
    interactive?: boolean
  }>(),
  { pressed: false, size: 'md', interactive: false }
)

const emit = defineEmits<{ toggle: [tag: string] }>()
</script>

<template>
  <button
    v-if="interactive"
    type="button"
    class="wm-tag"
    :class="size === 'sm' ? 'wm-tag--sm' : ''"
    :aria-pressed="pressed ? 'true' : 'false'"
    @click="emit('toggle', tag)"
  >
    {{ tag }}
  </button>
  <span v-else class="wm-tag" :class="[size === 'sm' ? 'wm-tag--sm' : '', pressed ? 'wm-tag--active' : '']">
    {{ tag }}
  </span>
</template>