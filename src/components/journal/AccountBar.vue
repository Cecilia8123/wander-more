<script setup lang="ts">
import { MSG } from '@/constants/messages'
import { useUserStore } from '@/stores/useUserStore'
import { useAuthGate } from '@/composables/useAuthGate'
import WmButton from '@/components/base/WmButton.vue'

const user = useUserStore()
const auth = useAuthGate()
</script>

<template>
  <div class="wm-account" data-tour="journal-account">
    <div class="wm-account__who">
      <p class="wm-account__name">
        {{ user.isLoggedIn ? `${user.nickname} 的手账` : MSG.journalGuest }}
      </p>
      <p class="wm-account__note">{{ MSG.localOnlyNote }}</p>
    </div>
    <div class="wm-account__actions">
      <WmButton v-if="!user.isLoggedIn" size="sm" @click="auth.requireAuth({ type: 'journal' })">
        登录后开始
      </WmButton>
      <WmButton v-else variant="ghost" size="sm" @click="user.logout()">{{ MSG.logout }}</WmButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.wm-account {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wm-sp-2);
  padding: var(--wm-sp-3) var(--wm-sp-4);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
}

.wm-account__name {
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-h3);
  color: var(--wm-ink-strong);
}

.wm-account__note {
  margin-top: 2px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}
</style>