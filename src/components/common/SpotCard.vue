<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import PolaroidImg from './PolaroidImg.vue'
import StarRating from './StarRating.vue'
import TagLabel from './TagLabel.vue'
import WmIcon from '@/components/base/WmIcon.vue'
import { MSG } from '@/constants/messages'
import { resolveAsset } from '@/services/assets'
import { toTicketVM } from '@/services/ticket'
import type { SpotItem } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    spot: SpotItem
    cityName?: string
    compact?: boolean
    highlight?: boolean
    favorited?: boolean
    showFavorite?: boolean
  }>(),
  { cityName: '', compact: false, highlight: false, favorited: false, showFavorite: false }
)

const emit = defineEmits<{ favorite: [id: string] }>()

const heartSrc = resolveAsset('assets/img/emoji/sparkling-heart.png')

const ticket = computed(() => toTicketVM(props.spot))
const tags = computed(() => props.spot.tags.slice(0, props.compact ? 2 : 3))
const extraTags = computed(() => Math.max(0, props.spot.tags.length - tags.value.length))
const to = computed(() => ({
  name: 'spot',
  params: { cityId: props.spot.cityId, spotId: props.spot.id }
}))

function onFavorite(event: MouseEvent): void {
  event.preventDefault()
  event.stopPropagation()
  emit('favorite', props.spot.id)
}
</script>

<template>
  <article
    class="wm-spot-card wm-card wm-card--interactive"
    :class="{ 'wm-spot-card--compact': compact, 'is-highlight': highlight }"
  >
    <RouterLink class="wm-spot-card__link" :to="to" :aria-label="`${spot.name}，${spot.star} 星`">
      <div class="wm-spot-card__media">
        <PolaroidImg
          :src="spot.img"
          :alt="`${spot.name}的照片`"
          :ratio="compact ? 1 : 4 / 3"
          :tilt="compact ? 0 : -1.5"
          :caption="compact ? '' : spot.name"
        />
      </div>

      <div class="wm-spot-card__body">
        <p v-if="cityName" class="wm-spot-card__city">{{ cityName }}</p>
        <h3 class="wm-spot-card__title">{{ spot.name }}</h3>
        <p class="wm-spot-card__summary" :class="{ 'wm-spot-card__summary--clamp': compact }">
          {{ spot.summary }}
        </p>

        <div class="wm-spot-card__meta">
          <StarRating :value="spot.star" :size="compact ? 15 : 17" />
          <span class="wm-spot-card__meta-item">
            <WmIcon name="ticket" :size="15" />
            {{ ticket.label }}
          </span>
          <span class="wm-spot-card__meta-item">
            <WmIcon name="clock" :size="15" />
            {{ spot.duration }}
          </span>
        </div>

        <div v-if="!compact" class="wm-spot-card__tags">
          <TagLabel v-for="tag in tags" :key="tag" :tag="tag" size="sm" />
          <span v-if="extraTags > 0" class="wm-spot-card__more">+{{ extraTags }}</span>
        </div>
      </div>
    </RouterLink>

    <button
      v-if="showFavorite"
      type="button"
      class="wm-spot-card__fav"
      :class="{ 'is-on': favorited }"
      :aria-pressed="favorited ? 'true' : 'false'"
      :aria-label="favorited ? `${MSG.unfavorite}${spot.name}` : `${MSG.favorite}${spot.name}`"
      @click="onFavorite"
    >
      <img class="wm-spot-card__fav-heart" :src="heartSrc" alt="" aria-hidden="true" />
    </button>
  </article>
</template>

<style scoped lang="scss">
.wm-spot-card {
  position: relative;
  padding: var(--wm-sp-3);
  transition: border-color var(--wm-dur-fast) var(--wm-ease), box-shadow var(--wm-dur-fast) var(--wm-ease);
}

.wm-spot-card.is-highlight {
  border-style: solid;
  border-color: var(--wm-accent);
  box-shadow: var(--wm-shadow-lift);
}

.wm-spot-card__link {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-spot-card__media {
  padding: 0 var(--wm-sp-2);
}

.wm-spot-card__title {
  font-size: var(--wm-fs-h3);
}

.wm-spot-card__city {
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
  letter-spacing: 0.08em;
}

.wm-spot-card__summary {
  margin-top: var(--wm-sp-1);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
  line-height: 1.6;
}

.wm-spot-card__summary--clamp {
  @include wm-line-clamp(2);
}

.wm-spot-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-3);
  margin-top: var(--wm-sp-2);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-spot-card__meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.wm-spot-card__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-1);
  margin-top: var(--wm-sp-2);
}

.wm-spot-card__more {
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
}

.wm-spot-card__fav {
  position: absolute;
  top: var(--wm-sp-2);
  right: var(--wm-sp-2);
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 254, 251, 0.94);
  box-shadow: var(--wm-shadow-card);
}

.wm-spot-card__fav-heart {
  display: block;
  width: 24px;
  height: 24px;
  filter: grayscale(1);
  opacity: 0.5;
  transition: filter var(--wm-dur-fast) var(--wm-ease),
    opacity var(--wm-dur-fast) var(--wm-ease), transform var(--wm-dur-fast) var(--wm-ease);
}

.wm-spot-card__fav.is-on .wm-spot-card__fav-heart {
  filter: none;
  opacity: 1;
  transform: scale(1.08);
}

.wm-spot-card__fav:active {
  transform: scale(0.94);
}

.wm-spot-card--compact {
  padding: var(--wm-sp-2);
}

.wm-spot-card--compact .wm-spot-card__link {
  grid-template-columns: 84px 1fr;
  align-items: center;
  gap: var(--wm-sp-2);
}

.wm-spot-card--compact .wm-spot-card__media {
  padding: 0;
}

.wm-spot-card--compact .wm-spot-card__title {
  font-size: var(--wm-fs-body);
}

.wm-spot-card--compact :deep(.wm-polaroid) {
  padding: 6px 6px 10px;
}

.wm-spot-card--compact :deep(.wm-polaroid__caption) {
  display: none;
}

@include wm-up(tablet) {
  .wm-spot-card__link {
    gap: var(--wm-sp-4);
  }
}
</style>