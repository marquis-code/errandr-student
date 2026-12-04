<template>
  <div ref="rootRef" class="relative">
    <button
      ref="triggerRef"
      type="button"
      class="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent bg-gray-50 px-3 py-2 text-left text-base transition-all hover:border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20"
      :class="[open ? 'border-[#FF5C1A] bg-white' : '', modelValue ? '' : 'text-gray-400']"
      :aria-expanded="open"
      @click.stop="toggle"
    >
      <span :class="modelValue ? 'font-medium text-gray-900' : ''">{{ label }}</span>
      <CalendarDays class="h-4 w-4 shrink-0 text-gray-400" />
    </button>

    <div
      v-if="open"
      class="absolute right-0 z-[70] w-[288px] rounded-xl border border-gray-100 bg-white p-3 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]"
      :class="openUp ? 'bottom-full mb-1' : 'top-full mt-1'"
    >
      <!-- Header: month and year are themselves buttons, so 1999 → today is two taps -->
      <div class="mb-2 flex items-center justify-between gap-1">
        <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gray-100 text-gray-600" @click.stop="step(view === 'days' ? -1 : -12)">
          <ChevronLeft class="h-4 w-4" />
        </button>

        <div class="flex items-center gap-1">
          <button
            type="button"
            class="rounded-lg px-2 py-1 text-sm font-bold text-gray-900 hover:bg-gray-50"
            @click.stop="view = view === 'months' ? 'days' : 'months'"
          >{{ monthShort }}</button>
          <button
            type="button"
            class="rounded-lg px-2 py-1 text-sm font-bold text-gray-900 hover:bg-gray-50"
            @click.stop="openYears"
          >{{ view === 'years' ? yearPageLabel : cursorYear }}</button>
        </div>

        <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gray-100 text-gray-600" @click.stop="step(view === 'days' ? 1 : 12)">
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>

      <!-- Days -->
      <template v-if="view === 'days'">
        <div class="grid grid-cols-7 gap-0.5">
          <span v-for="d in ['M', 'T', 'W', 'T', 'F', 'S', 'S']" :key="d" class="py-1 text-center text-[10px] font-bold text-gray-400">{{ d }}</span>
        </div>
        <div class="grid grid-cols-7 gap-0.5">
          <button
            v-for="day in days"
            :key="day.key"
            type="button"
            class="aspect-square rounded-lg text-[12px] font-medium transition-colors"
            :class="[
              !day.inMonth ? 'text-gray-300' : 'text-gray-900 hover:bg-gray-50',
              day.selected ? '!bg-[#FF5C1A] !font-bold !text-white' : '',
              day.isToday && !day.selected ? 'ring-1 ring-gray-200' : '',
            ]"
            @click.stop="pick(day.date)"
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

      <div class="mt-2 flex items-center justify-between border-t border-gray-100 pt-2">
        <button type="button" class="rounded-md px-2 py-1 text-[11px] font-bold text-[#FF5C1A]" @click.stop="pickToday">Today</button>
        <button v-if="modelValue" type="button" class="rounded-md px-2 py-1 text-[11px] font-bold text-gray-500 hover:bg-gray-50" @click.stop="clear">Clear date</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-vue-next'

/**
 * Date picker with a real month and year jump.
 *
 * Stepping month-by-month is fine for next week's delivery and unusable for a date of birth — 1999 is 300 taps away. Tapping the
 * month or the year in the header switches to a grid, so any date is two taps and one day.
 */
const props = withDefaults(
  defineProps<{ modelValue: string | null; placeholder?: string; defaultYear?: number }>(),
  { placeholder: 'Select date', defaultYear: 0 },
)

const emit = defineEmits<{ 'update:modelValue': [string | null] }>()

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const parseDate = (value?: string | null) => {
  if (!value) return null
  const parts = String(value).slice(0, 10).split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

const open = ref(false)
const openUp = ref(false)
const view = ref<'days' | 'months' | 'years'>('days')
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const cursor = ref(new Date())
const yearPageStart = ref(2000)

const selectedDate = computed(() => parseDate(props.modelValue))
const cursorYear = computed(() => cursor.value.getFullYear())
const cursorMonth = computed(() => cursor.value.getMonth())
const monthShort = computed(() => MONTHS[cursorMonth.value])
const yearPageLabel = computed(() => `${yearPageStart.value} – ${yearPageStart.value + 11}`)

const yearChoices = computed(() => Array.from({ length: 12 }, (_, i) => yearPageStart.value + i))

const label = computed(() =>
  selectedDate.value
    ? selectedDate.value.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : props.placeholder,
)

const sameDay = (a: Date | null, b: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

const days = computed(() => {
  const first = new Date(cursor.value.getFullYear(), cursor.value.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset)
  const today = new Date()
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      date,
      inMonth: date.getMonth() === cursor.value.getMonth(),
      selected: sameDay(date, selectedDate.value),
      isToday: sameDay(date, today),
    }
  })
})

const toggle = () => {
  open.value = !open.value
  if (open.value) {
    view.value = 'days'
    const base = selectedDate.value || (props.defaultYear ? new Date(props.defaultYear, 0, 1) : new Date())
    cursor.value = new Date(base)
    yearPageStart.value = cursor.value.getFullYear() - (cursor.value.getFullYear() % 12)
    const rect = triggerRef.value?.getBoundingClientRect()
    if (rect) openUp.value = window.innerHeight - rect.bottom < 360 && rect.top > 360
  }
}

const close = () => { open.value = false }

/** In the day view this moves a month; in the year grid it moves a decade. */
const step = (delta: number) => {
  if (view.value === 'years') {
    yearPageStart.value += delta
  } else {
    cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + delta, 1)
  }
}

const openYears = () => {
  view.value = 'years'
  yearPageStart.value = cursorYear.value - (cursorYear.value % 12)
}

const chooseMonth = (month: number) => {
  cursor.value = new Date(cursor.value.getFullYear(), month, 1)
  view.value = 'days'
}

const chooseYear = (year: number) => {
  cursor.value = new Date(year, cursor.value.getMonth(), 1)
  view.value = 'days'
}

const pick = (date: Date) => {
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  emit('update:modelValue', iso)
  close()
}

const pickToday = () => pick(new Date())

const clear = () => {
  emit('update:modelValue', null)
  close()
}

const onDocumentPointerDown = (event: Event) => {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) close()
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown, true))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown, true))
</script>
