<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SearchBox from '@/components/home/SearchBox.vue'
import FilterTags from '@/components/home/FilterTags.vue'
import ResultPanel from '@/components/home/ResultPanel.vue'
import MapCanvas from '@/components/map/MapCanvas.vue'
import DataErrorBlock from '@/components/common/DataErrorBlock.vue'
import EmojiBadge from '@/components/common/EmojiBadge.vue'
import WmIcon from '@/components/base/WmIcon.vue'
import { MSG } from '@/constants/messages'
import { useDataStore } from '@/stores/useDataStore'
import { useDebouncedRef } from '@/composables/useDebouncedRef'
import { useSpotSearch } from '@/composables/useSpotSearch'
import { resolveAsset } from '@/services/assets'
import type { MapPinModel, SpotTag } from '@/types/domain'

const data = useDataStore()
const route = useRoute()
const router = useRouter()

const keyword = ref('')
const tags = ref<SpotTag[]>([])
const { debounced } = useDebouncedRef(keyword, 250)
const { hits, total } = useSpotSearch(debounced, tags)

const hasQuery = computed(() => debounced.value.trim().length > 0 || tags.value.length > 0)
const mapSrc = computed(() => resolveAsset('assets/img/map/china-photo.jpg'))

const cityPins = computed<MapPinModel[]>(() =>
  data.cities.map((city) => ({
    id: city.id,
    label: city.name,
    accessibleName: `${city.name}，${city.spotList.length} 个景点`,
    position: city.position,
    variant: 'city',
    thumb: city.thumb
  }))
)

const cityCount = computed(() => data.cities.length)
const spotCount = computed(() => data.flatSpots.length)

function readTagQuery(): SpotTag[] {
  const raw = route.query.tag
  if (typeof raw !== 'string' || !raw) return []
  const allowed = new Set(data.cities.flatMap((city) => city.spotList.flatMap((spot) => spot.tags)))
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item): item is SpotTag => allowed.has(item as SpotTag))
}

onMounted(() => {
  tags.value = readTagQuery()
})

watch(tags, (value) => {
  const next: Record<string, string | string[]> = { ...route.query } as Record<string, string | string[]>
  if (value.length > 0) {
    next.tag = value.join(',')
  } else {
    delete next.tag
  }
  if (route.name === 'home') {
    void router.replace({ query: next })
  }
})

function toggleTag(tag: SpotTag): void {
  const index = tags.value.indexOf(tag)
  if (index >= 0) tags.value.splice(index, 1)
  else tags.value.push(tag)
}

function clearFilters(): void {
  keyword.value = ''
  tags.value = []
}

function onCitySelect(pin: MapPinModel): void {
  void router.push({ name: 'city', params: { cityId: pin.id } })
}

function onSearchSelect(hit: { spot: { id: string; cityId: string } }): void {
  void router.push({
    name: 'spot',
    params: { cityId: hit.spot.cityId, spotId: hit.spot.id }
  })
}

function onSearchSubmit(value: string): void {
  const first = hits.value[0]
  if (first) onSearchSelect(first)
  else if (value.trim()) keyword.value = value.trim()
}

function retry(): void {
  void data.retry()
}
</script>

<template>
  <div class="wm-home wm-container">
    <section class="wm-home__hero">

      <h1 class="wm-home__title">
        <span>{{ MSG.appTagline }}</span>
        <EmojiBadge name="smile" />
      </h1>
      <p class="wm-home__lead">
        从地图上的{{ cityCount }} 座城市选择并点击，可浏览每一处景点的门票、推荐指数与游玩时长；喜欢的景点可以收进清单，写成自己的行程手账。
      </p>
      <div class="wm-home__stats" aria-hidden="true">
        <span class="wm-home__stat"><strong>{{ cityCount }}</strong> 座城市</span>
        <span class="wm-home__stat"><strong>{{ spotCount }}</strong> 处景点</span>

      </div>
    </section>

    <DataErrorBlock v-if="data.status === 'error'" :message="data.errorMessage ?? undefined" @retry="retry" />

    <template v-else>
      <section class="wm-home__toolbar" aria-label="搜索与筛选">
        <SearchBox
          v-model="keyword"
          :hits="hits"
          :total="total"
          @select="onSearchSelect"
          @submit="onSearchSubmit"
        />
        <FilterTags :selected="tags" @toggle="toggleTag" @clear="clearFilters" />
      </section>

      <section class="wm-home__map" aria-labelledby="wm-home-map-title" data-tour="map">
        <header class="wm-home__map-head">
          <h2 id="wm-home-map-title" class="wm-home__map-title">
            <span>从地图出发</span>
            <EmojiBadge name="party" />
          </h2>

        </header>

        <MapCanvas
          :src="mapSrc"
          :aspect-ratio="4 / 3"
          alt="中国地图，目前标注了北京、西安、成都、杭州、厦门五座城市"
          :pins="cityPins"
          variant="city"
          loading="eager"
          min-height="56vh"
          @pin-select="onCitySelect"
        >
          <template #fallback>
            <p class="wm-home__map-note">若底图不可用，请从下方城市清单进入</p>
          </template>
        </MapCanvas>

        <ul class="wm-home__cities" data-tour="cities">
          <li v-for="city in data.cities" :key="city.id">
            <RouterLink
              class="wm-home__city"
              :to="{ name: 'city', params: { cityId: city.id } }"
              :aria-label="`${city.name}，${city.spotList.length} 个景点`"
            >
              <span class="wm-home__city-name">{{ city.name }}</span>
              <span class="wm-home__city-sub">{{ city.slogan }}</span>
              <span class="wm-home__city-go" aria-hidden="true">
                <WmIcon name="arrow-left" :size="16" />
              </span>
            </RouterLink>
          </li>
        </ul>
      </section>

      <ResultPanel
        v-if="hasQuery"
        :hits="hits"
        :keyword="debounced"
        :tag-count="tags.length"
        @clear="clearFilters"
      />

      <p v-if="data.status === 'loading'" class="wm-home__loading" role="status">
        {{ MSG.loadingData }}
      </p>
    </template>
  </div>
</template>

<style scoped lang="scss">
.wm-home {
  display: grid;
  gap: var(--wm-sp-5);
  padding-block: var(--wm-sp-5) var(--wm-sp-7);
}


.wm-home__title {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-1);
  margin-top: var(--wm-sp-1);
  max-width: 26ch;

}

.wm-home__lead {
  margin-top: var(--wm-sp-2);
  max-width: 56ch;
  color: var(--wm-secondary);
}

.wm-home__stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wm-sp-2);
  margin-top: var(--wm-sp-3);
}

.wm-home__stat {
  padding: 4px 12px;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-pill);
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
}

.wm-home__stat strong {
  font-family: var(--wm-font-display);
  font-size: 15px;
  color: var(--wm-accent-press);
}

.wm-home__toolbar {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-home__map {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-home__map-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wm-sp-1);
}

.wm-home__map-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--wm-fs-h2);
}

.wm-home__map-note {
  margin-top: var(--wm-sp-2);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-home__cities {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wm-sp-2);
}

.wm-home__city {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 2px var(--wm-sp-2);
  min-height: 56px;
  padding: 8px 12px;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  transition: border-color var(--wm-dur-fast) var(--wm-ease), box-shadow var(--wm-dur-fast) var(--wm-ease);
}

.wm-home__city:hover,
.wm-home__city:focus-visible {
  border-style: solid;
  border-color: var(--wm-accent);
  box-shadow: var(--wm-shadow-card);
}

.wm-home__city-name {
  font-family: var(--wm-font-display);
  font-size: 17px;
  color: var(--wm-ink-strong);
}

.wm-home__city-sub {
  grid-column: 1 / 2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  color: var(--wm-secondary);
}

.wm-home__city-go {
  grid-row: 1 / 3;
  grid-column: 2 / 3;
  color: var(--wm-line);
  transform: rotate(180deg);
}

.wm-home__loading {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
  text-align: center;
}

@include wm-up(tablet) {
  .wm-home__cities {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .wm-home__city {
    grid-template-columns: 1fr;
  }

  .wm-home__city-go {
    display: none;
  }
}
</style>