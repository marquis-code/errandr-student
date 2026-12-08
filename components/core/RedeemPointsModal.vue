<template>
  <Teleport to="body">
    <Transition name="sheet">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="redeem-title"
    >
      <div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" @click="$emit('close')"></div>

      <div class="sheet-panel relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-h-[88vh] sm:max-w-md sm:rounded-3xl">
        <!-- Grab handle (mobile) -->
        <div class="flex shrink-0 justify-center pt-3 sm:hidden">
          <span class="h-1.5 w-10 rounded-full bg-gray-200" aria-hidden="true" />
        </div>

        <!-- Compact brand header -->
        <div class="relative h-24 shrink-0 overflow-hidden bg-[#171310] sm:h-28">
          <div class="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>
          <div class="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#FF5C1A]/25 blur-[40px]"></div>
          <div class="relative z-10 flex h-full items-center justify-center">
            <div class="flex h-14 w-14 rotate-6 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl">
              <Coins class="h-7 w-7 text-[#FF5C1A]" />
            </div>
          </div>
          <button
            type="button"
            class="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-white/70 backdrop-blur-md transition-colors hover:bg-white/20 hover:text-white"
            aria-label="Close"
            @click="$emit('close')"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <!-- Scrollable body -->
        <div class="flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-5 sm:px-6">
          <div class="text-center">
            <h3 id="redeem-title" class="ff-display text-[22px] font-bold tracking-tight text-[#171310]">
              Redeem your points
            </h3>
            <p class="mx-auto mt-1 max-w-[34ch] text-[12.5px] font-medium leading-relaxed text-[#9C968E]">
              Turn points into wallet cash for food or errands.
            </p>
          </div>

          <!-- Balance -->
          <div class="mt-4 flex items-center justify-between rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-3.5">
            <div>
              <p class="ff-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#9C968E]">Available points</p>
              <p class="ff-display mt-1 text-[26px] font-bold leading-none text-[#171310]">
                {{ currentPoints.toLocaleString() }}
                <span class="text-sm text-[#FF5C1A]">pts</span>
              </p>
            </div>
            <div class="grid h-10 w-10 place-items-center rounded-xl border border-[#E7E2DA] bg-white">
              <Wallet class="h-5 w-5 text-[#9C968E]" />
            </div>
          </div>

          <!-- Below minimum: progress, not a wall of red -->
          <div v-if="currentPoints < MIN_POINTS" class="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div class="flex items-start gap-2.5">
              <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p class="text-[12.5px] font-semibold leading-relaxed text-amber-900">
                You need {{ MIN_POINTS.toLocaleString() }} points to redeem cash.
                You have {{ currentPoints.toLocaleString() }}.
              </p>
            </div>
            <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-amber-200/70">
              <div
                class="h-full rounded-full bg-amber-500 transition-all"
                :style="{ width: `${Math.min(100, Math.round((currentPoints / MIN_POINTS) * 100))}%` }"
              />
            </div>
            <p class="mt-1.5 text-[11px] font-bold text-amber-700">
              {{ (MIN_POINTS - currentPoints).toLocaleString() }} more points to unlock cash
            </p>
          </div>

          <!-- Eligible: amount + preview -->
          <div v-else class="mt-4 space-y-3">
            <div>
              <label for="redeem-amount" class="mb-2 block text-[12px] font-bold text-[#171310]">
                Points to convert
              </label>
              <div class="relative">
                <input
                  id="redeem-amount"
                  v-model="pointsToRedeem"
                  type="number"
                  :max="currentPoints"
                  :min="MIN_POINTS"
                  class="w-full rounded-xl border border-[#E7E2DA] bg-white px-4 py-3 pr-16 text-sm font-bold text-[#171310] outline-none transition-all focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/10"
                  placeholder="Minimum 500"
                />
                <button
                  type="button"
                  class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-[#FAF8F5] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FF5C1A] transition-colors hover:bg-[#FF5C1A]/10"
                  @click="pointsToRedeem = currentPoints"
                >
                  Max
                </button>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <button
                v-for="amount in quickAmounts"
                :key="amount"
                type="button"
                class="rounded-lg border px-3 py-1.5 text-[11px] font-bold transition-colors"
                :class="Number(pointsToRedeem) === amount ? 'border-[#FF5C1A] bg-[#FF5C1A]/10 text-[#FF5C1A]' : 'border-[#E7E2DA] bg-white text-[#6B655F] hover:border-[#FF5C1A]/40'"
                @click="pointsToRedeem = amount"
              >
                {{ amount.toLocaleString() }}
              </button>
            </div>

            <div class="flex items-center justify-center gap-3 rounded-xl bg-[#FAF8F5] py-3 text-sm font-bold text-[#9C968E]">
              <span class="flex items-center gap-1"><Coins class="h-4 w-4" /> {{ (pointsToRedeem || 0).toLocaleString() }}</span>
              <ArrowRight class="h-4 w-4 text-[#E7E2DA]" />
              <span class="flex items-center gap-1 text-[#FF5C1A]"><Wallet class="h-4 w-4" /> ₦{{ (pointsToRedeem || 0).toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <!-- Sticky actions: never under the tab bar or support bubbles -->
        <div class="shrink-0 border-t border-gray-100 bg-white px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5C1A] py-3.5 text-[13px] font-bold text-white shadow-lg shadow-[#FF5C1A]/20 transition-all hover:bg-[#e6511a] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="loading || currentPoints < MIN_POINTS || !pointsToRedeem || pointsToRedeem < MIN_POINTS || pointsToRedeem > currentPoints"
            @click="handleRedeem"
          >
            <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
            <span v-else-if="currentPoints < MIN_POINTS">Need {{ MIN_POINTS.toLocaleString() }} points</span>
            <span v-else>Convert to cash</span>
          </button>
          <button
            type="button"
            class="mt-2 w-full py-2.5 text-[12.5px] font-bold text-[#9C968E] transition-colors hover:text-[#171310]"
            @click="$emit('close')"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { Coins, Wallet, ArrowRight, AlertCircle, Loader2, X } from 'lucide-vue-next';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { rewards_api } from '@/api_factory/modules/rewards';

const props = defineProps<{
  isOpen: boolean;
  currentPoints: number;
}>();

const emit = defineEmits(['close', 'redeemed']);
const { showToast } = useCustomToast();

const MIN_POINTS = 500;
const pointsToRedeem = ref<number | ''>('');
const loading = ref(false);

const quickAmounts = computed(() => {
  const amounts = [MIN_POINTS, 1000, props.currentPoints];
  return [...new Set(amounts.filter((amount) => amount >= MIN_POINTS && amount <= props.currentPoints))];
});

watch(
  () => props.isOpen,
  (isOpen) => {
    if (isOpen) pointsToRedeem.value = '';
  },
);

const handleRedeem = async () => {
  if (
    !pointsToRedeem.value ||
    pointsToRedeem.value < MIN_POINTS ||
    pointsToRedeem.value > props.currentPoints
  ) {
    return;
  }

  loading.value = true;
  try {
    const res = (await rewards_api.redeemPoints(Number(pointsToRedeem.value))) as any;

    if (res?.type === 'ERROR') {
      showToast({
        title: 'Error',
        message: res?.data?.message || 'Failed to redeem points',
        toastType: 'error',
        duration: 3000,
      });
      return;
    }

    showToast({
      title: 'Success',
      message: res?.data?.message || 'Points redeemed successfully!',
      toastType: 'success',
      duration: 3000,
    });
    emit('redeemed', res?.data?.remainingPoints);
    emit('close');
  } catch (error: any) {
    console.error('Redeem error:', error);
    showToast({
      title: 'Error',
      message: error?.response?.data?.message || error?.message || 'Failed to redeem points',
      toastType: 'error',
      duration: 3000,
    });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.25s ease;
}

.sheet-enter-active .sheet-panel,
.sheet-leave-active .sheet-panel {
  transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .sheet-panel,
.sheet-leave-to .sheet-panel {
  transform: translateY(100%);
}

@media (min-width: 640px) {
  .sheet-enter-from .sheet-panel,
  .sheet-leave-to .sheet-panel {
    transform: translateY(12px) scale(0.97);
  }
}
</style>
