<script setup lang="ts">
import { computed } from 'vue'
import type { MapPinModel } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    pin: MapPinModel
    variant?: 'city' | 'spot-drop'
    count?: number
    showThumbnail?: boolean
    highlight?: boolean
    delay?: number
  }>(),
  { variant: 'city', count: 1, showThumbnail: false, highlight: false, delay: 0 }
)

const emit = defineEmits<{
  select: [pin: MapPinModel]
  hover: [pin: MapPinModel | null]
}>()

const isCluster = computed(() => props.count > 1)
const isFree = computed(() => props.pin.needTicket === false)
const label = computed(() => {
  const base = props.pin.accessibleName || props.pin.label
  return isCluster.value ? `${base}，附近共 ${props.count} 个景点，点击查看` : base
})

const style = computed(() => ({
  left: `${props.pin.position.x}%`,
  top: `${props.pin.position.y}%`,
  '--wm-pin-delay': `${props.delay}ms`
}))

function onSelect(): void {
  emit('select', props.pin)
}
</script>

<template>
  <div
    class="wm-pin"
    :class="[
      `wm-pin--${variant}`,
      {
        'wm-pin--free': isFree,
        'wm-pin--paid': !isFree,
        'wm-pin--highlight': highlight,
        'wm-pin--cluster': isCluster
      }
    ]"
    :style="style"
  >
    <button
      type="button"
      class="wm-pin__hit"
      :aria-label="label"
      @click="onSelect"
      @mouseenter="emit('hover', pin)"
      @mouseleave="emit('hover', null)"
      @focus="emit('hover', pin)"
      @blur="emit('hover', null)"
    >
      <template v-if="variant === 'spot-drop'">
        <span v-if="showThumbnail && pin.thumb && !isCluster" class="wm-pin__thumb" aria-hidden="true">
          <img :src="pin.thumb" alt="" loading="lazy" decoding="async" />
        </span>
        <span class="wm-pin__drop" aria-hidden="true">
          <span v-if="isCluster" class="wm-pin__count">+{{ count - 1 }}</span>
        </span>
      </template>
      <span v-else-if="showThumbnail && pin.thumb" class="wm-pin__city-thumb" aria-hidden="true">
        <img :src="pin.thumb" alt="" loading="lazy" decoding="async" />
      </span>
      <span v-else class="wm-pin__dot" aria-hidden="true" />
      <span class="wm-pin__label">{{ pin.label }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.wm-pin {
  position: absolute;
  z-index: var(--wm-z-pin);
  animation: wm-pin-in 200ms var(--wm-ease) both;
  animation-delay: var(--wm-pin-delay, 0ms);
}

.wm-pin__hit {
  position: relative;
  display: grid;
  min-width: var(--wm-hit);
  min-height: var(--wm-hit);
  place-items: center;
  padding: 0;
}

.wm-pin--spot-drop .wm-pin__hit {
  transform: translate(-50%, -100%);
}

.wm-pin--city .wm-pin__hit {
  transform: translate(-50%, -50%);
}

.wm-pin__dot {
  display: block;
  width: 22px;
  height: 22px;
  border: 2px solid var(--wm-card);
  border-radius: 50%;
  background: var(--wm-accent);
  box-shadow: 0 2px 6px rgba(62, 58, 54, 0.28);
  transition: transform var(--wm-dur-fast) var(--wm-ease);
}

.wm-pin__city-thumb {
  display: block;
  width: 46px;
  height: 46px;
  overflow: hidden;
  border: 2.5px solid var(--wm-card);
  border-radius: 50%;
  background: var(--wm-tint-line);
  box-shadow: 0 3px 8px rgba(62, 58, 54, 0.3);
  transition: transform var(--wm-dur-fast) var(--wm-ease);
}

.wm-pin__city-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wm-pin__drop {
  position: relative;
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 2px solid var(--wm-card);
  border-radius: 50% 50% 50% 0;
  background: var(--wm-red);
  box-shadow: 0 2px 6px rgba(62, 58, 54, 0.28);
  transform: rotate(-45deg);
  transition: transform var(--wm-dur-fast) var(--wm-ease);
}

.wm-pin--free .wm-pin__drop {
  background: var(--wm-teal);
}

.wm-pin__count {
  color: var(--wm-card);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  transform: rotate(45deg);
}

.wm-pin__thumb {
  position: absolute;
  bottom: 30px;
  left: 50%;
  width: 48px;
  height: 48px;
  overflow: hidden;
  border: 2px solid var(--wm-card);
  border-radius: 50%;
  background: var(--wm-tint-line);
  box-shadow: var(--wm-shadow-card);
  transform: translateX(-50%);
}

.wm-pin__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wm-pin__label {
  position: absolute;
  top: calc(100% + 2px);
  left: 50%;
  padding: 1px 8px;
  border-radius: var(--wm-r-pill);
  background: rgba(255, 254, 251, 0.94);
  color: var(--wm-ink);
  font-family: var(--wm-font-display);
  font-size: 12px;
  line-height: 1.5;
  white-space: nowrap;
  transform: translateX(-50%);
  box-shadow: 0 1px 3px rgba(62, 58, 54, 0.12);
}


.wm-pin--spot-drop .wm-pin__label {
  top: auto;
  bottom: calc(100% + 2px);
}

.wm-pin--highlight .wm-pin__drop,
.wm-pin--highlight .wm-pin__dot {
  box-shadow: 0 0 0 6px rgba(232, 135, 74, 0.28);
}

@media (hover: hover) and (pointer: fine) {
  .wm-pin__hit:hover .wm-pin__dot {
    transform: scale(1.12);
  }

  .wm-pin__hit:hover .wm-pin__drop {
    transform: rotate(-45deg) scale(1.1);
  }

  .wm-pin__hit:hover .wm-pin__thumb {
    transform: translateX(-50%) scale(1.06);
  }

  .wm-pin__hit:hover .wm-pin__city-thumb {
    transform: scale(1.08);
  }
}

.wm-pin__hit:active .wm-pin__dot {
  transform: scale(0.96);
}

.wm-pin__hit:active .wm-pin__drop {
  transform: rotate(-45deg) scale(0.96);
}

.wm-pin__hit:active .wm-pin__city-thumb {
  transform: scale(0.96);
}

@keyframes wm-pin-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 767px) {
  .wm-pin__label {
    font-size: 11px;
    padding: 1px 6px;
  }

  .wm-pin__thumb {
    width: 40px;
    height: 40px;
    bottom: 26px;
  }

  .wm-pin__city-thumb {
    width: 40px;
    height: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wm-pin {
    animation: none;
  }
}
</style>