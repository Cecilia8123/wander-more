<script setup lang="ts">
import TagLabel from '@/components/common/TagLabel.vue'
import { FILTER_TAGS } from '@/constants/tags'
import { MSG } from '@/constants/messages'
import type { SpotTag } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    selected: readonly SpotTag[]
  }>(),
  {}
)

const emit = defineEmits<{ toggle: [tag: SpotTag]; clear: [] }>()

function isSelected(tag: SpotTag): boolean {
  return props.selected.includes(tag)
}
</script>

<template>
  <div class="wm-filter" role="group" aria-label="标签筛选">
    <span class="wm-filter__caption">标签</span>
    <div class="wm-filter__tags">
      <TagLabel
        v-for="tag in FILTER_TAGS"
        :key="tag"
        :tag="tag"
        interactive
        size="sm"
        :pressed="isSelected(tag)"
        @toggle="(value) => emit('toggle', value as SpotTag)"
      />
      <button v-if="selected.length > 0" type="button" class="wm-filter__clear" @click="emit('clear')">
        {{ MSG.searchClear }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.wm-filter {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-2);
  min-width: 0;
}

.wm-filter__caption {
  flex: none;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  letter-spacing: 0.08em;
}

.wm-filter__tags {
  display: flex;
  gap: var(--wm-sp-1);
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}

.wm-filter__tags::-webkit-scrollbar {
  display: none;
}

.wm-filter__clear {
  flex: none;
  padding: 0 8px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  text-decoration: underline;
  text-underline-offset: 3px;
  white-space: nowrap;
}

@include wm-up(tablet) {
  .wm-filter__tags {
    flex-wrap: wrap;
    overflow: visible;
  }
}
</style>