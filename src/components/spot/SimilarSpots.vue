<script setup lang="ts">
import SpotCard from '@/components/common/SpotCard.vue'
import type { SpotItem } from '@/types/domain'

defineProps<{
  spots: readonly SpotItem[]
}>()
</script>

<template>
  <section class="wm-similar" aria-labelledby="wm-similar-title" data-tour="spot-similar">
    <h2 id="wm-similar-title" class="wm-similar__title">同城还可以去</h2>
    <ul class="wm-similar__list">
      <li v-for="spot in spots" :key="spot.id">
        <SpotCard :spot="spot" compact />
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.wm-similar {
  display: grid;
  gap: var(--wm-sp-2);
  max-width: min(600px, 100%);
  margin-inline: auto;
  width: 100%;
}

.wm-similar__title {
  font-size: var(--wm-fs-h3);
}

.wm-similar__list {
  display: grid;
  gap: var(--wm-sp-2);
}

@include wm-up(tablet) {
  .wm-similar__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>