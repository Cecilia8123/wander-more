<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import LoginModal from '@/components/login/LoginModal.vue'
import ToastHost from '@/components/common/ToastHost.vue'
import OnboardingTour from '@/components/common/OnboardingTour.vue'
import ErrorBoundary from '@/components/base/ErrorBoundary.vue'
import EmojiBadge from '@/components/common/EmojiBadge.vue'
import WmIcon from '@/components/base/WmIcon.vue'
import { MSG } from '@/constants/messages'
import { useToast } from '@/composables/useToast'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { useAuthGate } from '@/composables/useAuthGate'
import { useUserStore } from '@/stores/useUserStore'

const tour = ref<InstanceType<typeof OnboardingTour> | null>(null)
const user = useUserStore()
const toast = useToast()
const reduced = useReducedMotion()
const auth = useAuthGate()

user.hydrate()

watch(
  () => user.storageStatus,
  (status) => {
    if (status === 'reset') toast.error(MSG.toastStorageReset)
    if (status === 'degraded') toast.error(user.lastPersistError ?? MSG.toastStorageDegraded)
  },
  { immediate: true }
)

const transitionName = computed(() => (reduced.value ? 'wm-fade-none' : 'wm-fade'))

function openLogin(): void {
  auth.requireAuth({ type: 'journal' })
}

function logout(): void {
  user.logout()
}
</script>

<template>
  <a class="wm-skip-link" href="#main">{{ MSG.skipToMain }}</a>
  <div class="wm-app">
    <header class="wm-header">
      <div class="wm-header__inner">
        <RouterLink class="wm-brand" to="/" :aria-label="MSG.appName">
          <span class="wm-brand__mark" aria-hidden="true">
            <WmIcon name="compass" :size="26" />
          </span>
          <span class="wm-brand__text">
            <span class="wm-brand__name">{{ MSG.appName }}</span>
            <span class="wm-brand__sub">Wander More</span>
          </span>
        </RouterLink>

        <nav class="wm-nav" aria-label="主导航">
          <RouterLink class="wm-nav__link" to="/" data-tour="nav-home">
            <EmojiBadge name="grin" />
            <span>{{ MSG.navHome }}</span>
          </RouterLink>
          <RouterLink class="wm-nav__link" to="/journal" data-tour="nav-journal">
            <EmojiBadge name="hearteyes" />
            <span>{{ MSG.navJournal }}</span>
          </RouterLink>
        </nav>

        <div class="wm-header__account">
          <button v-if="tour?.available" type="button" class="wm-login-entry" aria-haspopup="dialog" @click="tour?.replay($event)">
            使用指南
          </button>
          <template v-if="user.isLoggedIn">
            <span class="wm-app__nickname" :title="user.nickname">{{ user.nickname }}</span>
            <button type="button" class="wm-logout" @click="logout">{{ MSG.logout }}</button>
          </template>
          <button v-else type="button" class="wm-login-entry" data-tour="login" @click="openLogin">
            <WmIcon name="user" :size="18" />
            <span>登录</span>
          </button>
        </div>
      </div>
    </header>

    <p v-if="user.storageStatus === 'degraded'" class="wm-degraded-bar" role="status">
      {{ MSG.toastStorageDegraded }}
    </p>

    <main id="main" class="wm-app__main">
      <ErrorBoundary>
        <RouterView v-slot="{ Component }">
          <Transition :name="transitionName" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </ErrorBoundary>
    </main>

    <footer class="wm-footer">
      <p>{{ MSG.localOnlyNote }}</p>

    </footer>
  </div>

  <LoginModal />
  <ToastHost />
  <OnboardingTour ref="tour" />
</template>

<style scoped lang="scss">
.wm-header {
  position: sticky;
  top: 0;
  z-index: var(--wm-z-header);
  background: rgba(253, 251, 247, 0.92);
  border-bottom: 1.5px dashed var(--wm-line);
  backdrop-filter: none;
}

.wm-header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-3);
  max-width: var(--wm-content-max);
  margin-inline: auto;
  padding: var(--wm-sp-2) var(--wm-sp-4);
  min-height: var(--wm-header-h);
}

.wm-brand {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-2);
  margin-right: auto;
}

.wm-brand__mark {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: var(--wm-r-lg);
  background: var(--wm-tint-accent);
  color: var(--wm-accent-press);
}

.wm-brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.wm-brand__name {
  font-family: var(--wm-font-display);
  font-size: clamp(24px, 1.2rem + 1vw, 32px);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.15;
  color: var(--wm-ink-strong);
}

.wm-brand__sub {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--wm-secondary);
}

.wm-nav {
  display: flex;
  gap: var(--wm-sp-1);
  order: 3;
  width: 100%;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.wm-nav__link {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border-radius: var(--wm-r-pill);
  color: var(--wm-ink);
  font-size: var(--wm-fs-sm);
  white-space: nowrap;
}

.wm-nav__link.router-link-active {
  background: var(--wm-accent);
  color: var(--wm-ink-strong);
  font-weight: 600;
}

.wm-header__account {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-2);
}

.wm-login-entry {
  display: inline-flex;
  min-height: 38px;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-pill);
  background: var(--wm-card);
  color: var(--wm-ink);
  font-size: var(--wm-fs-sm);
}

.wm-login-entry:hover {
  border-color: var(--wm-accent);
  background: var(--wm-tint-accent);
}

.wm-logout {
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wm-footer {
  padding: var(--wm-sp-5) var(--wm-sp-4);
  border-top: 1.5px dashed var(--wm-line);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  text-align: center;
}


.wm-fade-enter-active,
.wm-fade-leave-active {
  transition: opacity 160ms var(--wm-ease);
}

.wm-fade-enter-from,
.wm-fade-leave-to {
  opacity: 0;
}

.wm-fade-none-enter-active,
.wm-fade-none-leave-active {
  transition: none;
}

@include wm-up(tablet) {
  .wm-nav {
    order: 0;
    width: auto;
    overflow: visible;
  }
}
</style>