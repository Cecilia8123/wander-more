<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import MapPin from './MapPin.vue'
import { usePinLayout } from '@/composables/usePinLayout'
import { MSG } from '@/constants/messages'
import type { MapPinModel } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    src: string
    aspectRatio: number
    alt?: string
    pins?: readonly MapPinModel[]
    variant?: 'city' | 'spot-drop'
    loading?: 'eager' | 'lazy'
    showThumbnails?: boolean
    pinMinGap?: number
    minHeight?: string
  }>(),
  {
    alt: '手绘地图',
    pins: () => [],
    variant: 'city',
    loading: 'lazy',
    showThumbnails: true,
    pinMinGap: 44,
    minHeight: '0px'
  }
)

const emit = defineEmits<{
  'pin-select': [pin: MapPinModel]
  'pin-hover': [pin: MapPinModel | null]
  ready: []
  'retry-image': []
}>()

const frameRef = ref<HTMLElement | null>(null)
const status = ref<'loading' | 'ready' | 'error'>(props.src ? 'loading' : 'error')
const size = ref({ width: 0, height: 0 })

const gap = computed(() => props.pinMinGap)
const layoutEnabled = computed(() => props.variant === 'spot-drop' && props.pins.length > 3)
const { items } = usePinLayout(computed(() => props.pins), size, gap, layoutEnabled)

let observer: ResizeObserver | null = null

function measure(): void {
  const el = frameRef.value
  if (!el) return
  size.value = { width: el.clientWidth, height: el.clientHeight }
}

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && frameRef.value) {
    observer = new ResizeObserver(() => measure())
    observer.observe(frameRef.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

function onImageLoad(): void {
  status.value = 'ready'
  emit('ready')
}

function onImageError(): void {
  status.value = 'error'
}

function retry(): void {
  status.value = 'loading'
  emit('retry-image')
}

function onPinHover(pin: MapPinModel | null): void {
  emit('pin-hover', pin)
}

defineExpose({ measure })
</script>

<template>
  <div class="wm-map" :class="`wm-map--${variant}`">
    <div class="wm-map__viewport" :style="{ '--wm-map-min-h': minHeight }">
      <div ref="frameRef" class="wm-map__frame" :style="{ '--map-ratio': aspectRatio }">
        <img
          v-if="src"
          class="wm-map__img"
          :class="{ 'is-ready': status === 'ready' }"
          :src="src"
          :alt="alt"
          :loading="loading"
          :fetchpriority="loading === 'eager' ? 'high' : 'auto'"
          decoding="async"
          @load="onImageLoad"
          @error="onImageError"
        />

        <div v-if="status === 'loading'" class="wm-map__skeleton" aria-hidden="true">
          <span>{{ MSG.loadingMap }}</span>
        </div>

        <div v-else-if="status === 'error'" class="wm-map__fallback" role="img" :aria-label="MSG.mapError">
          <svg viewBox="0 0 1200 800" aria-hidden="true" focusable="false">
            <rect width="1200" height="800" fill="var(--wm-tint-line)" />
            <path
              d="M180 420c90-140 260-150 380-60 90 66 190 40 250 90 70 60 40 180-80 210-150 36-330 20-460-70-70-48-100-110-90-170z"
              fill="var(--wm-card)"
              stroke="var(--wm-line)"
              stroke-dasharray="12 14"
              stroke-width="4"
            />
          </svg>
          <div class="wm-map__fallback-actions">
            <p>{{ MSG.mapError }}</p>
            <button type="button" class="wm-btn wm-btn--ghost wm-btn--sm" @click="retry">
              {{ MSG.retry }}
            </button>
          </div>
        </div>

        <div class="wm-map__pins">
          <MapPin
            v-for="(item, index) in items"
            :key="item.pin.id"
            :pin="item.pin"
            :variant="variant"
            :count="item.count"
            :show-thumbnail="showThumbnails && item.count === 1"
            :delay="Math.min(index, 12) * 30"
            @select="emit('pin-select', item.pin)"
            @hover="onPinHover"
          />
        </div>

        <slot name="overlay" />
      </div>
    </div>

    <slot name="fallback" />
  </div>
</template>

<style scoped lang="scss">
.wm-map {
  position: relative;
  z-index: var(--wm-z-map);
}

.wm-map__viewport {
  overflow: hidden;
  border-radius: var(--wm-r-md);
}

.wm-map__frame {
  position: relative;
  width: max(100%, calc(var(--wm-map-min-h, 0px) * var(--map-ratio)));
  margin-inline: auto;
  background: var(--wm-paper);
  aspect-ratio: var(--map-ratio);
}

.wm-map__img {
  width: 100%;
  height: 100%;
  object-fit: fill;
  opacity: 0;
  transition: opacity 220ms var(--wm-ease);
}

.wm-map__img.is-ready {
  opacity: 1;
}

.wm-map__skeleton {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: var(--wm-tint-line);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-map__fallback {
  position: absolute;
  inset: 0;
}

.wm-map__fallback svg {
  width: 100%;
  height: 100%;
}

.wm-map__fallback-actions {
  position: absolute;
  inset: auto 0 12%;
  display: grid;
  justify-items: center;
  gap: var(--wm-sp-2);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-map__pins {
  position: absolute;
  inset: 0;
  z-index: var(--wm-z-pin);
  pointer-events: none;
}

.wm-map__pins > * {
  pointer-events: auto;
}
</style>