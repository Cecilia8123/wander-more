import { computed, watch, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { JournalTab } from '@/types/domain'

const TABS: readonly JournalTab[] = ['wish', 'journey', 'visit']

function parseTab(value: unknown): JournalTab {
  return typeof value === 'string' && (TABS as readonly string[]).includes(value)
    ? (value as JournalTab)
    : 'wish'
}

export function useJournalTabs() {
  const route = useRoute()
  const router = useRouter()

  const activeTab = computed<JournalTab>(() => parseTab(route.query.tab))

  function setTab(tab: JournalTab): void {
    if (tab === activeTab.value) return
    void router.replace({ query: { ...route.query, tab } })
  }

  watch(
    () => route.query.tab,
    (value) => {
      if (value === undefined) return
      if (typeof value !== 'string' || !(TABS as readonly string[]).includes(value)) {
        void router.replace({ query: { ...route.query, tab: 'wish' } })
      }
    },
    { immediate: true }
  )

  return { activeTab, setTab, tabs: TABS }
}

export type { JournalTab }

export function useJournalTabMeta(active: Ref<JournalTab>) {
  return computed(() => active.value)
}