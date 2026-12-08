<template>
  <main class="mx-auto max-w-3xl space-y-4">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h1 class="text-[21px] font-black tracking-tight text-gray-900">Transactions</h1>
        <p class="mt-0.5 text-[12px] font-medium text-gray-500">Every movement in your wallet</p>
      </div>
      <NuxtLink
        to="/dashboard/wallet"
        class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[12px] font-bold text-gray-700 hover:border-[#FF5C1A] hover:text-[#FF5C1A]"
      >
        Wallet
      </NuxtLink>
    </div>

    <div class="grid grid-cols-3 gap-2">
      <div class="rounded-xl border border-gray-100 bg-white p-3">
        <p class="text-[9.5px] font-bold uppercase tracking-[0.07em] text-gray-400">Money in</p>
        <p class="mt-1 text-[15px] font-black text-emerald-600">+₦{{ totals.in.toLocaleString() }}</p>
      </div>
      <div class="rounded-xl border border-gray-100 bg-white p-3">
        <p class="text-[9.5px] font-bold uppercase tracking-[0.07em] text-gray-400">Money out</p>
        <p class="mt-1 text-[15px] font-black text-rose-500">−₦{{ totals.out.toLocaleString() }}</p>
      </div>
      <div class="rounded-xl border border-gray-100 bg-white p-3">
        <p class="text-[9.5px] font-bold uppercase tracking-[0.07em] text-gray-400">Entries</p>
        <p class="mt-1 text-[15px] font-black text-gray-900">{{ totals.count }}</p>
      </div>
    </div>

    <div class="flex gap-1 rounded-xl border border-gray-100 bg-white p-1">
      <button
        v-for="filter in filters"
        :key="filter.key"
        type="button"
        class="flex-1 rounded-lg px-3 py-2 text-[12px] font-bold transition-colors"
        :class="activeFilter === filter.key ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-50'"
        @click="activeFilter = filter.key"
      >
        {{ filter.label }}
      </button>
    </div>

    <div v-if="loading" class="space-y-2">
      <div v-for="i in 6" :key="i" class="h-14 animate-pulse rounded-xl bg-gray-50" />
    </div>

    <div v-else-if="error" class="rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 p-6 text-center">
      <p class="text-[13px] font-bold text-rose-700">Could not load transactions</p>
      <p class="mt-1 text-[11.5px] text-rose-600/80">{{ error }}</p>
      <button
        type="button"
        class="mt-3 rounded-lg bg-gray-900 px-4 py-2 text-[12px] font-bold text-white"
        @click="load"
      >
        Try again
      </button>
    </div>

    <div v-else-if="!filtered.length" class="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
      <div class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gray-50 text-gray-300">
        <WalletIcon class="h-6 w-6" />
      </div>
      <p class="mt-3 text-[13.5px] font-bold text-gray-900">Nothing here yet</p>
      <p class="mt-1 text-[12px] text-gray-500">
        {{ activeFilter === 'all' ? 'Your wallet activity will appear here.' : 'No ' + (activeFilter === 'credit' ? 'money-in' : 'money-out') + ' entries yet.' }}
      </p>
    </div>

    <div v-else class="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div
        v-for="tx in filtered"
        :key="tx._id"
        class="flex items-center gap-2.5 border-b border-gray-50 px-3.5 py-3 last:border-0"
      >
        <div
          class="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
          :class="tx.type === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'"
        >
          <ArrowDownLeft v-if="tx.type === 'credit'" class="h-4 w-4" />
          <ArrowUpRight v-else class="h-4 w-4" />
        </div>

        <div class="min-w-0 flex-1">
          <p class="truncate text-[12.5px] font-bold text-gray-900">{{ tx.description }}</p>
          <p class="mt-0.5 truncate text-[10.5px] font-medium text-gray-400">
            {{ formatDate(tx.createdAt) }}<span v-if="tx.reference"> · {{ tx.reference }}</span>
          </p>
        </div>

        <div class="shrink-0 text-right">
          <p class="text-[12.5px] font-black" :class="tx.type === 'credit' ? 'text-emerald-600' : 'text-gray-900'">
            {{ tx.type === 'credit' ? '+' : '−' }}₦{{ Number(tx.amount || 0).toLocaleString() }}
          </p>
          <p
            class="mt-0.5 text-[9.5px] font-bold uppercase tracking-wide"
            :class="tx.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'"
          >
            {{ tx.status }}
          </p>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon } from 'lucide-vue-next';
import { wallets_api } from '@/api_factory/modules/wallets';

definePageMeta({ layout: 'student' });
useHead({ title: 'Transactions - Errandr' });

const transactions = ref<any[]>([]);
const loading = ref(true);
const error = ref('');
const activeFilter = ref<'all' | 'credit' | 'debit'>('all');

const filters = [
  { key: 'all' as const, label: 'All' },
  { key: 'credit' as const, label: 'Money in' },
  { key: 'debit' as const, label: 'Money out' },
];

const load = async () => {
  loading.value = true;
  error.value = '';
  try {
    const res: any = await wallets_api.getTransactions();
    const payload = res?.data?.data ?? res?.data ?? [];
    transactions.value = Array.isArray(payload) ? payload : payload?.transactions || [];
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Please try again.';
  } finally {
    loading.value = false;
  }
};

const totals = computed(() => {
  return transactions.value.reduce(
    (sum, tx) => {
      const amount = Number(tx.amount) || 0;
      if (tx.type === 'credit') sum.in += amount;
      else sum.out += amount;
      sum.count += 1;
      return sum;
    },
    { in: 0, out: 0, count: 0 },
  );
});

const filtered = computed(() =>
  activeFilter.value === 'all'
    ? transactions.value
    : transactions.value.filter((tx) => tx.type === activeFilter.value),
);

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
};

onMounted(load);
</script>
