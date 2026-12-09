<script setup lang="ts">
import { computed } from 'vue'
import PolaroidImg from '@/components/common/PolaroidImg.vue'
import StarRating from '@/components/common/StarRating.vue'
import TagLabel from '@/components/common/TagLabel.vue'
import WmIcon from '@/components/base/WmIcon.vue'
import { MSG } from '@/constants/messages'
import { toTicketVM } from '@/services/ticket'
import type { SpotItem } from '@/types/domain'

const props = defineProps<{
  spot: SpotItem
  cityName: string
}>()

const ticket = computed(() => toTicketVM(props.spot))
const paragraphs = computed(() => props.spot.desc.split(/\n+/).map((line) => line.trim()).filter(Boolean))
const isFree = computed(() => !props.spot.needTicket)
</script>

<template>
  <article class="wm-spot-detail wm-card" data-tour="spot-detail">
    <span class="wm-tape wm-tape--pink wm-spot-detail__tape" aria-hidden="true" />
    <span class="wm-tape wm-tape--teal wm-spot-detail__tape2" aria-hidden="true" />

    <header class="wm-spot-detail__head">
      <p class="wm-spot-detail__city">{{ cityName }}</p>
      <h1 class="wm-spot-detail__name">{{ spot.name }}</h1>
      <p class="wm-spot-detail__summary">{{ spot.summary }}</p>
    </header>

    <div class="wm-spot-detail__media">
      <PolaroidImg
        :src="spot.img"
        :alt="`${spot.name}的照片`"
        :ratio="4 / 3"
        :caption="spot.name"
        eager
      />
    </div>

    <dl class="wm-spot-detail__facts">
      <div class="wm-spot-detail__fact">
        <dt>{{ MSG.starLabel }}</dt>
        <dd><StarRating :value="spot.star" :size="20" /></dd>
      </div>
      <div class="wm-spot-detail__fact">
        <dt>门票</dt>
        <dd class="wm-spot-detail__ticket" :class="isFree ? 'is-free' : 'is-paid'">
          <WmIcon name="ticket" :size="16" />
          <span>{{ ticket.label }}</span>
        </dd>
      </div>
      <div class="wm-spot-detail__fact">
        <dt>{{ MSG.durationLabel }}</dt>
        <dd class="wm-spot-detail__duration">
          <WmIcon name="clock" :size="16" />
          <span>{{ spot.duration }}</span>
        </dd>
      </div>
    </dl>

    <p v-if="ticket.note" class="wm-spot-detail__note">{{ ticket.note }}</p>

    <ul v-if="spot.tags.length > 0" class="wm-spot-detail__tags" aria-label="景点标签">
      <li v-for="tag in spot.tags" :key="tag">
        <TagLabel :tag="tag" size="sm" />
      </li>
    </ul>

    <div class="wm-spot-detail__body">
      <p v-for="(paragraph, index) in paragraphs" :key="index">{{ paragraph }}</p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.wm-spot-detail {
  position: relative;
  max-width: min(600px, 100%);
  margin-inline: auto;
  padding: var(--wm-sp-5) var(--wm-sp-4);
  border-style: solid;
  border-radius: var(--wm-r-md);
}

.wm-spot-detail__tape {
  top: -12px;
  left: 22px;
}

.wm-spot-detail__tape2 {
  right: 18px;
  bottom: -10px;
  top: auto;
  width: 64px;
  height: 20px;
  transform: rotate(4deg);
}

.wm-spot-detail__city {
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
  letter-spacing: 0.12em;
}

.wm-spot-detail__name {
  margin-top: 2px;
}

.wm-spot-detail__summary {
  margin-top: var(--wm-sp-1);
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-h3);
  line-height: 1.6;
  color: var(--wm-ink);
}

.wm-spot-detail__media {
  margin: var(--wm-sp-4) auto var(--wm-sp-5);
  max-width: 460px;
}

.wm-spot-detail__facts {
  display: grid;
  gap: var(--wm-sp-2);
  padding: var(--wm-sp-3);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-paper);
}

.wm-spot-detail__fact {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wm-sp-2);
}

.wm-spot-detail__fact dt {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-spot-detail__fact dd {
  margin: 0;
  font-size: var(--wm-fs-sm);
  color: var(--wm-ink-strong);
}

.wm-spot-detail__ticket,
.wm-spot-detail__duration {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.wm-spot-detail__ticket.is-free {
  color: var(--wm-teal-ink);
}

.wm-spot-detail__ticket.is-paid {
  color: var(--wm-red);
}

.wm-spot-detail__note {
  margin-top: var(--wm-sp-2);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-spot-detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wm-sp-1);
  margin-top: var(--wm-sp-3);
}

.wm-spot-detail__body {
  display: grid;
  gap: var(--wm-sp-3);
  margin-top: var(--wm-sp-5);
  padding-top: var(--wm-sp-4);
  border-top: 1.5px dashed var(--wm-line);
  color: var(--wm-ink);
  line-height: 1.9;
}

@include wm-mobile {
  .wm-spot-detail {
    width: 92%;
    padding: var(--wm-sp-4) var(--wm-sp-3);
  }

  .wm-spot-detail__media :deep(.wm-polaroid) {
    transform: none;
  }

  .wm-spot-detail__name {
    font-size: clamp(22px, 7vw, 28px);
  }
}
</style>