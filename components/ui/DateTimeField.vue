<template>
  <div ref="rootRef" class="relative">
    <button
      ref="triggerRef"
      type="button"
      :disabled="disabled"
      class="flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all"
      :class="[
        disabled ? 'cursor-not-allowed opacity-60' : 'hover:border-gray-300',
        open ? 'border-[#FF5C1A] bg-white ring-4 ring-[#FF5C1A]/10' : 'border-gray-200 bg-gray-50',
        modelValue ? 'font-bold text-gray-900' : 'font-medium text-gray-400',
      ]"
      :aria-expanded="open"
      aria-haspopup="dialog"
      @click="toggle"
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <CalendarClock class="h-4 w-4 shrink-0 text-[#FF5C1A]" />
        <span class="truncate">{{ displayLabel }}</span>
      </span>
      <ChevronDown class="h-4 w-4 shrink-0 text-gray-400 transition-transform" :class="open ? 'rotate-180' : ''" />
    </button>

    <Teleport to="body">
      <Transition name="datetime-backdrop">
        <div
          v-if="open && isSheet"
          aria-hidden="true"
          class="fixed inset-0 z-[999] bg-gray-900/40 backdrop-blur-[1px]"
          @click="close"
        />
      </Transition>
      <Transition :name="isSheet ? 'datetime-sheet' : 'datetime-pop'" @after-enter="placePopover">
        <div
          v-if="open"
          ref="popoverRef"
          role="dialog"
          :aria-modal="isSheet ? 'true' : undefined"
          aria-label="Choose delivery date and time"
          class="datetime-panel fixed z-[1000] max-h-[calc(100vh-24px)] overflow-y-auto rounded-2xl border border-gray-100 bg-white p-3 shadow-[0_22px_50px_-20px_rgba(15,23,42,0.45)]"
          :class="{ 'is-sheet': isSheet }"
          :style="popoverStyle"
        >
        <!-- Header: months and years are tappable, so any date is a couple of taps away -->
        <div class="mb-2 flex items-center justify-between gap-1">
          <button
            type="button"
            aria-label="Previous month"
            class="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gray-100 text-gray-600 transition-colors hover:bg-gray-50"
            @click.stop="step(-1)"
          >
            <ChevronLeft class="h-4 w-4" />
          </button>

          <div class="flex items-center gap-1">
            <button
              type="button"
              class="rounded-lg px-2 py-1 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-50"
              @click.stop="view = view === 'months' ? 'days' : 'months'"
            >{{ monthShort }}</button>
            <button
              type="button"
              class="rounded-lg px-2 py-1 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-50"
              @click.stop="openYears"
            >{{ view === 'years' ? yearPageLabel : cursorYear }}</button>
          </div>

          <button
            type="button"
            aria-label="Next month"
            class="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gray-100 text-gray-600 transition-colors hover:bg-gray-50"
            @click.stop="step(1)"
          >
            <ChevronRight class="h-4 w-4" />
          </button>
        </div>

        <!-- Days -->
        <template v-if="view === 'days'">
          <div class="grid grid-cols-7 gap-0.5">
            <span v-for="d in WEEKDAYS" :key="d" class="py-1 text-center text-[10px] font-bold text-gray-400">{{ d }}</span>
          </div>
          <div class="grid grid-cols-7 gap-0.5">
            <button
              v-for="day in days"
              :key="day.key"
              type="button"
              :disabled="day.disabled"
              :aria-label="day.ariaLabel"
              :aria-pressed="day.selected"
              class="aspect-square rounded-lg text-[12px] font-medium transition-colors"
              :class="[
                day.disabled ? 'cursor-not-allowed text-gray-300' : 'text-gray-900 hover:bg-gray-50',
                day.selected ? '!bg-[#FF5C1A] !font-bold !text-white' : '',
                day.isToday && !day.selected && !day.disabled ? 'ring-1 ring-gray-200' : '',
              ]"
              @click.stop="pickDate(day.date)"
            >{{ day.date.getDate() }}</button>
          </div>
        </template>

        <!-- Months -->
        <div v-else-if="view === 'months'" class="grid grid-cols-3 gap-1">
          <button
            v-for="(m, i) in MONTHS"
            :key="m"
            type="button"
            class="rounded-lg py-2 text-[12px] font-semibold transition-colors hover:bg-gray-50"
            :class="i === cursorMonth ? 'bg-[#FF5C1A] text-white' : 'text-gray-800'"
            @click.stop="chooseMonth(i)"
          >{{ m }}</button>
        </div>

        <!-- Years -->
        <div v-else class="grid grid-cols-4 gap-1">
          <button
            v-for="y in yearChoices"
            :key="y"
            type="button"
            class="rounded-lg py-2 text-[12px] font-semibold transition-colors hover:bg-gray-50"
            :class="y === cursorYear ? 'bg-[#FF5C1A] text-white' : 'text-gray-800'"
            @click.stop="chooseYear(y)"
          >{{ y }}</button>
        </div>

        <!-- Time -->
        <div class="mt-3 border-t border-gray-100 pt-3">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400">Time</span>
            <span class="text-[11px] font-semibold text-gray-500">{{ formatTime(draftHour, draftMinute) }}</span>
          </div>

          <div class="flex items-center justify-center gap-3">
            <div class="flex flex-col items-center">
              <button
                type="button"
                aria-label="Later hour"
                class="grid h-7 w-20 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-50"
                @click.stop="stepHour(1)"
              ><ChevronUp class="h-4 w-4" /></button>
              <span class="grid h-11 w-20 place-items-center rounded-xl bg-gray-50 text-xl font-black tabular-nums text-gray-900">{{ hourDisplay }}</span>
              <button
                type="button"
                aria-label="Earlier hour"
                class="grid h-7 w-20 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-50"
                @click.stop="stepHour(-1)"
              ><ChevronDown class="h-4 w-4" /></button>
            </div>

            <span class="pt-1 text-2xl font-bold text-gray-300">:</span>

            <div class="flex flex-col items-center">
              <button
                type="button"
                aria-label="Later minute"
                class="grid h-7 w-20 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-50"
                @click.stop="stepMinute(1)"
              ><ChevronUp class="h-4 w-4" /></button>
              <span class="grid h-11 w-20 place-items-center rounded-xl bg-gray-50 text-xl font-black tabular-nums text-gray-900">{{ minuteDisplay }}</span>
              <button
                type="button"
                aria-label="Earlier minute"
                class="grid h-7 w-20 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-50"
                @click.stop="stepMinute(-1)"
              ><ChevronDown class="h-4 w-4" /></button>
            </div>

            <div class="flex flex-col gap-1 self-center">
              <button
                type="button"
                class="rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors"
                :class="period === 'AM' ? 'bg-[#FF5C1A] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
                @click.stop="setPeriod('AM')"
              >AM</button>
              <button
                type="button"
                class="rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors"
                :class="period === 'PM' ? 'bg-[#FF5C1A] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
                @click.stop="setPeriod('PM')"
              >PM</button>
            </div>
          </div>

          <p v-if="invalidNote" class="mt-2 text-[11px] font-semibold leading-snug text-rose-600">{{ invalidNote }}</p>
        </div>

        <div class="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <button
            v-if="modelValue"
            type="button"
            class="rounded-md px-2 py-1 text-[11px] font-bold text-gray-500 transition-colors hover:bg-gray-50"
            @click.stop="clear"
          >Clear</button>
          <div class="ml-auto flex items-center gap-2">
            <button
              type="button"
              class="rounded-lg px-3 py-2 text-[12px] font-bold text-gray-600 transition-colors hover:bg-gray-50"
              @click.stop="close"
            >Cancel</button>
            <button
              type="button"
              :disabled="invalid"
              class="rounded-lg bg-[#FF5C1A] px-4 py-2 text-[12px] font-bold text-white transition-all hover:bg-[#E54D12] disabled:cursor-not-allowed disabled:opacity-40"
              @click.stop="apply"
            >Apply</button>
          </div>
        </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CalendarClock, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    min?: string
    disabled?: boolean
    placeholder?: string
    allowedWeekdays?: string[] | null
    minuteStep?: number
  }>(),
  {
    modelValue: '',
    min: '',
    disabled: false,
    placeholder: 'Select a date and time',
    allowedWeekdays: null,
    minuteStep: 5,
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const WEEKDAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const open = ref(false)
const isSheet = ref(false)
const popoverStyle = ref<Record<string, string>>({})
const view = ref<'days' | 'months' | 'years'>('days')
const cursor = ref(new Date())
const draftDate = ref(new Date())
const draftHour = ref(12)
const draftMinute = ref(0)
const yearPageStart = ref(2000)
let resizeObserver: ResizeObserver | null = null

const parseDateTime = (value?: string | null): Date | null => {
  if (!value) return null
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/)
  if (!match) return null
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    0,
    0,
  )
  return Number.isNaN(date.getTime()) ? null : date
}

const toModelValue = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const formatDateTime = (date: Date) => {
  const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  return `${day} · ${formatTime(date.getHours(), date.getMinutes())}`
}

const formatTime = (hour24: number, minute: number) => {
  const period = hour24 >= 12 ? 'PM' : 'AM'
  return `${hour24 % 12 || 12}:${String(minute).padStart(2, '0')} ${period}`
}

const roundUpToStep = (date: Date) => {
  const step = Math.max(1, Number(props.minuteStep) || 5)
  const stepMs = step * 60 * 1000
  return new Date(Math.ceil(date.getTime() / stepMs) * stepMs)
}

const selectedDate = computed(() => parseDateTime(props.modelValue))
const minDate = computed(() => parseDateTime(props.min))
const allowedSet = computed(() => {
  const values = Array.isArray(props.allowedWeekdays) ? props.allowedWeekdays : []
  return new Set(values.map((value) => String(value || '').trim().toLowerCase()).filter(Boolean))
})

const displayLabel = computed(() => {
  if (!selectedDate.value) return props.placeholder
  return formatDateTime(selectedDate.value)
})

const cursorYear = computed(() => cursor.value.getFullYear())
const cursorMonth = computed(() => cursor.value.getMonth())
const monthShort = computed(() => MONTHS[cursorMonth.value])
const yearChoices = computed(() => Array.from({ length: 12 }, (_, index) => yearPageStart.value + index))
const yearPageLabel = computed(() => `${yearPageStart.value} – ${yearPageStart.value + 11}`)

const sameDay = (a: Date | null, b: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

const isDayDisabled = (date: Date) => {
  if (minDate.value) {
    const floor = new Date(minDate.value.getFullYear(), minDate.value.getMonth(), minDate.value.getDate()).getTime()
    if (date.getTime() < floor) return true
  }
  if (allowedSet.value.size && !allowedSet.value.has(WEEKDAY_NAMES[date.getDay()])) return true
  return false
}

const dayLabel = (date: Date) =>
  date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const days = computed(() => {
  const first = new Date(cursorYear.value, cursorMonth.value, 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset)
  const today = new Date()
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    const inMonth = date.getMonth() === cursorMonth.value
    return {
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      date,
      inMonth,
      disabled: !inMonth || isDayDisabled(date),
      selected: sameDay(date, draftDate.value),
      isToday: sameDay(date, today),
      ariaLabel: dayLabel(date) + (isDayDisabled(date) ? ' unavailable' : ''),
    }
  })
})

const hour12 = computed(() => draftHour.value % 12 || 12)
const period = computed(() => (draftHour.value >= 12 ? 'PM' : 'AM'))
const hourDisplay = computed(() => String(hour12.value).padStart(2, '0'))
const minuteDisplay = computed(() => String(draftMinute.value).padStart(2, '0'))

const draftDateTime = computed(
  () => new Date(draftDate.value.getFullYear(), draftDate.value.getMonth(), draftDate.value.getDate(), draftHour.value, draftMinute.value),
)
const tooEarly = computed(() => !!minDate.value && draftDateTime.value.getTime() < minDate.value.getTime())
const blockedWeekday = computed(
  () => allowedSet.value.size > 0 && !allowedSet.value.has(WEEKDAY_NAMES[draftDate.value.getDay()]),
)
const invalid = computed(() => tooEarly.value || blockedWeekday.value)
const invalidNote = computed(() => {
  if (tooEarly.value && minDate.value) return `Earliest time is ${formatDateTime(minDate.value)}.`
  if (blockedWeekday.value) {
    const labels = Array.from(allowedSet.value).map((day) => day.charAt(0).toUpperCase() + day.slice(1))
    return `Deliveries are available only on ${labels.join(', ')}.`
  }
  return ''
})

const syncDraft = () => {
  const current = selectedDate.value
  const fallback = minDate.value && minDate.value.getTime() > Date.now() ? minDate.value : new Date()
  const base = current || roundUpToStep(fallback)
  draftDate.value = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  draftHour.value = base.getHours()
  draftMinute.value = base.getMinutes()
  cursor.value = new Date(base.getFullYear(), base.getMonth(), 1)
  yearPageStart.value = base.getFullYear() - (base.getFullYear() % 12)
}

const placePopover = async () => {
  await nextTick()
  if (isSheet.value) {
    popoverStyle.value = {}
    return
  }
  const trigger = triggerRef.value?.getBoundingClientRect()
  if (!trigger) return
  if (trigger.bottom <= 0 || trigger.top >= window.innerHeight) {
    close()
    return
  }
  const width = Math.min(320, window.innerWidth - 24)
  const height = popoverRef.value?.getBoundingClientRect().height || 430
  let left = trigger.left + trigger.width / 2 - width / 2
  left = Math.max(12, Math.min(left, window.innerWidth - width - 12))
  let top = trigger.bottom + 8
  if (top + height > window.innerHeight - 12 && trigger.top > height + 12) top = trigger.top - height - 8
  top = Math.max(12, Math.min(top, Math.max(12, window.innerHeight - height - 12)))
  popoverStyle.value = { top: `${top}px`, left: `${left}px`, width: `${width}px` }
}

const toggle = () => {
  if (props.disabled) return
  syncViewport()
  if (!open.value) {
    syncDraft()
    view.value = 'days'
  }
  open.value = !open.value
  if (open.value) requestAnimationFrame(() => { void placePopover() })
}

const close = () => {
  open.value = false
}

const apply = () => {
  if (invalid.value) return
  emit('update:modelValue', toModelValue(draftDateTime.value))
  close()
}

const clear = () => {
  emit('update:modelValue', '')
  close()
}

const step = (delta: number) => {
  if (view.value === 'years') {
    yearPageStart.value += delta * 12
  } else if (view.value === 'months') {
    cursor.value = new Date(cursorYear.value + delta, cursorMonth.value, 1)
  } else {
    cursor.value = new Date(cursorYear.value, cursorMonth.value + delta, 1)
  }
}

const openYears = () => {
  view.value = 'years'
  yearPageStart.value = cursorYear.value - (cursorYear.value % 12)
}

const chooseMonth = (month: number) => {
  cursor.value = new Date(cursorYear.value, month, 1)
  view.value = 'days'
}

const chooseYear = (year: number) => {
  cursor.value = new Date(year, cursorMonth.value, 1)
  view.value = 'days'
}

const pickDate = (date: Date) => {
  if (isDayDisabled(date)) return
  draftDate.value = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  if (minDate.value && sameDay(date, minDate.value)) {
    const candidate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), draftHour.value, draftMinute.value)
    if (candidate.getTime() < minDate.value.getTime()) {
      draftHour.value = minDate.value.getHours()
      draftMinute.value = minDate.value.getMinutes()
    }
  }
}

const stepHour = (delta: number) => {
  draftHour.value = (draftHour.value + delta + 24) % 24
}

const stepMinute = (delta: number) => {
  const stepSize = Math.max(1, Number(props.minuteStep) || 5)
  draftMinute.value = (draftMinute.value + delta * stepSize + 60) % 60
}

const setPeriod = (value: 'AM' | 'PM') => {
  const isPm = draftHour.value >= 12
  if (value === 'PM' && !isPm) draftHour.value += 12
  else if (value === 'AM' && isPm) draftHour.value -= 12
}

const syncViewport = () => {
  if (typeof window === 'undefined') return
  isSheet.value = window.innerWidth < 768
}

let bodyLocked = false
let previousBodyOverflow = ''
const syncBodyLock = () => {
  if (typeof document === 'undefined') return
  const shouldLock = open.value && isSheet.value
  if (shouldLock && !bodyLocked) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    bodyLocked = true
  } else if (!shouldLock && bodyLocked) {
    document.body.style.overflow = previousBodyOverflow
    bodyLocked = false
  }
}

const onPointerDown = (event: Event) => {
  if (!open.value) return
  const target = event.target as Node
  if (rootRef.value?.contains(target) || popoverRef.value?.contains(target)) return
  close()
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && open.value) close()
}

watch(() => props.modelValue, () => {
  if (!open.value) syncDraft()
}, { immediate: true })

watch(() => props.disabled, (disabled) => {
  if (disabled) close()
})

watch(isSheet, (sheet) => {
  if (!open.value) return
  if (sheet) {
    popoverStyle.value = {}
  } else {
    requestAnimationFrame(() => { void placePopover() })
  }
})

watch([open, isSheet], syncBodyLock)

watch(open, async (visible) => {
  resizeObserver?.disconnect()
  resizeObserver = null
  if (!visible) return
  await nextTick()
  if (typeof ResizeObserver === 'undefined' || !popoverRef.value) return
  resizeObserver = new ResizeObserver(() => { void placePopover() })
  resizeObserver.observe(popoverRef.value)
  void placePopover()
})

const onViewportChange = () => {
  syncViewport()
  if (!open.value) return
  requestAnimationFrame(() => { void placePopover() })
}

onMounted(() => {
  syncViewport()
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onViewportChange, true)
  window.addEventListener('resize', onViewportChange)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  if (bodyLocked) {
    document.body.style.overflow = previousBodyOverflow
    bodyLocked = false
  }
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onViewportChange, true)
  window.removeEventListener('resize', onViewportChange)
})
</script>

<style scoped>
.datetime-pop-enter-active,
.datetime-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.datetime-pop-enter-from,
.datetime-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.datetime-panel.is-sheet {
  top: auto !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  width: 100% !important;
  max-width: none !important;
  max-height: 92vh;
  border-right: 0;
  border-bottom: 0;
  border-left: 0;
  border-radius: 25px 25px 0 0;
  padding: 16px 16px calc(14px + env(safe-area-inset-bottom, 0px));
  box-shadow: 0 -24px 60px -20px rgba(15, 23, 42, 0.45);
}

@supports (height: 100dvh) {
  .datetime-panel.is-sheet {
    max-height: 92dvh;
  }
}

.datetime-backdrop-enter-active,
.datetime-backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.datetime-backdrop-enter-from,
.datetime-backdrop-leave-to {
  opacity: 0;
}

.datetime-sheet-enter-active {
  transition: transform 0.44s cubic-bezier(0.22, 1.2, 0.36, 1), opacity 0.2s ease;
}
.datetime-sheet-leave-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 1, 1), opacity 0.18s ease;
}
.datetime-sheet-enter-from,
.datetime-sheet-leave-to {
  transform: translateY(100%);
  opacity: 0.85;
}
</style>
