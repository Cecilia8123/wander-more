<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import WmIcon from '@/components/base/WmIcon.vue'
import StarRating from '@/components/common/StarRating.vue'
import { MSG } from '@/constants/messages'
import type { SearchHit } from '@/composables/useSpotSearch'

const props = withDefaults(
  defineProps<{
    modelValue: string
    hits: readonly SearchHit[]
    total: number
    limit?: number
  }>(),
  { limit: 8 }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  select: [hit: SearchHit]
  submit: [value: string]
}>()

const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)
const composing = ref(false)
const activeIndex = ref(-1)

const visibleHits = computed(() => props.hits.slice(0, props.limit))
const isOpen = computed(() => focused.value && props.modelValue.trim().length > 0)

watch(visibleHits, () => {
  activeIndex.value = -1
})

function onInput(event: Event): void {
  if (composing.value) return
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
  activeIndex.value = -1
}

function onCompositionStart(): void {
  composing.value = true
}

function onCompositionEnd(event: CompositionEvent): void {
  composing.value = false
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    focused.value = false
    inputRef.value?.blur()
    return
  }
  if (!isOpen.value) {
    if (event.key === 'Enter') emit('submit', props.modelValue)
    return
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = Math.min(activeIndex.value + 1, visibleHits.value.length - 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = Math.max(activeIndex.value - 1, -1)
  } else if (event.key === 'Home') {
    activeIndex.value = 0
  } else if (event.key === 'End') {
    activeIndex.value = visibleHits.value.length - 1
  } else if (event.key === 'Enter') {
    const hit = activeIndex.value >= 0 ? visibleHits.value[activeIndex.value] : undefined
    if (hit) {
      event.preventDefault()
      emit('select', hit)
    } else {
      emit('submit', props.modelValue)
    }
  }
}

function selectHit(hit: SearchHit): void {
  emit('select', hit)
  focused.value = false
}

function onDocumentClick(event: MouseEvent): void {
  if (!rootRef.value) return
  if (!rootRef.value.contains(event.target as Node)) focused.value = false
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="rootRef" class="wm-search" data-tour="search">
    <div class="wm-search__box">
      <WmIcon class="wm-search__icon" name="search" :size="18" />
      <input
        ref="inputRef"
        class="wm-search__input"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-controls="wm-search-listbox"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-activedescendant="activeIndex >= 0 ? `wm-search-opt-${activeIndex}` : undefined"
        :value="modelValue"
        :placeholder="MSG.searchPlaceholder"
        autocomplete="off"
        enterkeyhint="search"
        @input="onInput"
        @compositionstart="onCompositionStart"
        @compositionend="onCompositionEnd"
        @focus="focused = true"
        @keydown="onKeydown"
      />
      <button
        v-if="modelValue"
        type="button"
        class="wm-search__clear"
        aria-label="清空搜索"
        @click="emit('update:modelValue', '')"
      >
        <WmIcon name="close" :size="16" />
      </button>
    </div>

    <Transition name="wm-drop">
      <div v-if="isOpen" class="wm-search__drop">
        <ul id="wm-search-listbox" class="wm-search__list" role="listbox" aria-label="搜索结果">
          <li
            v-for="(hit, index) in visibleHits"
            :id="`wm-search-opt-${index}`"
            :key="hit.spot.id"
            class="wm-search__option"
            :class="{ 'is-active': index === activeIndex }"
            role="option"
            :aria-selected="index === activeIndex ? 'true' : 'false'"
            @mousedown.prevent
            @click="selectHit(hit)"
          >
            <span class="wm-search__option-main">
              <strong>{{ hit.spot.name }}</strong>
              <span class="wm-search__option-city">{{ hit.city?.name ?? '' }}</span>
            </span>
            <StarRating :value="hit.spot.star" :size="13" />
          </li>
          <li v-if="visibleHits.length === 0" class="wm-search__empty" role="presentation">
            {{ MSG.searchEmpty }}
          </li>
        </ul>
        <p v-if="total > visibleHits.length" class="wm-search__more">
          {{ MSG.searchHint.replace('{n}', String(total)) }}
        </p>
      </div>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
.wm-search {
  position: relative;
  z-index: var(--wm-z-overlay);
  width: 100%;
}

.wm-search__box {
  display: flex;
  min-height: 46px;
  align-items: center;
  gap: var(--wm-sp-2);
  padding: 0 var(--wm-sp-3);
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-pill);
  background: var(--wm-card);
  box-shadow: var(--wm-shadow-card);
  transition: border-color var(--wm-dur-fast) var(--wm-ease);
}

.wm-search__box:focus-within {
  border-color: var(--wm-accent);
  box-shadow: 0 0 0 3px var(--wm-tint-accent);
}

.wm-search__icon {
  color: var(--wm-secondary);
}

.wm-search__input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--wm-ink);
  font-size: 16px;
}

.wm-search__input::placeholder {
  color: var(--wm-secondary);
}

.wm-search__input::-webkit-search-cancel-button {
  display: none;
}

.wm-search__clear {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border-radius: 50%;
  color: var(--wm-secondary);
}

.wm-search__clear:hover {
  background: var(--wm-tint-accent);
}

.wm-search__drop {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  overflow: hidden;
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  box-shadow: var(--wm-shadow-lift);
}

.wm-search__list {
  max-height: 320px;
  overflow-y: auto;
}

.wm-search__option {
  display: flex;
  min-height: 44px;
  align-items: center;
  justify-content: space-between;
  gap: var(--wm-sp-2);
  padding: 8px var(--wm-sp-3);
  cursor: pointer;
}

.wm-search__option:hover,
.wm-search__option.is-active {
  background: var(--wm-tint-accent);
}

.wm-search__option-main {
  display: flex;
  align-items: baseline;
  gap: var(--wm-sp-2);
  min-width: 0;
}

.wm-search__option-city {
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
}

.wm-search__empty {
  padding: var(--wm-sp-4);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
  text-align: center;
}

.wm-search__more {
  padding: 8px var(--wm-sp-3);
  border-top: 1.5px dashed var(--wm-line);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  text-align: center;
}

.wm-drop-enter-active,
.wm-drop-leave-active {
  transition: opacity 120ms var(--wm-ease), transform 120ms var(--wm-ease);
}

.wm-drop-enter-from,
.wm-drop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>