<script setup lang="ts">
import WmButton from '@/components/base/WmButton.vue'
import WmIcon from '@/components/base/WmIcon.vue'
import { MSG } from '@/constants/messages'
import { resolveAsset } from '@/services/assets'

withDefaults(
  defineProps<{
    favorited: boolean
    pending: boolean
    favoriting?: boolean
  }>(),
  { favoriting: false }
)

const emit = defineEmits<{
  favorite: []
  addPlan: []
  share: []
}>()

const heartSrc = resolveAsset('assets/img/emoji/sparkling-heart.png')

function onFavorite(event: MouseEvent): void {
  emit('favorite')
  const el = event.currentTarget as HTMLElement | null
  el?.animate?.(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
    { duration: 180, easing: 'cubic-bezier(.2,.8,.3,1)' }
  )
}
</script>

<template>
  <div class="wm-actions">
    <button
      type="button"
      class="wm-actions__fav"
      data-tour="spot-favorite"
      :class="{ 'is-on': favorited }"
      :aria-pressed="favorited ? 'true' : 'false'"
      :disabled="favoriting"
      @click="onFavorite"
    >
      <img class="wm-actions__fav-heart" :src="heartSrc" alt="" aria-hidden="true" />
      <span>{{ favorited ? MSG.favorited : MSG.favorite }}</span>
    </button>

    <WmButton variant="primary" data-tour="spot-add-plan" @click="emit('addPlan')">
      <WmIcon name="plus" :size="18" />
      {{ pending ? MSG.inPlan : MSG.addToPlan }}
    </WmButton>

    <WmButton variant="ghost" size="sm" data-tour="spot-share" @click="emit('share')">
      <WmIcon name="share" :size="16" />
      {{ MSG.share }}
    </WmButton>
  </div>
</template>

<style scoped lang="scss">
.wm-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-2);
}

.wm-actions__fav {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  border: 1.5px solid var(--wm-line);
  border-radius: var(--wm-r-pill);
  background: var(--wm-card);
  color: var(--wm-ink);
  font-size: var(--wm-fs-sm);
  transition: color var(--wm-dur-fast) var(--wm-ease), border-color var(--wm-dur-fast) var(--wm-ease);
}

.wm-actions__fav-heart {
  display: block;
  width: 22px;
  height: 22px;
  filter: grayscale(1);
  opacity: 0.5;
  transition: filter var(--wm-dur-fast) var(--wm-ease),
    opacity var(--wm-dur-fast) var(--wm-ease), transform var(--wm-dur-fast) var(--wm-ease);
}

.wm-actions__fav.is-on .wm-actions__fav-heart {
  filter: none;
  opacity: 1;
  transform: scale(1.08);
}

.wm-actions__fav.is-on {
  border-color: var(--wm-red);
  color: var(--wm-red);
  background: rgba(200, 85, 61, 0.06);
}

.wm-actions__fav:active {
  transform: scale(0.97);
}
</style>