<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset } from '@/services/assets'

type EmojiName = 'smile' | 'hearts' | 'party' | 'grin' | 'hearteyes' | 'winking'

const props = defineProps<{ name: EmojiName }>()

const src = computed(() => resolveAsset(`assets/img/emoji/${props.name}.png`))
</script>

<template>
  <img
    class="wm-emoji"
    :src="src"
    alt=""
    aria-hidden="true"
    draggable="false"
    decoding="async"
  />
</template>

<style scoped lang="scss">
.wm-emoji {
  display: inline-block;
  flex: none;
  width: 1.1em;
  height: 1.1em;
  vertical-align: -0.12em;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}
</style>