<template>
  <Teleport to="body">
    <div class="relative" style="z-index: 2147483100">
      <UiModal
    :is-open="isOpen"
    title="Are you experiencing any issues with payment?"
    description="Please contact the customer service team to assist you in sorting it out."
    size="sm"
    @close="dismiss"
  >
    <div class="space-y-4">
      <div class="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
        <div class="flex items-start gap-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-amber-600 shadow-sm">
            <CreditCard class="h-4 w-4" aria-hidden="true" />
          </span>
          <div class="min-w-0">
            <p class="text-sm font-black text-gray-900">{{ summaryText }}</p>
            <p class="mt-1 text-xs leading-relaxed text-gray-600">
              These orders are still waiting for payment. Open one to finish paying, or let support check the payment for you.
            </p>
          </div>
        </div>

        <ul class="mt-3 space-y-2">
          <li v-for="order in orders" :key="order.id">
            <NuxtLink
              :to="`/orders/${order.id}`"
              class="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2.5 text-xs shadow-sm ring-1 ring-amber-100 transition hover:ring-[#FF5C1A]/40"
              @click="dismiss"
            >
              <span class="min-w-0 truncate font-bold text-gray-800">#{{ order.orderNumber }}</span>
              <span class="flex shrink-0 items-center gap-2">
                <span class="font-black text-gray-900">₦{{ Number(order.total || 0).toLocaleString() }}</span>
                <span class="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-amber-700">
                  {{ order.attempts > 1 ? `${order.attempts} attempts` : 'Awaiting payment' }}
                </span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <p class="text-xs font-medium leading-relaxed text-gray-500">
        If you have already been charged, include the order number when you contact support so the team can check it for you.
      </p>

      <div class="flex flex-col gap-2">
        <NuxtLink
          :to="supportUrl"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5C1A] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#e6511a] active:scale-[0.98]"
          @click="dismiss"
        >
          <LifeBuoy class="h-4 w-4" aria-hidden="true" />
          Contact customer service
        </NuxtLink>
        <button
          type="button"
          class="w-full rounded-xl px-4 py-3 text-sm font-bold text-gray-500 transition hover:bg-gray-100"
          @click="dismiss"
        >
          I'll sort it out
        </button>
      </div>
    </div>
      </UiModal>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from '#imports';
import { CreditCard, LifeBuoy } from 'lucide-vue-next';
import UiModal from '@/components/ui/UiModal.vue';
import { orders_api } from '@/api_factory/modules/orders';
import { useUser } from '@/composables/modules/auth/user';

const route = useRoute();
const { isLoggedIn } = useUser();

const isOpen = ref(false);
const orders = ref<any[]>([]);
const loading = ref(false);
const DISMISS_KEY = 'errandr_payment_help_dismissed';

const skippedRoute = computed(() => {
  const path = String(route.path || '');
  return (
    path.startsWith('/auth') ||
    path.startsWith('/orders/share') ||
    path.startsWith('/support') ||
    path.startsWith('/wrapped') ||
    path.startsWith('/christmas') ||
    path.startsWith('/black-friday') ||
    path.startsWith('/careers') ||
    path.startsWith('/onboarding') ||
    path === '/contact'
  );
});

const promptKey = computed(() =>
  orders.value
    .map((order) => `${order.id}:${order.attempts || 0}`)
    .sort()
    .join('|'),
);

const summaryText = computed(() => {
  const count = orders.value.length;
  if (count === 1) return 'We noticed 1 recent order is still awaiting payment.';
  return `We noticed ${count} recent orders are still awaiting payment.`;
});

const supportUrl = computed(() => {
  const list = orders.value;
  if (!list.length) return '/support';

  const numbers = list.map((order) => `#${order.orderNumber}`).join(', ');
  const params = new URLSearchParams();
  params.set('category', 'payment_issue');
  if (list[0]?.id) params.set('order', list[0].id);
  params.set(
    'title',
    list.length > 1
      ? `Payment issue with ${list.length} pending orders`
      : `Payment issue with order #${list[0]?.orderNumber || ''}`,
  );
  params.set(
    'description',
    `I am having trouble completing payment for ${numbers}. Please help me check whether any payment was received.`,
  );
  return `/support?${params.toString()}`;
});

function wasDismissed(): boolean {
  if (!promptKey.value || typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(DISMISS_KEY) === promptKey.value;
  } catch {
    return false;
  }
}

function dismiss() {
  isOpen.value = false;
  if (typeof window === 'undefined' || !promptKey.value) return;
  try {
    sessionStorage.setItem(DISMISS_KEY, promptKey.value);
  } catch {
    // Storage can be unavailable in strict privacy modes; closing still works.
  }
}

async function load(force = false) {
  if (!isLoggedIn.value || skippedRoute.value || loading.value) return;
  loading.value = true;
  try {
    const res: any = await orders_api.getPaymentHelp();
    if (!res || res.type === 'ERROR') return;
    const data = res.data || res;
    orders.value = Array.isArray(data.orders) ? data.orders : [];

    const shouldPrompt = Boolean(data.repeated || data.stuck);
    if ((shouldPrompt || (force && orders.value.length)) && (force || !wasDismissed())) {
      isOpen.value = true;
    } else if (!orders.value.length) {
      isOpen.value = false;
    }
  } catch {
    // The prompt is a convenience; a failed check must never interrupt shopping.
  } finally {
    loading.value = false;
  }
}

const onPaymentTrouble = () => {
  void load(true);
};

watch(
  () => route.path,
  () => {
    if (skippedRoute.value) {
      isOpen.value = false;
      return;
    }
    void load();
  },
);

watch(isLoggedIn, (loggedIn) => {
  if (loggedIn) {
    void load();
  } else {
    orders.value = [];
    isOpen.value = false;
  }
});

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('errandr:payment-help', onPaymentTrouble);
  }
  void load();
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('errandr:payment-help', onPaymentTrouble);
  }
});
</script>
