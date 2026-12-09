<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    ratio?: number
    tilt?: number
    caption?: string
    eager?: boolean
  }>(),
  { ratio: 4 / 3, tilt: -1.5, caption: '', eager: false }
)

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  }
)

function onError(): void {
  failed.value = true
}
</script>

<template>
  <figure class="wm-polaroid" :style="{ '--wm-ratio': ratio, '--wm-tilt': `${tilt}deg` }">
    <div class="wm-polaroid__frame">
      <img
        v-if="src && !failed"
        :src="src"
        :alt="alt"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : 'auto'"
        decoding="async"
        @error="onError"
      />
      <div v-else class="wm-polaroid__fallback" role="img" :aria-label="alt">
        <svg viewBox="0 0 120 90" aria-hidden="true" focusable="false">
          <rect width="120" height="90" fill="var(--wm-tint-line)" />
          <path d="M10 70l26-30 18 20 16-14 30 32z" fill="var(--wm-line)" opacity="0.8" />
          <circle cx="88" cy="24" r="8" fill="var(--wm-yellow)" opacity="0.8" />
        </svg>
      </div>
    </div>
    <figcaption v-if="caption" class="wm-polaroid__caption">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped lang="scss">
.wm-polaroid__fallback {
  position: absolute;
  inset: 0;
}

.wm-polaroid__fallback svg {
  width: 100%;
  height: 100%;
}
</style>