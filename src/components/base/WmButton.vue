<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'danger'
    size?: 'md' | 'sm'
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
    block?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    block: false
  }
)
</script>

<template>
  <button
    :type="type"
    class="wm-btn"
    :class="[`wm-btn--${variant}`, size === 'sm' ? 'wm-btn--sm' : '', block ? 'wm-btn--block' : '']"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span v-if="loading" class="wm-btn__dot" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped lang="scss">
.wm-btn--block {
  width: 100%;
}

.wm-btn__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: wm-pulse 900ms var(--wm-ease) infinite alternate;
}

@keyframes wm-pulse {
  from {
    opacity: 0.35;
    transform: scale(0.75);
  }
  to {
    opacity: 1;
    transform: scale(1.15);
  }
}
</style>