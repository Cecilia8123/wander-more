<script setup lang="ts">
import { MSG } from '@/constants/messages'
</script>

<template>
  <details class="wm-legend" open data-tour="city-legend">
    <summary class="wm-legend__summary">{{ MSG.legendThumb }}</summary>
    <ul class="wm-legend__list">
      <li class="wm-legend__item">
        <span class="wm-legend__swatch wm-legend__swatch--free" aria-hidden="true" />
        {{ MSG.legendFree }}
      </li>
      <li class="wm-legend__item">
        <span class="wm-legend__swatch wm-legend__swatch--paid" aria-hidden="true" />
        {{ MSG.legendTicket }}
      </li>

    </ul>
  </details>
</template>

<style scoped lang="scss">
.wm-legend {
  padding: var(--wm-sp-2) var(--wm-sp-3);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-md);
  background: var(--wm-card);
  font-size: var(--wm-fs-xs);
  color: var(--wm-secondary);
}

.wm-legend__summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--wm-ink);
}

.wm-legend__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wm-sp-3);
  margin-top: var(--wm-sp-2);
}

.wm-legend__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}


.wm-legend__swatch {
  width: 12px;
  height: 12px;
  border: 2px solid var(--wm-card);
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  box-shadow: 0 1px 2px rgba(62, 58, 54, 0.2);
}

.wm-legend__swatch--free {
  background: var(--wm-teal);
}

.wm-legend__swatch--paid {
  background: var(--wm-red);
}
</style>