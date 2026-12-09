<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import MapCanvas from '@/components/map/MapCanvas.vue'
import MapLegend from '@/components/map/MapLegend.vue'
import SpotCard from '@/components/common/SpotCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import DataErrorBlock from '@/components/common/DataErrorBlock.vue'
import EmojiBadge from '@/components/common/EmojiBadge.vue'
import WmIcon from '@/components/base/WmIcon.vue'

import { MSG } from '@/constants/messages'
import { useDataStore } from '@/stores/useDataStore'
import { useSortedSpots } from '@/composables/useSortedSpots'
import type { CitySortKey, MapPinModel, SpotItem } from '@/types/domain'

const route = useRoute()
const data = useDataStore()

const cityId = computed(() => (typeof route.params.cityId === 'string' ? route.params.cityId : ''))
const city = computed(() => data.cityById(cityId.value))
const sortKey = ref<CitySortKey>('star-desc')
const hoveredSpotId = ref<string | null>(null)
const highlightedSpotId = ref<string | null>(null)
const listRef = ref<HTMLElement | null>(null)
let highlightTimer: number | undefined

const spots = computed<readonly SpotItem[]>(() => city.value?.spotList ?? [])
const sorted = useSortedSpots(spots, sortKey)

const pins = computed<MapPinModel[]>(() =>
  spots.value.map((spot) => ({
    id: spot.id,
    label: spot.name,
    accessibleName: `${spot.name}，推荐 ${spot.star} 星，${spot.needTicket ? '需购票' : '免费'}`,
    position: spot.position,
    variant: 'spot-drop',
    star: spot.star,
    needTicket: spot.needTicket,
    thumb: spot.miniImg
  }))
)

const legendCount = computed(() => ({
  win: spots.value.filter((spot) => !spot.needTicket).length,
  pay: spots.value.filter((spot) => spot.needTicket).length
}))

watch(
  cityId,
  () => {
    if (!data.isReady) void data.load()
    sortKey.value = 'star-desc'
    highlightedSpotId.value = null
  },
  { immediate: true }
)

function onPinSelect(pin: MapPinModel): void {
  highlightedSpotId.value = pin.id
  const target = listRef.value?.querySelector<HTMLElement>(`[data-spot-id="${pin.id}"]`)
  if (target) {
    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }
  if (highlightTimer) window.clearTimeout(highlightTimer)
  highlightTimer = window.setTimeout(() => {
    highlightedSpotId.value = null
  }, 2000)
}

function onHoverCard(id: string | null): void {
  hoveredSpotId.value = id
}

function retry(): void {
  void data.retry()
}
</script>

<template>
  <div class="wm-city wm-container">
    <RouterLink class="wm-city__back" to="/">
      <WmIcon name="arrow-left" :size="18" />
      <span>{{ MSG.backHome }}</span>
    </RouterLink>

    <DataErrorBlock v-if="data.status === 'error'" :message="data.errorMessage ?? undefined" @retry="retry" />

    <EmptyState
      v-else-if="data.isReady && !city"
      icon="pin"
      :title="MSG.cityNotFound"
      description="这个城市可能还没被画进地图，换一个城市试试"
      :action-label="MSG.backHome"
      to="/"
    />

    <template v-else-if="city">
      <header class="wm-city__head" data-tour="city-head">
        <div>

          <h1 class="wm-city__title">{{ city.name }}</h1>
          <p v-if="city.slogan" class="wm-city__slogan">{{ city.slogan }}</p>
          <p v-if="city.intro" class="wm-city__intro">{{ city.intro }}</p>
        </div>
        <div class="wm-city__counts" aria-hidden="true">
          <span>共 {{ spots.length }} 处</span>
          <span>免费 {{ legendCount.win }}</span>
          <span>购票 {{ legendCount.pay }}</span>
        </div>
      </header>

      <section class="wm-city__map" aria-label="城市景点地图" data-tour="city-map">
        <MapCanvas
          :src="city.mapImg"
          :aspect-ratio="city.mapAspectRatio"
          :alt="`${city.name}手绘地图`"
          :pins="pins"
          variant="spot-drop"
          :show-thumbnails="true"
          :pin-min-gap="44"
          loading="eager"
          @pin-select="onPinSelect"
        />
        <MapLegend />
      </section>

      <section class="wm-city__list" aria-labelledby="wm-city-list-title">
        <header class="wm-city__list-head">
          <h2 id="wm-city-list-title" class="wm-city__list-title">
            <span>{{ MSG.citySpotsTitle }}</span>
            <EmojiBadge name="hearts" />
          </h2>
          <label class="wm-city__sort" data-tour="city-sort">
            <span class="sr-only">排序方式</span>
            <select v-model="sortKey" class="wm-city__sort-select">
              <option value="star-desc">推荐指数从高到低</option>
              <option value="star-asc">推荐指数从低到高</option>
              <option value="name-asc">按名称排序</option>
            </select>
          </label>
        </header>

        <div v-if="sorted.length === 0" class="wm-city__empty">
          <EmptyState icon="pin" :title="MSG.cityNotFound" description="这座城市还没有收录景点" />
        </div>

        <ul v-else ref="listRef" class="wm-city__grid" data-tour="city-spots">
          <li
            v-for="spot in sorted"
            :key="spot.id"
            :data-spot-id="spot.id"
            class="wm-city__item"
            @mouseenter="onHoverCard(spot.id)"
            @mouseleave="onHoverCard(null)"
            @focusin="onHoverCard(spot.id)"
            @focusout="onHoverCard(null)"
          >
            <SpotCard :spot="spot" :highlight="highlightedSpotId === spot.id || hoveredSpotId === spot.id" />
          </li>
        </ul>
      </section>
    </template>

    <p v-else class="wm-city__loading" role="status">{{ MSG.loadingData }}</p>
  </div>
</template>

<style scoped lang="scss">
.wm-city {
  display: grid;
  gap: var(--wm-sp-4);
  padding-block: var(--wm-sp-4) var(--wm-sp-7);
}

.wm-city__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  min-height: 44px;
  padding: 6px 12px;
  border-radius: var(--wm-r-pill);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-city__back:hover {
  background: var(--wm-tint-accent);
  color: var(--wm-ink);
}


.wm-city__title {
  margin-top: 2px;
}

.wm-city__slogan {
  margin-top: var(--wm-sp-1);
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-h3);
  color: var(--wm-ink);
}

.wm-city__intro {
  margin-top: 2px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-city__counts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wm-sp-2);
  margin-top: var(--wm-sp-2);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-city__counts span {
  padding: 3px 10px;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-pill);
}

.wm-city__map {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-city__list-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wm-sp-2);
  margin-bottom: var(--wm-sp-2);
}

.wm-city__list-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--wm-fs-h2);
}

.wm-city__sort {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
}

.wm-city__sort::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 13px;
  width: 6px;
  height: 6px;
  border-right: 1.5px solid var(--wm-ink);
  border-bottom: 1.5px solid var(--wm-ink);
  opacity: 0.55;
  pointer-events: none;
  transform: translateY(-65%) rotate(45deg);
}

.wm-city__sort-select {
  -webkit-appearance: none;
  appearance: none;
  min-height: 32px;
  padding: 4px 30px 4px 13px;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-pill);
  background: var(--wm-card);
  color: var(--wm-ink);
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-xs);
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: border-color var(--wm-dur-fast) var(--wm-ease),
    background-color var(--wm-dur-fast) var(--wm-ease);
}

.wm-city__sort-select:hover,
.wm-city__sort-select:focus-visible {
  border-color: var(--wm-accent);
  background: var(--wm-tint-accent);
}

.wm-city__grid {
  display: grid;
  gap: var(--wm-sp-4);
}

.wm-city__item {
  min-width: 0;
}

.wm-city__loading {
  color: var(--wm-secondary);
  text-align: center;
}

@include wm-up(tablet) {
  .wm-city__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@include wm-up(desktop) {
  .wm-city__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .wm-city__head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--wm-sp-5);
  }

  .wm-city__counts {
    margin-top: 0;
  }
}
</style>