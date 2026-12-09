<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import SpotDetailCard from '@/components/spot/SpotDetailCard.vue'
import SpotActions from '@/components/spot/SpotActions.vue'
import SimilarSpots from '@/components/spot/SimilarSpots.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import DataErrorBlock from '@/components/common/DataErrorBlock.vue'
import WmIcon from '@/components/base/WmIcon.vue'
import { MSG } from '@/constants/messages'
import { useDataStore } from '@/stores/useDataStore'
import { useUserStore } from '@/stores/useUserStore'
import { useAuthGate } from '@/composables/useAuthGate'
import { useToast } from '@/composables/useToast'

import { copyText } from '@/composables/useClipboard'
import type { SpotItem } from '@/types/domain'

const route = useRoute()
const router = useRouter()
const data = useDataStore()
const user = useUserStore()
const auth = useAuthGate()
const toast = useToast()

const cityId = computed(() => (typeof route.params.cityId === 'string' ? route.params.cityId : ''))
const spotId = computed(() => (typeof route.params.spotId === 'string' ? route.params.spotId : ''))
const city = computed(() => data.cityById(cityId.value))
const spot = computed(() => data.spotById(spotId.value))
const valid = computed(() => Boolean(spot.value && city.value && spot.value.cityId === cityId.value))

const favorited = computed(() => (spot.value ? user.isFavorite(spot.value.id) : false))
const pending = computed(() => (spot.value ? user.isPending(spot.value.id) : false))
const shareUrl = ref('')
const shareFailed = ref(false)

watch(
  () => spot.value?.id,
  (id) => {
    if (id) user.recordVisit(id)
  },
  { immediate: true }
)

watch(
  cityId,
  () => {
    if (!data.isReady) void data.load()
  },
  { immediate: true }
)

const similar = computed<SpotItem[]>(() => {
  if (!city.value || !spot.value) return []
  return city.value.spotList
    .filter((item) => item.id !== spot.value?.id)
    .sort((a, b) => b.star - a.star)
    .slice(0, 3)
})

function onFavorite(): void {
  const value = spot.value
  if (!value) return
  auth.requireAuth({ type: 'favorite', spotId: value.id })
}

function onAddPlan(): void {
  const value = spot.value
  if (!value) return
  if (user.isPending(value.id)) {
    toast.info(MSG.toastPendingExists)
    return
  }
  auth.requireAuth({ type: 'pending', spotId: value.id })
}

async function onShare(): Promise<void> {
  const value = spot.value
  if (!value) return
  const href = router.resolve({
    name: 'spot',
    params: { cityId: value.cityId, spotId: value.id }
  }).href
  const url = new URL(href, document.baseURI).href
  const ok = await copyText(url)
  shareUrl.value = url
  shareFailed.value = !ok
  if (ok) toast.success(MSG.shareCopied)
  else toast.error(MSG.shareFailed)
}

function retry(): void {
  void data.retry()
}
</script>

<template>
  <div class="wm-spot wm-container">
    <nav class="wm-spot__crumbs" aria-label="返回路径">
      <RouterLink class="wm-spot__crumb" to="/">
        <WmIcon name="arrow-left" :size="16" />
        地图
      </RouterLink>
      <span aria-hidden="true">/</span>
      <RouterLink
        v-if="city"
        class="wm-spot__crumb"
        :to="{ name: 'city', params: { cityId: city.id } }"
      >
        {{ city.name }}
      </RouterLink>
    </nav>

    <DataErrorBlock v-if="data.status === 'error'" :message="data.errorMessage ?? undefined" @retry="retry" />

    <EmptyState
      v-else-if="data.isReady && !valid"
      icon="search"
      :title="MSG.spotNotFound"
      description="这个景点可能换了位置，回到城市页重新挑一个吧"
      :action-label="MSG.backCity"
      :to="city ? { name: 'city', params: { cityId: city.id } } : '/'"
    />

    <template v-else-if="spot && city">
      <SpotDetailCard :spot="spot" :city-name="city.name" />

      <div class="wm-spot__actions">
        <SpotActions
          :favorited="favorited"
          :pending="pending"
          @favorite="onFavorite"
          @add-plan="onAddPlan"
          @share="onShare"
        />
        <p class="wm-spot__privacy">{{ MSG.localOnlyNote }}</p>
        <div v-if="shareFailed" class="wm-spot__share">
          <label for="share-url" class="wm-spot__share-label">复制链接</label>
          <input id="share-url" class="wm-field__input" :value="shareUrl" readonly @focus="($event.target as HTMLInputElement).select()" />
        </div>
      </div>

      <SimilarSpots v-if="similar.length > 0" :spots="similar" />
    </template>

    <p v-else class="wm-spot__loading" role="status">{{ MSG.loadingData }}</p>
  </div>
</template>

<style scoped lang="scss">
.wm-spot {
  display: grid;
  gap: var(--wm-sp-4);
  padding-block: var(--wm-sp-4) var(--wm-sp-7);
}

.wm-spot__crumbs {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-1);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-spot__crumb {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: var(--wm-r-pill);
}

.wm-spot__crumb:hover {
  background: var(--wm-tint-accent);
  color: var(--wm-ink);
}

.wm-spot__actions {
  display: grid;
  gap: var(--wm-sp-2);
  max-width: min(600px, 100%);
  margin-inline: auto;
  width: 100%;
}

.wm-spot__privacy {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-spot__share {
  display: grid;
  gap: 4px;
}

.wm-spot__share-label {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-spot__loading {
  color: var(--wm-secondary);
  text-align: center;
}
</style>