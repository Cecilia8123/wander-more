<script setup lang="ts">
import WmIcon from '@/components/base/WmIcon.vue'
import type { ScheduleItem } from '@/types/domain'

const props = defineProps<{
  row: ScheduleItem
  index: number
  canRemove: boolean
}>()

const emit = defineEmits<{
  update: [row: ScheduleItem]
  remove: []
}>()

function patch(key: keyof ScheduleItem, value: string): void {
  emit('update', { ...props.row, [key]: value })
}
</script>

<template>
  <li class="wm-row">
    <div class="wm-row__head">
      <span class="wm-row__index">Day {{ index + 1 }}</span>
      <button
        v-if="canRemove"
        type="button"
        class="wm-row__remove"
        :aria-label="`删除第 ${index + 1} 行日程`"
        @click="emit('remove')"
      >
        <WmIcon name="trash" :size="16" />
      </button>
    </div>

    <div class="wm-row__grid">
      <label class="wm-row__cell">
        <span class="wm-row__label">日期</span>
        <input
          class="wm-field__input"
          type="date"
          :value="row.date"
          readonly
          aria-readonly="true"
        />
      </label>
      <label class="wm-row__cell">
        <span class="wm-row__label">地点</span>
        <input
          class="wm-field__input"
          type="text"
          :value="row.place"
          maxlength="40"
          placeholder="比如：西湖"
          @input="patch('place', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="wm-row__cell wm-row__cell--wide">
        <span class="wm-row__label">安排</span>
        <input
          class="wm-field__input"
          type="text"
          :value="row.plan"
          maxlength="200"
          placeholder="上午环湖，下午喝茶"
          @input="patch('plan', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="wm-row__cell">
        <span class="wm-row__label">住宿</span>
        <input
          class="wm-field__input"
          type="text"
          :value="row.stay"
          maxlength="30"
          placeholder="可选"
          @input="patch('stay', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="wm-row__cell">
        <span class="wm-row__label">备注</span>
        <input
          class="wm-field__input"
          type="text"
          :value="row.note"
          maxlength="200"
          placeholder="可选"
          @input="patch('note', ($event.target as HTMLInputElement).value)"
        />
      </label>
    </div>
  </li>
</template>

<style scoped lang="scss">
.wm-row {
  padding: var(--wm-sp-3);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  line-height: 1.6;
}

.wm-row__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--wm-sp-2);
}

.wm-row__index {
  font-family: var(--wm-font-display);
  font-size: var(--wm-fs-sm);
  color: var(--wm-accent-press);
}

.wm-row__remove {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 50%;
  color: var(--wm-secondary);
}

.wm-row__remove:hover:not(:disabled) {
  background: rgba(200, 85, 61, 0.08);
  color: var(--wm-red);
}

.wm-row__remove:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.wm-row__grid {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-row__label {
  display: block;
  margin-bottom: 2px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
}

@include wm-up(tablet) {
  .wm-row__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wm-row__cell--wide {
    grid-column: 1 / -1;
  }
}
</style>