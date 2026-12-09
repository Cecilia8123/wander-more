<script setup lang="ts">
import { computed, ref } from 'vue'
import MapCanvas from '@/components/map/MapCanvas.vue'
import { resolveAsset } from '@/services/assets'
import { useDataStore } from '@/stores/useDataStore'
import type { MapPinModel } from '@/types/domain'

const data = useDataStore()
const cityId = ref(data.cities[0]?.id ?? 'hangzhou')
const marks = ref<Array<{ id: string; x: number; y: number; name: string }>>([])
const seq = ref(0)
const copied = ref(false)

const city = computed(() => data.cityById(cityId.value))
const mapSrc = computed(() => city.value?.mapImg ?? resolveAsset('assets/img/map/china.svg'))

const pins = computed<MapPinModel[]>(() =>
  marks.value.map((mark) => ({
    id: mark.id,
    label: mark.name || mark.id,
    accessibleName: mark.name || mark.id,
    position: { x: mark.x, y: mark.y },
    variant: 'spot-drop'
  }))
)

const jsonSnippet = computed(() =>
  JSON.stringify(
    marks.value.map((mark) => ({ id: mark.id, position: { x: mark.x, y: mark.y } })),
    null,
    2
  )
)

function onClick(event: MouseEvent): void {
  const target = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('.wm-map__frame')
  if (!target) return
  const rect = target.getBoundingClientRect()
  const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2))
  const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2))
  seq.value += 1
  marks.value.push({ id: `mark-${seq.value}`, x, y, name: '' })
}

function remove(id: string): void {
  marks.value = marks.value.filter((mark) => mark.id !== id)
}

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(jsonSnippet.value)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="wm-dev wm-container">
    <header class="wm-dev__head">
      <h1>坐标标注工具（仅开发环境）</h1>
      <p class="wm-muted">点击地图取点，把 JSON 片段粘贴进 cities.json。本页不写任何存储，刷新即清空。</p>
    </header>

    <div class="wm-dev__toolbar">
      <label class="wm-dev__label">
        底图
        <select v-model="cityId" class="wm-dev__select">
          <option v-for="item in data.cities" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <button type="button" class="wm-btn wm-btn--ghost wm-btn--sm" @click="copy">
        {{ copied ? '已复制' : '复制 JSON' }}
      </button>
    </div>

    <div class="wm-dev__stage" @click="onClick">
      <MapCanvas
        :src="mapSrc"
        :aspect-ratio="city?.mapAspectRatio ?? 1.5"
        :alt="`${city?.name ?? ''}坐标标注底图`"
        :pins="pins"
        variant="spot-drop"
        loading="eager"
      />
    </div>

    <div class="wm-dev__grid">
      <ul class="wm-dev__list">
        <li v-for="mark in marks" :key="mark.id" class="wm-dev__row">
          <span class="wm-dev__coords">{{ mark.x }}, {{ mark.y }}</span>
          <input v-model="mark.name" class="wm-dev__input" placeholder="景点 id（可选）" />
          <button type="button" class="wm-dev__remove" @click="remove(mark.id)">删除</button>
        </li>
      </ul>
      <pre class="wm-dev__code">{{ jsonSnippet }}</pre>
    </div>
  </div>
</template>

<style scoped lang="scss">
.wm-dev {
  display: grid;
  gap: var(--wm-sp-4);
  padding-block: var(--wm-sp-4) var(--wm-sp-7);
}

.wm-dev__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-3);
}

.wm-dev__label {
  display: inline-flex;
  align-items: center;
  gap: var(--wm-sp-2);
  font-size: var(--wm-fs-sm);
}

.wm-dev__select,
.wm-dev__input {
  min-height: 40px;
  padding: 6px 10px;
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  font-size: var(--wm-fs-sm);
}

.wm-dev__stage {
  cursor: crosshair;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  overflow: hidden;
}

.wm-dev__grid {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-dev__list {
  display: grid;
  gap: var(--wm-sp-1);
}

.wm-dev__row {
  display: flex;
  align-items: center;
  gap: var(--wm-sp-2);
}

.wm-dev__coords {
  min-width: 100px;
  font-variant-numeric: tabular-nums;
  font-size: var(--wm-fs-sm);
}

.wm-dev__input {
  flex: 1;
}

.wm-dev__remove {
  color: var(--wm-red);
  font-size: var(--wm-fs-xs);
}

.wm-dev__code {
  overflow: auto;
  max-height: 320px;
  padding: var(--wm-sp-3);
  border-radius: var(--wm-r-md);
  background: var(--wm-ink-strong);
  color: var(--wm-paper);
  font-size: 12px;
  line-height: 1.6;
}

@include wm-up(tablet) {
  .wm-dev__grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>