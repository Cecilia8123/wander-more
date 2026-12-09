<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import ScheduleRow from './ScheduleRow.vue'
import PendingSpots from './PendingSpots.vue'
import JourneySwitcher from './JourneySwitcher.vue'
import WmButton from '@/components/base/WmButton.vue'
import { MSG } from '@/constants/messages'
import { SCHEDULE_MAX } from '@/constants/limits'
import { isRealDate, validateJourneyDates, validateTheme } from '@/services/validators'
import { journeyDayDates } from '@/services/journeyDates'
import { useUserStore } from '@/stores/useUserStore'
import { useToast } from '@/composables/useToast'
import { useAuthGate } from '@/composables/useAuthGate'
import type { JourneyItem, JourneyInput, ScheduleItem } from '@/types/domain'

const emit = defineEmits<{ dirty: [value: boolean]; saved: [] }>()

const user = useUserStore()
const toast = useToast()
const auth = useAuthGate()

const theme = ref('')
const startDate = ref('')
const endDate = ref('')
const rows = ref<ScheduleItem[]>([])
const activeId = ref<string | null>(null)
const themeError = ref<string | null>(null)
const dateError = ref<string | null>(null)
const rowErrors = ref<Record<string, string>>({})
const initialSnapshot = ref('')
const saving = ref(false)

let seq = 0
function emptyRow(date = ''): ScheduleItem {
  seq += 1
  return {
    id: `row-${Date.now().toString(36)}-${seq}`,
    date,
    place: '',
    plan: '',
    stay: '',
    note: ''
  }
}

const snapshot = computed(() =>
  JSON.stringify({
    theme: theme.value,
    startDate: startDate.value,
    endDate: endDate.value,
    rows: rows.value.map((row) => ({
      date: row.date,
      place: row.place,
      plan: row.plan,
      stay: row.stay,
      note: row.note
    }))
  })
)

const isDirty = computed(() => initialSnapshot.value !== '' && snapshot.value !== initialSnapshot.value)

watch(isDirty, (value) => emit('dirty', value), { immediate: true })

const days = computed(() => rows.value.map((row) => row.date))

const derivedDates = computed(() => journeyDayDates(startDate.value, endDate.value))
const tripDays = computed(() => derivedDates.value.length)
const daysOverLimit = computed(() => tripDays.value > SCHEDULE_MAX)

function syncRowsWithDates(): void {
  const dates = derivedDates.value.slice(0, SCHEDULE_MAX)
  if (dates.length === 0) return
  const next = dates.map((date, index) => {
    const current = rows.value[index]
    return current ? { ...current, date } : emptyRow(date)
  })
  const unchanged =
    next.length === rows.value.length &&
    next.every((row, index) => {
      const current = rows.value[index]
      return (
        current !== undefined &&
        row.id === current.id &&
        row.date === current.date &&
        row.place === current.place &&
        row.plan === current.plan &&
        row.stay === current.stay &&
        row.note === current.note
      )
    })
  if (!unchanged) rows.value = next
}

let overLimitNotified = false
watch([startDate, endDate], () => {
  syncRowsWithDates()
  if (daysOverLimit.value) {
    if (!overLimitNotified) {
      toast.info(MSG.journeyDaysOverLimit)
      overLimitNotified = true
    }
  } else {
    overLimitNotified = false
  }
})

const pendingSpots = computed(() => user.pendingSpots)

const hasJourneys = computed(() => user.journeys.length > 0)

function loadJourney(journey: JourneyItem | null): void {
  activeId.value = journey?.id ?? null
  theme.value = journey?.theme ?? ''
  startDate.value = journey?.startDate ?? ''
  endDate.value = journey?.endDate ?? ''
  rows.value =
    journey && journey.schedules.length > 0
      ? journey.schedules.map((row) => ({ ...row }))
      : [emptyRow(journey?.startDate ?? '')]
  syncRowsWithDates()
  themeError.value = null
  dateError.value = null
  rowErrors.value = {}
  initialSnapshot.value = snapshot.value
  overLimitNotified = daysOverLimit.value
}

function latestJourney(): JourneyItem | null {
  if (user.journeys.length === 0) return null
  return [...user.journeys].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null
}

onMounted(() => {
  const target = user.activeJourney ?? latestJourney()
  loadJourney(target)
})

watch(
  () => user.activeJourneyId,
  (id) => {
    if (!id || id === activeId.value) return
    const journey = user.journeys.find((item) => item.id === id)
    if (journey && !isDirty.value) loadJourney(journey)
  }
)

function selectJourney(id: string): void {
  const journey = user.journeys.find((item) => item.id === id)
  if (!journey) return
  user.setActiveJourney(id)
  loadJourney(journey)
}

function createJourney(): void {
  if (isDirty.value) {
    toast.info(MSG.journeyUnsaved)
    return
  }
  loadJourney(null)
}

function addRow(): void {
  if (rows.value.length >= SCHEDULE_MAX) {
    toast.info(MSG.journeyScheduleMax)
    return
  }
  rows.value.push(emptyRow(endDate.value || startDate.value))
}

function removeRow(index: number): void {
  if (rows.value.length <= 1) {
    toast.info(MSG.journeyScheduleMin)
    return
  }
  rows.value.splice(index, 1)
}

function updateRow(index: number, next: ScheduleItem): void {
  rows.value[index] = next
  delete rowErrors.value[next.id]
}

function assignSpot(spotId: string, dayIndex: number): void {
  const spot = pendingSpots.value.find((item) => item.id === spotId)
  const row = rows.value[dayIndex]
  if (!spot || !row) return
  row.place = row.place ? `${row.place} / ${spot.name}` : spot.name
  if (!row.plan) row.plan = `去${spot.name}`
  delete rowErrors.value[row.id]
}

function removePending(spotId: string): void {
  user.removeFromPending(spotId)
}

function validate(): boolean {
  themeError.value = validateTheme(theme.value)
  if (!startDate.value || !isRealDate(startDate.value)) {
    dateError.value = MSG.journeyDateRequired
  } else {
    dateError.value = validateJourneyDates(endDate.value, { startDate: startDate.value })
  }
  const nextRowErrors: Record<string, string> = {}
  for (const row of rows.value) {
    if (!isRealDate(row.date) || row.place.trim().length === 0) {
      nextRowErrors[row.id] = MSG.journeyRowInvalid
    }
  }
  rowErrors.value = nextRowErrors
  return !themeError.value && !dateError.value && Object.keys(nextRowErrors).length === 0
}

function save(): void {
  if (!user.isLoggedIn) {
    auth.requireAuth({ type: 'journal' })
    return
  }
  if (!validate()) {
    toast.error(MSG.journeyRowInvalid)
    return
  }
  if (saving.value) return
  saving.value = true
  const input: JourneyInput = {
    ...(activeId.value ? { id: activeId.value } : {}),
    theme: theme.value.trim(),
    startDate: startDate.value,
    endDate: endDate.value,
    schedules: rows.value.map((row) => ({ ...row })),
    pendingSpotIds: pendingSpots.value.map((spot) => spot.id)
  }
  const saved = user.saveJourney(input)
  activeId.value = saved.id
  initialSnapshot.value = snapshot.value
  saving.value = false
  toast.success(MSG.journeySaved)
  emit('saved')
}

function discard(): void {
  const journey = user.journeys.find((item) => item.id === activeId.value) ?? null
  loadJourney(journey)
}

defineExpose({ isDirty, discard, save })
</script>

<template>
  <section class="wm-planner wm-journal-sheet" aria-label="行程规划">
    <header class="wm-planner__head">
      <h2 class="wm-planner__title">{{ MSG.tabJourney }}</h2>
      <p class="wm-planner__hint">
        {{ hasJourneys ? MSG.journeySavedCount.replace('{n}', String(user.journeys.length)) : '确定旅行主题与行程安排' }}
      </p>
    </header>

    <JourneySwitcher
      v-if="hasJourneys"
      :journeys="user.journeys"
      :active-id="activeId"
      @select="selectJourney"
      @create="createJourney"
    />

    <form class="wm-planner__form" novalidate @submit.prevent="save">
      <div class="wm-planner__field" :class="{ 'is-error': themeError }">
        <label class="wm-planner__label" for="journey-theme">{{ MSG.journeyTheme }}</label>
        <input
          id="journey-theme"
          v-model="theme"
          class="wm-field__input"
          type="text"
          maxlength="30"
          :placeholder="MSG.journeyThemePlaceholder"
          :aria-invalid="themeError ? 'true' : 'false'"
          :aria-describedby="themeError ? 'theme-error' : undefined"
        />
        <p v-if="themeError" id="theme-error" class="wm-field__error" role="alert">{{ themeError }}</p>
      </div>

      <div class="wm-planner__dates">
        <div class="wm-planner__field">
          <label class="wm-planner__label" for="journey-start">{{ MSG.journeyStart }}</label>
          <input id="journey-start" v-model="startDate" class="wm-field__input" type="date" />
        </div>
        <div class="wm-planner__field">
          <label class="wm-planner__label" for="journey-end">{{ MSG.journeyEnd }}</label>
          <input id="journey-end" v-model="endDate" class="wm-field__input" type="date" />
        </div>
      </div>
      <p v-if="tripDays > 0" class="wm-planner__days">
        <span class="wm-planner__days-num">{{ MSG.journeyDays.replace('{n}', String(tripDays)) }}</span>
        <span class="wm-planner__days-hint">
          {{ daysOverLimit ? MSG.journeyDaysOverLimit : MSG.journeyDaysAuto }}
        </span>
      </p>
      <p v-else class="wm-planner__days wm-planner__days--empty">
        {{ MSG.journeyDaysPlaceholder }}
      </p>
      <p v-if="dateError" class="wm-field__error" role="alert">{{ dateError }}</p>

      <div class="wm-planner__rows">
        <ScheduleRow
          v-for="(row, index) in rows"
          :key="row.id"
          :row="row"
          :index="index"
          :can-remove="tripDays === 0 && rows.length > 1"
          @update="(next) => updateRow(index, next)"
          @remove="removeRow(index)"
        />
      </div>

      <p v-for="(message, id) in rowErrors" :key="id" class="wm-field__error" role="alert">
        {{ message }}
      </p>

      <div v-if="tripDays === 0" class="wm-planner__row-actions">
        <WmButton variant="ghost" size="sm" @click="addRow">
          + {{ MSG.journeyAddRow }}（{{ rows.length }}/{{ SCHEDULE_MAX }}）
        </WmButton>
      </div>

      <PendingSpots
        :spots="pendingSpots"
        :days="days"
        @assign="assignSpot"
        @remove="removePending"
      />

      <div class="wm-planner__save">
        <WmButton type="submit" :loading="saving">{{ MSG.journeySave }}</WmButton>
        <span v-if="isDirty" class="wm-planner__dirty">有未保存的修改</span>
      </div>
    </form>
  </section>
</template>

<style scoped lang="scss">
.wm-planner {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-planner__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wm-sp-2);
}

.wm-planner__title {
  font-size: var(--wm-fs-h2);
}

.wm-planner__hint {
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-planner__form {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-planner__field {
  display: grid;
  gap: 4px;
}

.wm-planner__label {
  color: var(--wm-ink);
  font-size: var(--wm-fs-sm);
  font-weight: 600;
}

.wm-planner__dates {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-planner__days {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
}

.wm-planner__days-num {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(200, 85, 61, 0.1);
  color: var(--wm-accent-press);
  font-weight: 600;
}

.wm-planner__days--empty {
  color: var(--wm-secondary);
}

.wm-planner__rows {
  display: grid;
  gap: var(--wm-sp-2);
}

.wm-planner__row-actions {
  display: flex;
  justify-content: flex-start;
}

.wm-planner__save {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wm-sp-3);
  padding-top: var(--wm-sp-2);
}

.wm-planner__dirty {
  color: var(--wm-accent-press);
  font-size: var(--wm-fs-xs);
}

@include wm-up(tablet) {
  .wm-planner__dates {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>