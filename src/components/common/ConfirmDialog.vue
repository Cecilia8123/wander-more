<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useScrollLock } from '@/composables/useScrollLock'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
    danger?: boolean
  }>(),
  { description: '', confirmLabel: '确定', cancelLabel: '取消', danger: false }
)

const emit = defineEmits<{ confirm: []; cancel: [] }>()

const panelRef = ref<HTMLElement | null>(null)
const openRef = ref(false)
const trap = useFocusTrap(panelRef, openRef)

watch(
  () => props.open,
  async (value) => {
    openRef.value = value
    if (value) {
      await nextTick()
      trap.focusFirst()
    } else {
      trap.restoreFocus()
    }
  },
  { immediate: true }
)

useScrollLock(openRef)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('cancel')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="wm-confirm">
      <div v-if="open" class="wm-confirm" @click.self="emit('cancel')">
        <section
          ref="panelRef"
          class="wm-confirm__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          @keydown="onKeydown"
        >
          <h2 class="wm-confirm__title">{{ title }}</h2>
          <p v-if="description" class="wm-confirm__desc">{{ description }}</p>
          <div class="wm-confirm__actions">
            <button type="button" class="wm-btn wm-btn--ghost wm-btn--sm" @click="emit('cancel')">
              {{ cancelLabel }}
            </button>
            <button
              type="button"
              class="wm-btn wm-btn--sm"
              :class="danger ? 'wm-btn--danger' : 'wm-btn--primary'"
              @click="emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.wm-confirm {
  position: fixed;
  inset: 0;
  z-index: var(--wm-z-modal);
  display: grid;
  place-items: center;
  padding: var(--wm-sp-4);
  background: var(--wm-overlay);
}

.wm-confirm__panel {
  width: min(420px, 100%);
  padding: var(--wm-sp-5);
  border-radius: var(--wm-r-lg);
  background: var(--wm-card);
  box-shadow: var(--wm-shadow-modal);
}

.wm-confirm__title {
  font-size: var(--wm-fs-h3);
}

.wm-confirm__desc {
  margin-top: var(--wm-sp-2);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-confirm__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--wm-sp-2);
  margin-top: var(--wm-sp-5);
}

.wm-confirm-enter-active,
.wm-confirm-leave-active {
  transition: opacity 160ms var(--wm-ease);
}

.wm-confirm-enter-from,
.wm-confirm-leave-to {
  opacity: 0;
}
</style>