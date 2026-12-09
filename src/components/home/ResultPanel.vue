<script setup lang="ts">
import { computed } from 'vue'
import SpotCard from '@/components/common/SpotCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { MSG } from '@/constants/messages'
import type { SearchHit } from '@/composables/useSpotSearch'

const props = defineProps<{
  hits: readonly SearchHit[]
  keyword: string
  tagCount: number
}>()

const emit = defineEmits<{ clear: [] }>()

const isEmpty = computed(() => props.hits.length === 0)
const tooManyFilters = computed(() => props.tagCount > 1)
const countText = computed(() => MSG.searchResultPrefix.replace('{n}', String(props.hits.length)))
</script>

<template>
  <section class="wm-result" aria-labelledby="wm-result-title">
    <header class="wm-result__head">
      <h2 id="wm-result-title" class="wm-result__title">
        {{ countText }}
      </h2>
      <button type="button" class="wm-result__clear" @click="emit('clear')">
        {{ MSG.searchClear }}
      </button>
    </header>

    <EmptyState
      v-if="isEmpty"
      icon="search"
      :title="tooManyFilters ? MSG.searchTooManyFilters : MSG.searchEmpty"
      :description="tooManyFilters ? MSG.emptyHot : '试试更短的关键词，或者换一个标签'"
      :action-label="MSG.wishEmptyAction"
      to="/"
    />

    <div v-else class="wm-result__grid">
      <SpotCard
        v-for="hit in hits"
        :key="hit.spot.id"
        :spot="hit.spot"
        :city-name="hit.city?.name ?? ''"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.wm-result {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-result__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wm-sp-2);
}

.wm-result__title {
  font-size: var(--wm-fs-h3);
}

.wm-result__clear {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wm-result__grid {
  display: grid;
  gap: var(--wm-sp-4);
}

@include wm-up(tablet) {
  .wm-result__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@include wm-up(desktop) {
  .wm-result__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>