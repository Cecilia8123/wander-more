<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import EmojiBadge from '@/components/common/EmojiBadge.vue'
import { claimFirstGuide } from '@/composables/useOnboarding'
import { TOUR_SEGMENTS, type TourSegment, type TourStep } from '@/constants/onboarding'

const route = useRoute()
const available = computed(() => segmentForRoute(route.name) !== null)
let revision = 0
let trigger: HTMLElement | null = null

const active = ref(false)
const steps = ref<TourStep[]>([])
const index = ref(0)
const targetRect = ref<DOMRect | null>(null)
const cardRef = ref<HTMLElement | null>(null)
const cardH = ref(196)
const ready = ref(false)

const current = computed<TourStep>(() => steps.value[index.value] as TourStep)
const isFirst = computed(() => index.value === 0)
const isLast = computed(() => index.value === steps.value.length - 1)
const progress = computed(() => `${index.value + 1} / ${steps.value.length}`)

const reduceMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  : false

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

function segmentForRoute(name: unknown): TourSegment | null {
  if (name === 'home') return 'home'
  if (name === 'city') return 'city'
  if (name === 'spot') return 'spot'
  if (name === 'journal') return 'journal'
  return null
}

function isVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return false
  const style = window.getComputedStyle(el)
  return style.display !== 'none' && style.visibility !== 'hidden'
}


async function waitForTarget(selector: string, timeout = 3000): Promise<HTMLElement | null> {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    const el = document.querySelector<HTMLElement>(selector)
    if (el && isVisible(el)) return el
    await wait(60)
  }
  const fallback = document.querySelector<HTMLElement>(selector)
  return fallback && isVisible(fallback) ? fallback : null
}

function updateRect(): void {
  if (!active.value) return
  const step = current.value
  if (!step || step.placement === 'center' || !step.target) {
    targetRect.value = null
    return
  }
  const el = document.querySelector<HTMLElement>(step.target)
  targetRect.value = el && isVisible(el) ? el.getBoundingClientRect() : null
}

let rafId = 0
function scheduleMeasure(): void {
  if (!active.value) return
  if (current.value?.placement === 'center') return
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(updateRect)
}

async function measureAndReady(request: number): Promise<void> {
  await nextTick()
  updateRect()
  await nextTick()
  if (cardRef.value) cardH.value = cardRef.value.offsetHeight
  if (request === revision) ready.value = true
}

async function gotoStep(): Promise<void> {
  const request = ++revision
  ready.value = false
  await nextTick()
  const step = current.value
  if (step && step.placement !== 'center' && step.target) {
    const el = await waitForTarget(step.target)
    if (request !== revision) return
    if (el) {
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.top < 80 || r.bottom > vh - 80) {
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
        await wait(reduceMotion ? 0 : 420)
      }
    }
  }
  if (request === revision) await measureAndReady(request)
}

function next(): void {
  if (isLast.value) {
    finish()
    return
  }
  index.value += 1
  void gotoStep()
}

function prev(): void {
  if (isFirst.value) return
  index.value -= 1
  void gotoStep()
}

function finish(): void {
  const button = trigger
  close()
  button?.focus()
}

function skip(): void {
  finish()
}

function close(): void {
  ++revision
  trigger = null
  active.value = false
  targetRect.value = null
  ready.value = false
}

function onKeydown(event: KeyboardEvent): void {
  if (!active.value) return
  if (event.key === 'Escape') {
    event.stopPropagation()
    skip()
  } else if (event.key === 'ArrowRight' && !isLast.value) {
    next()
  } else if (event.key === 'ArrowLeft' && !isFirst.value) {
    prev()
  }
}

async function openGuide(seg: TourSegment): Promise<void> {
  steps.value = TOUR_SEGMENTS[seg]
  index.value = 0
  active.value = true
  await gotoStep()
  await nextTick()
  if (active.value && ready.value) cardRef.value?.focus()
}

function replay(event: MouseEvent): void {
  const seg = segmentForRoute(route.name)
  if (!seg || active.value) return
  trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  void openGuide(seg)
}

defineExpose({ available, replay })

function onRoute(): void {
  close()
  const seg = segmentForRoute(route.name)
  if (seg && claimFirstGuide()) void openGuide(seg)
}

watch([() => route.path, () => route.name], onRoute, { flush: 'post' })

onMounted(() => {
  window.addEventListener('resize', scheduleMeasure)
  window.addEventListener('scroll', scheduleMeasure, true)
  document.addEventListener('keydown', onKeydown, true)
  onRoute()
})

onBeforeUnmount(() => {
  close()
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', scheduleMeasure)
  window.removeEventListener('scroll', scheduleMeasure, true)
  document.removeEventListener('keydown', onKeydown, true)
})

const highlightStyle = computed(() => {
  const r = targetRect.value
  if (!r) return { display: 'none' }
  const pad = 6
  return {
    left: `${r.left - pad}px`,
    top: `${r.top - pad}px`,
    width: `${r.width + pad * 2}px`,
    height: `${r.height + pad * 2}px`
  }
})

const cardLayout = computed<{ left: string; top: string; resolved: 'center' | 'top' | 'bottom' | 'left' | 'right' }>(() => {
  const r = targetRect.value
  const step = current.value
  const placement = step ? step.placement : 'center'
  const vw = window.innerWidth
  const vh = window.innerHeight
  const cardW = Math.min(320, vw - 24)
  const h = cardH.value
  const pad = 6
  const gap = 14
  const margin = 12
  const clampLeft = (x: number): number => Math.min(Math.max(x, margin), vw - cardW - margin)
  const clampTop = (y: number): number => Math.min(Math.max(y, margin), vh - h - margin)

  if (placement === 'center' || !r) {
    return {
      left: `${(vw - cardW) / 2}px`,
      top: `${Math.max(margin, (vh - h) / 2)}px`,
      resolved: 'center'
    }
  }

  let left = 0
  let top = 0
  let resolved: 'top' | 'bottom' | 'left' | 'right' = placement as 'top' | 'bottom' | 'left' | 'right'

  if (placement === 'bottom' || placement === 'top') {
    const below = r.bottom + pad + gap
    const above = r.top - pad - gap - h
    if (placement === 'bottom') {
      resolved = below + h <= vh - margin ? 'bottom' : 'top'
    } else {
      resolved = above >= margin ? 'top' : 'bottom'
    }
    top = clampTop(resolved === 'bottom' ? below : above)
    left = clampLeft(r.left + r.width / 2 - cardW / 2)
  } else {
    const rightPos = r.right + pad + gap
    const leftPos = r.left - pad - gap - cardW
    if (placement === 'right') {
      resolved = rightPos + cardW <= vw - margin ? 'right' : 'left'
    } else {
      resolved = leftPos >= margin ? 'left' : 'right'
    }
    left = clampLeft(resolved === 'right' ? rightPos : leftPos)
    top = clampTop(r.top + r.height / 2 - h / 2)
  }

  return { left: `${left}px`, top: `${top}px`, resolved }
})

const cardStyle = computed(() => ({ left: cardLayout.value.left, top: cardLayout.value.top }))

const arrowClass = computed(() => {
  const dir = cardLayout.value.resolved
  return {
    'is-center': dir === 'center',
    'is-bottom': dir === 'bottom',
    'is-top': dir === 'top',
    'is-left': dir === 'left',
    'is-right': dir === 'right'
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="wm-coach">
      <div
        v-if="active && ready && current"
        class="wm-coach"
        role="dialog"
        aria-modal="true"
        aria-label="新手引导"
      >
        <div
          v-if="targetRect"
          class="wm-coach__highlight"
          :style="highlightStyle"
          aria-hidden="true"
        />
        <div v-else class="wm-coach__mask" aria-hidden="true" />
        <div class="wm-coach__backdrop" aria-hidden="true" />

        <section
          ref="cardRef"
          class="wm-coach__card"
          :class="arrowClass"
          :style="cardStyle"
          tabindex="-1"
        >
          <span class="wm-coach__tape wm-tape" aria-hidden="true" />
          <header class="wm-coach__head">
            <h2 class="wm-coach__title">
              <span>{{ current.title }}</span>
              <EmojiBadge :name="current.emoji" />
            </h2>
            <span class="wm-coach__progress">{{ progress }}</span>
          </header>
          <p class="wm-coach__content">{{ current.content }}</p>
          <footer class="wm-coach__actions">
            <button type="button" class="wm-coach__skip" @click="skip">跳过</button>
            <div class="wm-coach__nav">
              <button
                v-if="!isFirst"
                type="button"
                class="wm-coach__prev"
                @click="prev"
              >
                上一步
              </button>
              <button type="button" class="wm-coach__next" @click="next">
                {{ isLast ? '开始探索' : '下一步' }}
              </button>
            </div>
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.wm-coach {
  position: fixed;
  inset: 0;
  z-index: var(--wm-z-coach);
  pointer-events: none;
}

.wm-coach__mask {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: var(--wm-overlay);
}

.wm-coach__highlight {
  position: absolute;
  z-index: 1;
  border-radius: var(--wm-r-md);
  background: transparent;
  box-shadow: 0 0 0 9999px var(--wm-overlay);
  pointer-events: none;
}

.wm-coach__backdrop {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: auto;
}

.wm-coach__card {
  position: absolute;
  z-index: 3;
  width: min(320px, calc(100vw - 24px));
  max-height: calc(100vh - 24px);
  overflow-y: auto;
  padding: var(--wm-sp-4);
  padding-top: var(--wm-sp-5);
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-lg);
  background: var(--wm-card);
  box-shadow: var(--wm-shadow-modal);
  pointer-events: auto;
  outline: none;
}

.wm-coach__tape {
  top: -10px;
  left: 50%;
  margin-left: -32px;
  transform: rotate(-3deg);
}

.wm-coach__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wm-sp-2);
  margin-bottom: var(--wm-sp-2);
}

.wm-coach__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--wm-fs-h3);
  line-height: 1.3;
}

.wm-coach__progress {
  flex: none;
  padding: 2px 8px;
  border-radius: var(--wm-r-pill);
  background: var(--wm-tint-accent);
  color: var(--wm-accent-press);
  font-size: 11px;
  font-family: var(--wm-font-display);
}

.wm-coach__content {
  margin-bottom: var(--wm-sp-3);
  color: var(--wm-ink);
  font-size: var(--wm-fs-sm);
  line-height: 1.6;
}

.wm-coach__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wm-sp-2);
}

.wm-coach__skip {
  padding: 6px 10px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wm-coach__nav {
  display: flex;
  gap: var(--wm-sp-2);
}

.wm-coach__prev {
  padding: 6px 14px;
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-pill);
  background: var(--wm-card);
  color: var(--wm-ink);
  font-size: var(--wm-fs-sm);
}

.wm-coach__prev:hover {
  border-color: var(--wm-accent);
  background: var(--wm-tint-accent);
}

.wm-coach__next {
  padding: 6px 16px;
  border-radius: var(--wm-r-pill);
  background: var(--wm-accent);
  color: #fff;
  font-size: var(--wm-fs-sm);
  font-weight: 600;
}

.wm-coach__next:hover {
  background: var(--wm-accent-press);
}

.wm-coach__card.is-bottom::before,
.wm-coach__card.is-top::before,
.wm-coach__card.is-left::before,
.wm-coach__card.is-right::before {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border: 8px solid transparent;
}

.wm-coach__card.is-bottom::before {
  top: -15px;
  left: 24px;
  border-bottom-color: var(--wm-card);
}

.wm-coach__card.is-top::before {
  bottom: -15px;
  left: 24px;
  border-top-color: var(--wm-card);
}

.wm-coach__card.is-right::before {
  top: 24px;
  left: -15px;
  border-right-color: var(--wm-card);
}

.wm-coach__card.is-left::before {
  top: 24px;
  right: -15px;
  border-left-color: var(--wm-card);
}

.wm-coach-enter-active,
.wm-coach-leave-active {
  transition: opacity 180ms var(--wm-ease);
}

.wm-coach-enter-from,
.wm-coach-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .wm-coach-enter-active,
  .wm-coach-leave-active {
    transition: none;
  }
}
</style>