<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import LoginForm from './LoginForm.vue'
import EmojiBadge from '@/components/common/EmojiBadge.vue'
import { MSG } from '@/constants/messages'
import { useAuthGate } from '@/composables/useAuthGate'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useScrollLock } from '@/composables/useScrollLock'

const auth = useAuthGate()
const { isOpen, close, completeLogin, intent } = auth

const panelRef = ref<HTMLElement | null>(null)
const trap = useFocusTrap(panelRef, isOpen)
useScrollLock(isOpen)

watch(
  isOpen,
  async (open) => {
    if (open) {
      await nextTick()
      trap.focusFirst()
    } else {
      trap.restoreFocus()
    }
  },
  { flush: 'post' }
)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    event.stopPropagation()
    close()
  }
}

function onSubmit(name: string): void {
  completeLogin(name)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="wm-modal">
      <div
        v-if="isOpen"
        class="wm-modal"
        @click.self="close()"
        @keydown="onKeydown"
      >
        <section
          ref="panelRef"
          class="wm-modal__panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-title"
        >
          <span class="wm-modal__tape wm-tape" aria-hidden="true" />
          <button type="button" class="wm-modal__close" aria-label="关闭登录" @click="close()">
            ×
          </button>
          <header class="wm-modal__head">
            <h2 id="login-title" class="wm-modal__title">
              <span>{{ MSG.loginTitle }}</span>
              <EmojiBadge name="winking" />
            </h2>
            <p class="wm-modal__sub">
              {{ intent?.type === 'favorite' ? '登录后就能把喜欢的景点收进清单' : MSG.loginSubtitle }}
            </p>
          </header>
          <LoginForm @submit="onSubmit" @cancel="close()" />
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.wm-modal {
  position: fixed;
  inset: 0;
  z-index: var(--wm-z-modal);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: var(--wm-sp-4);
  padding-bottom: calc(var(--wm-sp-4) + env(safe-area-inset-bottom, 0px));
  background: var(--wm-overlay);
}

.wm-modal__panel {
  position: relative;
  width: 100%;
  max-height: 78vh;
  overflow-y: auto;
  padding: var(--wm-sp-5);
  padding-top: var(--wm-sp-6);
  border-radius: var(--wm-r-lg);
  background: var(--wm-card);
  box-shadow: var(--wm-shadow-modal);
}

.wm-modal__tape {
  top: -10px;
  left: 50%;
  margin-left: -40px;
  transform: translateX(0) rotate(-3deg);
}

.wm-modal__close {
  position: absolute;
  top: var(--wm-sp-2);
  right: var(--wm-sp-2);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: var(--wm-secondary);
  font-size: 22px;
  line-height: 1;
}

.wm-modal__head {
  margin-bottom: var(--wm-sp-4);
}

.wm-modal__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--wm-fs-h2);
}

.wm-modal__sub {
  margin-top: var(--wm-sp-1);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-modal-enter-active,
.wm-modal-leave-active {
  transition: opacity 200ms var(--wm-ease);
}

.wm-modal-enter-active .wm-modal__panel,
.wm-modal-leave-active .wm-modal__panel {
  transition: transform 260ms var(--wm-ease);
}

.wm-modal-enter-from,
.wm-modal-leave-to {
  opacity: 0;
}

.wm-modal-enter-from .wm-modal__panel,
.wm-modal-leave-to .wm-modal__panel {
  transform: translateY(24px);
}

@include wm-up(tablet) {
  .wm-modal {
    align-items: center;
  }

  .wm-modal__panel {
    max-width: 460px;
    max-height: 88vh;
    padding: var(--wm-sp-6);
  }
}

@media (prefers-reduced-motion: reduce) {
  .wm-modal-enter-active .wm-modal__panel,
  .wm-modal-leave-active .wm-modal__panel {
    transition: none;
  }
}
</style>