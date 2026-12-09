<script setup lang="ts">
import SpotCard from '@/components/common/SpotCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { MSG } from '@/constants/messages'
import { useUserStore } from '@/stores/useUserStore'

const user = useUserStore()

function unfavorite(id: string): void {
  user.removeFavorite(id)
}
</script>

<template>
  <section class="wm-wish" aria-label="想去清单" data-tour="journal-wish">
    <header class="wm-wish__head">
      <h2 class="wm-wish__title">{{ MSG.tabWish }}</h2>
      <p class="wm-wish__count">{{ MSG.wishCount.replace('{n}', String(user.favoriteCount)) }}</p>
    </header>

    <EmptyState
      v-if="user.favoriteSpots.length === 0"
      icon="heart"
      :title="MSG.wishEmpty"
      description="在景点页收藏的经典会收录到这里"
      :action-label="MSG.wishEmptyAction"
      to="/"
    />

    <ul v-else class="wm-wish__grid">
      <li v-for="spot in user.favoriteSpots" :key="spot.id">
        <SpotCard
          :spot="spot"
          show-favorite
          :favorited="true"
          @favorite="unfavorite"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.wm-wish {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-wish__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wm-sp-2);
}

.wm-wish__title {
  font-size: var(--wm-fs-h2);
}

.wm-wish__count {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-wish__grid {
  display: grid;
  gap: var(--wm-sp-4);
}

@include wm-up(tablet) {
  .wm-wish__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@include wm-up(desktop) {
  .wm-wish__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>