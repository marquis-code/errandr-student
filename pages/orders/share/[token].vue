<template>
  <div class="min-h-screen bg-[#FDFDFD] text-gray-900">
    <header class="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
      <NuxtLink to="/" class="flex items-center gap-2" aria-label="Erranders home">
        <img src="@/assets/img/logo-light.png" alt="Erranders" class="h-8 w-auto" />
      </NuxtLink>
      <span class="rounded-full border border-[#FFDDCC] bg-[#FFF4EC] px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#B94E22]">
        Shared tracking
      </span>
    </header>

    <main class="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
      <div v-if="loading" class="space-y-4">
        <div class="h-56 animate-pulse rounded-[2rem] bg-orange-50" />
        <div class="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div class="h-64 animate-pulse rounded-3xl bg-gray-100" />
          <div class="h-64 animate-pulse rounded-3xl bg-gray-100" />
        </div>
      </div>

      <div v-else-if="error" class="rounded-[2rem] border border-rose-100 bg-white p-8 text-center shadow-sm">
        <div class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600">
          <Link2Off class="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 class="mt-5 text-2xl font-black tracking-tight text-gray-900">Tracking link unavailable</h1>
        <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-500">{{ error }}</p>
        <NuxtLink
          to="/"
          class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF5C1A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#e6511a]"
        >
          Open Erranders
          <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </NuxtLink>
      </div>

      <template v-else-if="order">
        <section class="relative overflow-hidden rounded-[2rem] border p-5 shadow-sm sm:p-7" :class="statusCardClass">
          <div class="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#FF5C1A]/10 blur-3xl" aria-hidden="true" />
          <div class="relative">
            <div class="flex items-start justify-between gap-4">
              <div class="min-w-0">
                <p class="text-[10px] font-black uppercase tracking-[0.18em] text-[#B94E22]">Order shared with you</p>
                <h1 class="mt-2 text-3xl font-black leading-tight tracking-tight text-gray-900 sm:text-4xl">{{ statusTitle }}</h1>
                <p class="mt-2 max-w-xl text-sm font-medium leading-relaxed text-gray-600">{{ statusSubtitle }}</p>
              </div>
              <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl sm:h-16 sm:w-16" :class="statusIconClass">
                <component :is="statusIcon" class="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
              </div>
            </div>

            <div class="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-gray-500">
              <span class="rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-black/5">Order #{{ order.orderNumber }}</span>
              <span v-if="order.recipientName" class="rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-black/5">For {{ order.recipientName }}</span>
              <span v-if="etaText" class="rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-black/5">{{ etaText }}</span>
              <span v-if="isLive" class="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-black/5">
                <span class="relative flex h-1.5 w-1.5">
                  <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF5C1A]/60" />
                  <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FF5C1A]" />
                </span>
                Live
              </span>
            </div>

            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p class="text-[11px] font-medium text-gray-500">
                Last updated {{ lastUpdatedText }}
              </p>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-[11px] font-bold text-gray-700 transition hover:bg-white disabled:opacity-50"
                :disabled="refreshing"
                @click="refresh"
              >
                <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': refreshing }" aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>
        </section>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div class="space-y-4">
            <section class="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">Order details</p>
                  <h2 class="mt-1 text-lg font-black tracking-tight text-gray-900">What is coming</h2>
                </div>
                <span class="rounded-full bg-[#FFF4EC] px-2.5 py-1 text-[10px] font-black text-[#B94E22]">
                  {{ order.itemCount || 0 }} item{{ Number(order.itemCount) === 1 ? '' : 's' }}
                </span>
              </div>

              <div v-if="order.stores?.length" class="mt-4 space-y-2">
                <p class="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">From</p>
                <div class="flex flex-wrap gap-2">
                  <span v-for="store in order.stores" :key="store.storeName" class="inline-flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2 text-xs font-bold text-gray-700">
                    <span class="grid h-6 w-6 place-items-center rounded-lg bg-[#FF5C1A]/10 text-[10px] font-black text-[#FF5C1A]">
                      {{ storeInitial(store.storeName) }}
                    </span>
                    {{ store.storeName }}
                  </span>
                </div>
              </div>

              <div v-if="order.packs?.length" class="mt-5 space-y-4">
                <div v-for="(pack, pIndex) in order.packs" :key="`pack-${pIndex}`" class="rounded-2xl border border-gray-100 p-3">
                  <p class="text-xs font-black text-gray-900">{{ pack.name }}</p>
                  <ul class="mt-2 space-y-1.5">
                    <li v-for="(item, iIndex) in pack.items" :key="`p-${pIndex}-${iIndex}`" class="flex items-center justify-between gap-3 text-xs text-gray-600">
                      <span>{{ item.name }}</span>
                      <span class="shrink-0 font-bold text-gray-900">×{{ item.quantity }}</span>
                    </li>
                  </ul>
                </div>
              </div>
              <ul v-else-if="order.items?.length" class="mt-5 divide-y divide-gray-100">
                <li v-for="(item, index) in order.items" :key="`${item.name}-${index}`" class="flex items-center justify-between gap-3 py-3 text-sm">
                  <span class="font-medium text-gray-700">{{ item.name }}</span>
                  <span class="shrink-0 font-black text-gray-900">×{{ item.quantity }}</span>
                </li>
              </ul>
              <p v-else class="mt-4 text-sm text-gray-500">Order details will appear here.</p>

              <div v-if="destinationText" class="mt-5 flex items-start gap-2 rounded-2xl bg-[#FAF8F5] p-3 text-xs font-medium leading-relaxed text-gray-600">
                <MapPin class="mt-0.5 h-4 w-4 shrink-0 text-[#FF5C1A]" aria-hidden="true" />
                <span><span class="font-bold text-gray-800">Delivering to</span> · {{ destinationText }}</span>
              </div>
            </section>

            <section class="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">Live progress</p>
                  <h2 class="mt-1 text-lg font-black tracking-tight text-gray-900">Order timeline</h2>
                </div>
                <span class="rounded-full bg-gray-50 px-2.5 py-1 text-[10px] font-black text-gray-500">Auto-updates</span>
              </div>

              <div v-if="timeline.length" class="relative mt-5 border-l-2 border-gray-100 pl-5">
                <div v-for="(event, index) in timeline" :key="`${event.status}-${index}`" class="relative pb-5 last:pb-0">
                  <span
                    class="absolute -left-[25px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-white"
                    :class="event.isLatest ? 'bg-[#FF5C1A] ring-4 ring-[#FF5C1A]/10' : 'bg-gray-300'"
                    aria-hidden="true"
                  >
                    <Check v-if="event.isLatest" class="h-2.5 w-2.5 text-white" />
                  </span>
                  <div class="flex items-start justify-between gap-3">
                    <p class="text-sm font-black leading-snug text-gray-900">
                      {{ event.label }}
                      <span v-if="event.isLatest && isLive" class="ml-1.5 rounded-full bg-orange-50 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-[#FF5C1A]">Now</span>
                    </p>
                    <time class="shrink-0 text-[10px] font-bold text-gray-400">{{ formatTime(event.at) }}</time>
                  </div>
                </div>
              </div>
              <p v-else class="mt-4 text-sm text-gray-500">No tracking events yet.</p>
            </section>
          </div>

          <aside class="space-y-4">
            <section class="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <p class="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">Your Errand Ninja</p>
              <div v-if="order.rider" class="mt-4 flex items-center gap-3">
                <img v-if="order.rider.avatar" :src="order.rider.avatar" :alt="order.rider.firstName" class="h-12 w-12 rounded-2xl object-cover" />
                <span v-else class="grid h-12 w-12 place-items-center rounded-2xl bg-[#171310] text-sm font-black text-white">{{ riderInitials }}</span>
                <div class="min-w-0">
                  <p class="truncate text-sm font-black text-gray-900">{{ order.rider.firstName }} {{ order.rider.lastName }}</p>
                  <p class="mt-0.5 text-[11px] font-medium text-gray-400">{{ riderStatusText }}</p>
                </div>
              </div>
              <div v-else class="mt-3 rounded-2xl bg-[#FAF8F5] p-4">
                <p class="text-sm font-bold text-gray-700">{{ riderPendingText }}</p>
                <p class="mt-1 text-xs leading-relaxed text-gray-500">This page will update when an Errand Ninja picks up the order.</p>
              </div>
            </section>

            <section class="rounded-3xl border border-emerald-100 bg-emerald-50/70 p-5">
              <div class="flex items-start gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/80 text-emerald-700">
                  <ShieldCheck class="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p class="text-sm font-black text-gray-900">Private by design</p>
                  <p class="mt-1 text-xs leading-relaxed text-gray-600">
                    Only this order's tracking details are shown. Phone numbers, email addresses, payment details and the delivery PIN are hidden.
                  </p>
                </div>
              </div>
            </section>

            <NuxtLink
              to="/"
              class="flex items-center justify-between gap-3 rounded-3xl border border-gray-100 bg-white p-4 text-sm font-bold text-gray-700 shadow-sm transition hover:border-[#FF5C1A] hover:text-[#FF5C1A]"
            >
              <span>Order with Erranders</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </NuxtLink>
          </aside>
        </div>

        <p class="mt-6 text-center text-[11px] font-medium text-gray-400">
          Shared via Erranders · This page refreshes automatically while the order is active.
        </p>
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useHead } from '#imports';
import {
  ArrowRight, Check, CheckCircle2, CircleX, Clock, Link2Off, MapPin, Package, RefreshCw, ShieldCheck, Truck,
} from 'lucide-vue-next';
import { orders_api } from '@/api_factory/modules/orders';

definePageMeta({ layout: 'default' });

const route = useRoute();
const token = String(route.params.token || '');
const order = ref<any>(null);
const loading = ref(true);
const refreshing = ref(false);
const error = ref('');
let pollTimer: ReturnType<typeof setInterval> | null = null;

const terminalStatuses = ['delivered', 'cancelled', 'refunded', 'disputed'];
const statusLabels: Record<string, string> = {
  pending: 'Order placed',
  awaiting_payment: 'Payment pending',
  awaiting_payment_confirmation: 'Confirming payment',
  negotiating: 'Finding a rider',
  scheduled: 'Scheduled',
  confirmed: 'Order confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for pickup',
  picked_up: 'Picked up',
  in_transit: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  disputed: 'Under review',
  interception_pending: 'Hand-off requested',
  interception_in_progress: 'Hand-off in progress',
};

const statusTitles: Record<string, string> = {
  pending: 'Order placed',
  awaiting_payment: 'Waiting for payment',
  awaiting_payment_confirmation: 'Confirming payment',
  negotiating: 'Finding your Errand Ninja',
  scheduled: 'Order scheduled',
  confirmed: 'Order confirmed',
  preparing: 'Your order is being prepared',
  ready_for_pickup: 'Ready for pickup',
  picked_up: 'Picked up',
  in_transit: 'On the way to you',
  delivered: 'Delivered',
  cancelled: 'Order cancelled',
  refunded: 'Order refunded',
  disputed: 'Order under review',
  interception_pending: 'Delivery hand-off requested',
  interception_in_progress: 'Delivery hand-off in progress',
};

const statusSubtitles: Record<string, string> = {
  pending: 'The order has been received.',
  awaiting_payment: 'The store will start once payment is complete.',
  awaiting_payment_confirmation: 'We are confirming the payment.',
  negotiating: 'Errand Ninjas are bidding for this delivery.',
  scheduled: 'This order is set for later.',
  confirmed: 'The store has confirmed the order.',
  preparing: 'The store is getting everything ready.',
  ready_for_pickup: 'An Errand Ninja will pick it up soon.',
  picked_up: 'The Errand Ninja has picked up the order.',
  in_transit: 'Your order is on the way.',
  delivered: 'Delivered successfully.',
  cancelled: 'This order was cancelled.',
  refunded: 'This order was refunded.',
  disputed: 'Support is reviewing this order.',
};

const isLive = computed(() => {
  const status = String(order.value?.status || '').toLowerCase();
  return !!status && !terminalStatuses.includes(status);
});

const isWaiting = computed(() => ['pending', 'awaiting_payment', 'awaiting_payment_confirmation', 'negotiating', 'scheduled'].includes(String(order.value?.status || '').toLowerCase()));
const isCancelled = computed(() => ['cancelled', 'refunded', 'disputed'].includes(String(order.value?.status || '').toLowerCase()));
const isDelivered = computed(() => String(order.value?.status || '').toLowerCase() === 'delivered');

const statusTitle = computed(() => statusTitles[String(order.value?.status || '').toLowerCase()] || 'Order in progress');
const statusSubtitle = computed(() => statusSubtitles[String(order.value?.status || '').toLowerCase()] || 'Follow this page for the latest update.');
const statusCardClass = computed(() => {
  if (isDelivered.value) return 'border-emerald-200 bg-emerald-50/70';
  if (isCancelled.value) return 'border-rose-200 bg-rose-50/80';
  if (isWaiting.value) return 'border-amber-200 bg-amber-50/80';
  return 'border-orange-200 bg-[#FFF6EF]';
});
const statusIconClass = computed(() => {
  if (isDelivered.value) return 'bg-emerald-100 text-emerald-700';
  if (isCancelled.value) return 'bg-rose-100 text-rose-700';
  if (isWaiting.value) return 'bg-amber-100 text-amber-700';
  return 'bg-[#FF5C1A]/15 text-[#FF5C1A]';
});
const statusIcon = computed(() => {
  if (isDelivered.value) return CheckCircle2;
  if (isCancelled.value) return CircleX;
  if (isWaiting.value) return Clock;
  if (['picked_up', 'in_transit'].includes(String(order.value?.status || '').toLowerCase())) return Truck;
  return Package;
});

const etaText = computed(() => {
  const current = order.value;
  if (!current) return '';
  if (current.status === 'delivered' && current.actualDeliveryTime) {
    return `Delivered ${formatDateTime(current.actualDeliveryTime)}`;
  }
  if (!terminalStatuses.includes(String(current.status || '').toLowerCase()) && current.estimatedDeliveryTime) {
    return `ETA ${formatDateTime(current.estimatedDeliveryTime)}`;
  }
  return '';
});

const lastUpdatedText = computed(() => {
  if (!order.value) return '';
  return formatDateTime(order.value.updatedAt) || 'just now';
});

const destinationText = computed(() => {
  const current = order.value;
  if (!current) return '';
  if (Array.isArray(current.deliveryStops) && current.deliveryStops.length) {
    return current.deliveryStops
      .map((stop: any) => [stop.label, stop.room].filter(Boolean).join(' · '))
      .filter(Boolean)
      .join(', ');
  }
  return [current.deliveryDestination || current.deliveryLocationLabel, current.deliveryRoom]
    .filter(Boolean)
    .join(' · ');
});

const timeline = computed(() => {
  const raw = Array.isArray(order.value?.statusHistory) ? order.value.statusHistory : [];
  // Defensive: the API already collapses repeated same-status events, but keep
  // this page clean if an older/other response includes them.
  const history = raw.filter((event: any, index: number) =>
    index === 0 || event.status !== raw[index - 1].status,
  );
  return history.map((event: any, index: number) => ({
    status: event.status,
    at: event.timestamp,
    label: statusLabels[String(event.status || '').toLowerCase()] || humanizeStatus(event.status),
    isLatest: index === history.length - 1,
  }));
});

const riderStatusText = computed(() => {
  const status = String(order.value?.status || '').toLowerCase();
  if (status === 'delivered') return 'Delivered your order';
  if (['picked_up', 'in_transit'].includes(status)) return 'On the way';
  if (isCancelled.value) return 'Order closed';
  return 'Assigned to this order';
});

const riderInitials = computed(() => {
  const firstName = String(order.value?.rider?.firstName || 'E');
  const lastName = String(order.value?.rider?.lastName || 'N');
  return `${firstName[0] || 'E'}${lastName[0] || 'N'}`.toUpperCase();
});

const riderPendingText = computed(() => {
  const status = String(order.value?.status || '').toLowerCase();
  if (status === 'delivered') return 'Delivered by an Errand Ninja';
  if (isCancelled.value) return 'Order closed';
  if (['confirmed', 'preparing'].includes(status)) return 'Looking for an Errand Ninja';
  return 'Waiting for an Errand Ninja';
});

function humanizeStatus(status: string) {
  return String(status || 'Update').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDateTime(value: any) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatTime(value: any) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function storeInitial(name: string) {
  return String(name || 'S').trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'S';
}

async function fetchOrder(silent = false) {
  if (!token) {
    error.value = 'This tracking link is invalid or incomplete.';
    loading.value = false;
    return;
  }
  if (silent) refreshing.value = true;
  else loading.value = true;

  try {
    const res: any = await orders_api.getSharedOrder(token);
    if (!res || res.type === 'ERROR') {
      if (!silent) {
        error.value = res?.data?.message || 'This tracking link is invalid or has been turned off.';
      }
      return;
    }
    order.value = res.data || res;
    error.value = '';
    if (!isLive.value) stopPolling();
  } catch (e: any) {
    if (!silent) error.value = e?.message || 'Could not load this order. Please try again.';
  } finally {
    loading.value = false;
    refreshing.value = false;
  }
}

async function refresh() {
  if (loading.value || refreshing.value) return;
  await fetchOrder(true);
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

onMounted(async () => {
  await fetchOrder();
  if (isLive.value) {
    pollTimer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        refresh();
      }
    }, 10000);
  }
});

onBeforeUnmount(() => {
  stopPolling();
});

useHead({
  title: computed(() => order.value ? `Track order #${order.value.orderNumber} · Erranders` : 'Track an order · Erranders'),
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { name: 'referrer', content: 'no-referrer' },
  ],
});
</script>
