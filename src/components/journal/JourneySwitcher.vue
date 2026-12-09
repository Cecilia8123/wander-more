<script setup lang="ts">
import type { JourneyItem } from '@/types/domain'
import { MSG } from '@/constants/messages'

const props = defineProps<{
  journeys: readonly JourneyItem[]
  activeId: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
  create: []
}>()
</script>

<template>
  <div class="wm-switcher">
    <div class="wm-switcher__list" role="list" aria-label="已有行程">
      <button
        v-for="journey in props.journeys"
        :key="journey.id"
        type="button"
        role="listitem"
        class="wm-switcher__item"
        :class="{ 'is-active': journey.id === props.activeId }"
        :aria-pressed="journey.id === props.activeId ? 'true' : 'false'"
        @click="emit('select', journey.id)"
      >
        <span class="wm-switcher__theme">{{ journey.theme }}</span>
        <span class="wm-switcher__date">{{ journey.startDate }} → {{ journey.endDate }}</span>
      </button>
    </div>
    <button type="button" class="wm-switcher__new" @click="emit('create')">
      + {{ MSG.journeyNew }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.wm-switcher {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-2);
  line-height: 1.5;
}

.wm-switcher__list {
  display: flex;
  gap: var(--wm-sp-1);
  overflow-x: auto;
  scrollbar-width: none;
}

.wm-switcher__list::-webkit-scrollbar {
  display: none;
}

.wm-switcher__item {
  display: grid;
  min-height: 44px;
  padding: 4px 12px;
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  text-align: left;
  white-space: nowrap;
}

.wm-switcher__item.is-active {
  border-color: var(--wm-accent);
  background: var(--wm-tint-accent);
}

.wm-switcher__theme {
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-sm);
  color: var(--wm-ink-strong);
}

.wm-switcher__date {
  font-size: 11px;
  color: var(--wm-secondary);
  font-variant-numeric: tabular-nums;
}

.wm-switcher__new {
  min-height: 40px;
  padding: 4px 12px;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
  white-space: nowrap;
}

.wm-switcher__new:hover {
  border-color: var(--wm-accent);
  color: var(--wm-ink);
}
</style>