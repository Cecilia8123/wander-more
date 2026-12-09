<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import PolaroidImg from '@/components/common/PolaroidImg.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { MSG } from '@/constants/messages'
import { hashString } from '@/services/text'
import { useUserStore } from '@/stores/useUserStore'

const user = useUserStore()

const items = computed(() =>
  user.visitSpots.map((spot) => ({
    spot,
    tilt: ((hashString(spot.id) % 7) - 3) * 1
  }))
)
</script>

<template>
  <section class="wm-visit" aria-label="浏览记录">
    <header class="wm-visit__head">
      <h2 class="wm-visit__title">{{ MSG.tabVisit }}</h2>
      <p class="wm-visit__count">{{ MSG.visitCount.replace('{n}', String(user.visitCount)) }}</p>
    </header>

    <EmptyState
      v-if="items.length === 0"
      icon="pin"
      :title="MSG.visitEmpty"
      description="打开任意景点详情，浏览过的景点会自动记在这里"
      :action-label="MSG.visitEmptyAction"
      to="/"
    />

    <ul v-else class="wm-visit__wall">
      <li v-for="item in items" :key="item.spot.id" class="wm-visit__item">
        <RouterLink
          class="wm-visit__link"
          :to="{ name: 'spot', params: { cityId: item.spot.cityId, spotId: item.spot.id } }"
          :aria-label="`${item.spot.name}，已浏览`"
        >
          <PolaroidImg
            :src="item.spot.img"
            :alt="`${item.spot.name}浏览照片`"
            :ratio="1"
            :tilt="item.tilt"
            :caption="item.spot.name"
          />
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.wm-visit {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-visit__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wm-sp-2);
}

.wm-visit__title {
  font-size: var(--wm-fs-h2);
}

.wm-visit__count {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-visit__wall {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wm-sp-4);
  padding: var(--wm-sp-2);
}

.wm-visit__link {
  display: block;
}

.wm-visit__link:focus-visible :deep(.wm-polaroid) {
  outline: 2px solid var(--wm-focus);
  outline-offset: 3px;
}

@include wm-up(tablet) {
  .wm-visit__wall {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@include wm-up(desktop) {
  .wm-visit__wall {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>