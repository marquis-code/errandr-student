<template>
  <section class="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">Order Timeline</p>
        <h3 class="mt-1 text-[17px] font-black tracking-tight text-gray-900">Every step, every detail</h3>
      </div>
      <span
        v-if="staleLevel"
        class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider"
        :class="staleLevel === 'red' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'"
      >
        {{ staleLevel === 'red' ? 'Needs attention' : 'Waiting' }}
      </span>
    </div>

    <div
      v-if="staleLevel"
      class="mt-3 flex items-start gap-3 rounded-xl border p-3"
      :class="staleLevel === 'red' ? 'border-rose-100 bg-rose-50/70 text-rose-700' : 'border-amber-100 bg-amber-50/70 text-amber-800'"
    >
      <span class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/80 text-xs font-black">!</span>
      <div class="min-w-0">
        <p class="text-xs font-black">No movement for {{ formatDuration(currentStepMs) }}</p>
        <p class="mt-0.5 text-[11px] font-medium opacity-80">
          Last event: {{ lastEvent?.title || 'Order created' }} · {{ formatDate(lastEvent?.at || orderCreatedAt) }}
        </p>
      </div>
    </div>

    <div v-if="events.length" class="mt-4 grid grid-cols-3 gap-2">
      <div class="min-w-0 rounded-xl border border-gray-100 bg-gray-50/60 p-2.5">
        <p class="text-[9px] font-black uppercase tracking-wider text-gray-400">Order age</p>
        <p class="mt-1 truncate text-sm font-black text-gray-900">{{ formatDuration(orderAgeMs) }}</p>
      </div>
      <div class="min-w-0 rounded-xl border border-gray-100 bg-gray-50/60 p-2.5">
        <p class="text-[9px] font-black uppercase tracking-wider text-gray-400">{{ active ? 'In this step' : 'Final step' }}</p>
        <p class="mt-1 truncate text-sm font-black" :class="staleLevel === 'red' ? 'text-rose-600' : 'text-gray-900'">{{ formatDuration(currentStepMs) }}</p>
      </div>
      <div class="min-w-0 rounded-xl border border-gray-100 bg-gray-50/60 p-2.5">
        <p class="text-[9px] font-black uppercase tracking-wider text-gray-400">Last event</p>
        <p class="mt-1 truncate text-sm font-black text-gray-900">{{ lastEvent?.title || '—' }}</p>
      </div>
    </div>

    <div v-if="!events.length" class="mt-4 rounded-xl bg-gray-50 p-4 text-xs font-medium text-gray-500">
      No timeline events recorded yet.
    </div>

    <ol v-else class="relative mt-5 space-y-0 border-l-2 border-gray-100 ml-1.5">
      <li v-for="(event, index) in events" :key="event.id || index" class="relative pb-5 pl-4 last:pb-0">
        <span
          class="absolute -left-[7px] top-1 flex h-3 w-3 items-center justify-center rounded-full border-2 border-white shadow-sm"
          :class="event.isLatest ? (active ? 'bg-[#FF5C1A] ring-4 ring-[#FF5C1A]/10' : 'bg-gray-900') : 'bg-gray-300'"
        ></span>
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-[13px] font-black leading-snug text-gray-900">
              {{ event.title }}
              <span v-if="event.isLatest && active" class="ml-1 rounded-full bg-orange-50 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-[#FF5C1A]">Current</span>
            </p>
            <div class="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                class="rounded-full border px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide"
                :class="actorClass(event.actorRole || event.actor?.role)"
              >
                {{ event.actorLabel || event.actor?.label || 'System' }}{{ event.actorName ? ` · ${event.actorName}` : '' }}
              </span>
              <span v-if="event.elapsedFromPreviousMs != null" class="text-[9px] font-bold text-gray-400">
                +{{ formatDuration(event.elapsedFromPreviousMs) }}
              </span>
            </div>
          </div>
          <time class="shrink-0 text-right text-[10px] font-bold leading-tight text-gray-400">
            {{ formatDate(event.at) }}
          </time>
        </div>
        <p v-if="event.note" class="mt-1.5 whitespace-pre-line break-words text-[11px] font-medium leading-relaxed text-gray-600">{{ event.note }}</p>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{
  timeline?: any[];
  summary?: any;
}>();

const now = ref(Date.now());
let ticker: any;

onMounted(() => {
  ticker = setInterval(() => { now.value = Date.now(); }, 30000);
});
onUnmounted(() => {
  if (ticker) clearInterval(ticker);
});

const events = computed(() => (Array.isArray(props.timeline) ? props.timeline : []));
const lastEvent = computed(() => events.value[events.value.length - 1] || null);
const terminalStatuses = ['delivered', 'cancelled', 'refunded', 'disputed'];
const status = computed(() => String(props.summary?.status || lastEvent.value?.status || '').toLowerCase());
const active = computed(() => props.summary?.active ?? !terminalStatuses.includes(status.value));
const orderCreatedAt = computed(() => props.summary?.orderCreatedAt || events.value[0]?.at || new Date());
const currentStepStartedAt = computed(() => props.summary?.currentStepStartedAt || lastEvent.value?.at || orderCreatedAt.value);
const orderAgeMs = computed(() => Math.max(0, now.value - new Date(orderCreatedAt.value).getTime()));
const currentStepMs = computed(() => Math.max(0, now.value - new Date(currentStepStartedAt.value).getTime()));
const amberAfterMs = computed(() => Number(props.summary?.amberAfterMs || 2 * 60 * 60 * 1000));
const redAfterMs = computed(() => Number(props.summary?.redAfterMs || 24 * 60 * 60 * 1000));
const staleLevel = computed(() => {
  if (!active.value || status.value === 'scheduled') return null;
  if (currentStepMs.value >= redAfterMs.value) return 'red';
  if (currentStepMs.value >= amberAfterMs.value) return 'amber';
  return null;
});

function formatDuration(ms: any): string {
  const value = Number(ms);
  if (!Number.isFinite(value) || value <= 0) return 'just now';
  const minutes = Math.floor(value / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  if (hours < 24) return remMinutes ? `${hours}h ${remMinutes}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours ? `${days}d ${remHours}h` : `${days}d`;
}

function formatDate(value: any): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const today = new Date(now.value);
  const sameDay = date.toDateString() === today.toDateString();
  const yesterday = new Date(now.value - 86400000);
  const isYesterday = date.toDateString() === yesterday.toDateString();
  const day = sameDay ? 'Today' : isYesterday ? 'Yesterday' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

function actorClass(role?: string): string {
  switch (String(role || '').toLowerCase()) {
    case 'customer': return 'border-sky-100 bg-sky-50 text-sky-700';
    case 'errander': return 'border-orange-100 bg-orange-50 text-orange-700';
    case 'vendor': return 'border-violet-100 bg-violet-50 text-violet-700';
    case 'admin': return 'border-gray-200 bg-gray-100 text-gray-700';
    default: return 'border-gray-200 bg-gray-100 text-gray-600';
  }
}
</script>
