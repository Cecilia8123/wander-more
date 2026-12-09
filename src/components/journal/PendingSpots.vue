<script setup lang="ts">
import { ref } from 'vue'
import SpotCard from '@/components/common/SpotCard.vue'
import { MSG } from '@/constants/messages'
import type { SpotItem } from '@/types/domain'

const props = defineProps<{
  spots: readonly SpotItem[]
  days: readonly string[]
}>()

const emit = defineEmits<{
  assign: [spotId: string, dayIndex: number]
  remove: [spotId: string]
}>()

const selectedDay = ref(0)

function dayLabel(index: number, date: string): string {
  const suffix = date ? `（${date.slice(5)}）` : ''
  return `Day ${index + 1}${suffix}`
}

function assign(spotId: string): void {
  emit('assign', spotId, selectedDay.value)
}
</script>

<template>
  <section class="wm-pending" aria-labelledby="wm-pending-title">
    <header class="wm-pending__head">
      <h3 id="wm-pending-title" class="wm-pending__title">{{ MSG.journeyPending }}</h3>
      <span class="wm-pending__count">{{ props.spots.length }} 个</span>
    </header>

    <p v-if="spots.length === 0" class="wm-pending__empty">{{ MSG.journeyPendingEmpty }}</p>

    <template v-else>
      <div class="wm-pending__day">
        <label for="pending-day" class="wm-pending__day-label">安排到</label>
        <select id="pending-day" v-model.number="selectedDay" class="wm-field__input">
          <option v-for="(date, index) in days" :key="index" :value="index">
            {{ dayLabel(index, date) }}
          </option>
        </select>
      </div>

      <ul class="wm-pending__list">
        <li v-for="spot in spots" :key="spot.id" class="wm-pending__item">
          <SpotCard :spot="spot" compact />
          <div class="wm-pending__actions">
            <button type="button" class="wm-btn wm-btn--ghost wm-btn--sm" @click="assign(spot.id)">
              {{ MSG.journeyAssign }} Day {{ selectedDay + 1 }}
            </button>
            <button type="button" class="wm-pending__remove" @click="emit('remove', spot.id)">移除</button>
          </div>
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped lang="scss">
.wm-pending {
  display: grid;
  gap: var(--wm-sp-2);
  padding: var(--wm-sp-3);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-paper);
  line-height: 1.6;
}

.wm-pending__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.wm-pending__title {
  font-size: var(--wm-fs-h3);
}

.wm-pending__count {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

.wm-pending__empty {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-pending__day {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-2);
}

.wm-pending__day-label {
  flex: none;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-pending__list {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-pending__item {
  display: grid;
  gap: var(--wm-sp-1);
}

.wm-pending__actions {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-2);
}

.wm-pending__remove {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>