<script setup lang="ts">
import { ref } from 'vue'
import AccountBar from '@/components/journal/AccountBar.vue'
import WishList from '@/components/journal/WishList.vue'
import JourneyPlanner from '@/components/journal/JourneyPlanner.vue'
import VisitWall from '@/components/journal/VisitWall.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { MSG } from '@/constants/messages'
import { useJournalTabs } from '@/composables/useJournalTabs'
import { useUnsavedGuard } from '@/composables/useUnsavedGuard'
import type { JournalTab } from '@/types/domain'

const { activeTab, setTab, tabs } = useJournalTabs()
const journeyDirty = ref(false)
const journeyRef = ref<InstanceType<typeof JourneyPlanner> | null>(null)

const guard = useUnsavedGuard({
  isDirty: journeyDirty,
  title: MSG.journeyUnsaved,
  description: '这次的修改还没有保存，离开后需要重新填写。',
  confirmLabel: MSG.journeyLeave,
  cancelLabel: MSG.journeyStayEditing
})

const tabLabels: Record<JournalTab, string> = {
  wish: MSG.tabWish,
  journey: MSG.tabJourney,
  visit: MSG.tabVisit
}

async function changeTab(tab: JournalTab): Promise<void> {
  if (tab === activeTab.value) return
  if (journeyDirty.value) {
    const ok = await guard.requestConfirm()
    if (!ok) return
    journeyRef.value?.discard()
  }
  setTab(tab)
}

function onTabKeydown(event: KeyboardEvent, index: number): void {
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
  if (!keys.includes(event.key)) return
  event.preventDefault()
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
  if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
  if (event.key === 'Home') next = 0
  if (event.key === 'End') next = tabs.length - 1
  const tab = tabs[next]
  if (tab) void changeTab(tab)
}

function onJourneyDirty(value: boolean): void {
  journeyDirty.value = value
}
</script>

<template>
  <div class="wm-journal wm-container">
    <header class="wm-journal__head">

      <h1 class="wm-journal__title">{{ MSG.journalTitle }}</h1>
      <p class="wm-journal__lead">摊开手帐，去地图上捡一段时光</p>
    </header>

    <AccountBar />

    <div class="wm-journal__tabs" role="tablist" aria-label="手账分区" data-tour="journal-tabs">
      <button
        v-for="(tab, index) in tabs"
        :id="`journal-tab-${tab}`"
        :key="tab"
        type="button"
        class="wm-journal__tab"
        :class="{ 'is-active': activeTab === tab }"
        role="tab"
        :aria-selected="activeTab === tab ? 'true' : 'false'"
        :aria-controls="`journal-panel-${tab}`"
        :tabindex="activeTab === tab ? 0 : -1"
        @click="changeTab(tab)"
        @keydown="onTabKeydown($event, index)"
      >
        {{ tabLabels[tab] }}
      </button>
    </div>

    <section
      v-show="activeTab === 'wish'"
      id="journal-panel-wish"
      role="tabpanel"
      aria-labelledby="journal-tab-wish"
    >
      <WishList />
    </section>

    <section
      v-show="activeTab === 'journey'"
      id="journal-panel-journey"
      role="tabpanel"
      aria-labelledby="journal-tab-journey"
    >
      <JourneyPlanner ref="journeyRef" @dirty="onJourneyDirty" />
    </section>

    <section
      v-show="activeTab === 'visit'"
      id="journal-panel-visit"
      role="tabpanel"
      aria-labelledby="journal-tab-visit"
    >
      <VisitWall />
    </section>

    <ConfirmDialog
      :open="guard.isConfirmOpen.value"
      :title="guard.title"
      :description="guard.description"
      :confirm-label="guard.confirmLabel"
      :cancel-label="guard.cancelLabel"
      danger
      @confirm="guard.resolveConfirm(true)"
      @cancel="guard.resolveConfirm(false)"
    />
  </div>
</template>

<style scoped lang="scss">
.wm-journal {
  display: grid;
  gap: var(--wm-sp-4);
  padding-block: var(--wm-sp-5) var(--wm-sp-7);
}


.wm-journal__lead {
  margin-top: var(--wm-sp-1);
  color: var(--wm-secondary);
}

.wm-journal__tabs {
  display: flex;
  gap: var(--wm-sp-1);
  overflow-x: auto;
  padding: 4px;
  border: 1.5px dashed var(--wm-line);
  border-radius: var(--wm-r-pill);
  background: var(--wm-card);
  scrollbar-width: none;
}

.wm-journal__tabs::-webkit-scrollbar {
  display: none;
}

.wm-journal__tab {
  flex: 1;
  min-height: 44px;
  padding: 8px 16px;
  border-radius: var(--wm-r-pill);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
  white-space: nowrap;
}

.wm-journal__tab.is-active {
  background: var(--wm-accent);
  color: var(--wm-ink-strong);
  font-weight: 600;
}

.wm-journal__tab:hover:not(.is-active) {
  background: var(--wm-tint-accent);
  color: var(--wm-ink);
}
</style>