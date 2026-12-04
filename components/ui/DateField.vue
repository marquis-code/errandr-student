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

    <!-- Inline for the same reason as SelectField: a teleported panel under a drawer loses the stacking fight. -->
    <div
      v-if="open"
      class="absolute right-0 z-[70] w-[268px] rounded-xl border border-gray-100 bg-white p-3 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]"
      :class="openUp ? 'bottom-full mb-1' : 'top-full mt-1'"
    >
      <div class="mb-2 flex items-center justify-between">
        <button type="button" class="grid h-8 w-8 place-items-center rounded-full border border-gray-100 text-gray-600" @click.stop="shift(-1)">
          <ChevronLeft class="h-4 w-4" />
        </button>
        <p class="text-sm font-bold text-gray-900">{{ monthLabel }}</p>
        <button type="button" class="grid h-8 w-8 place-items-center rounded-full border border-gray-100 text-gray-600" @click.stop="shift(1)">
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>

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
        >
          {{ day.date.getDate() }}
        </button>
      </div>

      <button v-if="modelValue" type="button" class="mt-2 w-full rounded-lg border border-gray-100 py-1.5 text-[11px] font-bold text-gray-500 hover:bg-gray-50" @click.stop="clear">
        Clear date
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = withDefaults(defineProps<{ modelValue: string | null; placeholder?: string }>(), {
  placeholder: 'Select date',
})

const emit = defineEmits<{ 'update:modelValue': [string | null] }>()

const parseDate = (value?: string | null) => {
  if (!value) return null
  const parts = String(value).slice(0, 10).split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

const open = ref(false)
const openUp = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const cursor = ref(new Date())
const selectedDate = computed(() => parseDate(props.modelValue))

const label = computed(() =>
  selectedDate.value
    ? selectedDate.value.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : props.placeholder,
)

const monthLabel = computed(() => cursor.value.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }))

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
    cursor.value = selectedDate.value ? new Date(selectedDate.value) : new Date()
    if (triggerRef.value) {
      const rect = triggerRef.value.getBoundingClientRect()
      openUp.value = window.innerHeight - rect.bottom < 340 && rect.top > 340
    }
  }
}

const close = () => { open.value = false }

const shift = (delta: number) => {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + delta, 1)
}

const pick = (date: Date) => {
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  emit('update:modelValue', iso)
  close()
}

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
