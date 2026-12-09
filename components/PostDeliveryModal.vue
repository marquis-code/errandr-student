<template>
  <dialog
    ref="dialogRef"
    closedby="any"
    aria-labelledby="post-delivery-title"
    class="post-delivery-dialog"
    @cancel.prevent="requestClose"
    @close="onNativeClose"
  >
    <div class="sheet-card">
      <!-- Mobile drag handle indicator -->
      <div class="flex justify-center pt-2.5 pb-1 sm:hidden">
        <span class="h-1 w-10 rounded-full bg-gray-200" aria-hidden="true"></span>
      </div>

      <!-- Celebratory Header -->
      <div class="relative overflow-hidden bg-gradient-to-br from-[#171310] via-[#241913] to-[#3B1B0D] px-5 pt-4 pb-5 text-white">
        <div class="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#FF5C1A]/25 blur-2xl"></div>

        <div class="relative z-10 flex items-start justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 flex items-center justify-center font-bold text-sm text-white">
              <img v-if="ninjaAvatar" :src="ninjaAvatar" :alt="ninjaName" class="h-full w-full object-cover" />
              <span v-else>{{ ninjaInitials }}</span>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Delivered 🎉
                </span>
                <span class="text-[11px] font-semibold text-white/60">#{{ order?.orderNumber || String(order?._id || '').slice(-6) }}</span>
              </div>
              <h1 id="post-delivery-title" class="mt-1 truncate text-lg font-extrabold tracking-tight text-white">
                {{ headerHeadline }}
              </h1>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close delivery feedback modal"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
            @click="requestClose"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <!-- Step / Mode Pills (only when user can still rate or tip) -->
        <div v-if="hasDeliveringRider && (!isFullyRated || !hasTipped)" class="relative z-10 mt-4 grid grid-cols-2 gap-2 rounded-xl bg-black/30 p-1">
          <button
            type="button"
            class="flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-bold transition-all"
            :class="activeTab === 'rate' ? 'bg-white text-gray-900 shadow-sm' : 'text-white/75 hover:text-white'"
            @click="activeTab = 'rate'"
          >
            <Star class="h-3.5 w-3.5" :class="isFullyRated ? 'text-emerald-500 fill-emerald-500' : 'text-[#FF5C1A]'" />
            <span>{{ isFullyRated ? 'Rated ✓' : '1. Rate (+20 pts)' }}</span>
          </button>
          <button
            type="button"
            class="flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-bold transition-all"
            :class="activeTab === 'tip' ? 'bg-[#FF5C1A] text-white shadow-sm' : 'text-white/75 hover:text-white'"
            @click="activeTab = 'tip'"
          >
            <Heart class="h-3.5 w-3.5" :class="hasTipped ? 'fill-current' : ''" />
            <span>{{ hasTipped ? `Tipped ₦${Number(order.tipAmount).toLocaleString()} ✓` : '2. Tip Ninja 🙌' }}</span>
          </button>
        </div>
      </div>

      <!-- Scrollable Body -->
      <div class="sheet-body p-5 space-y-4">
        <!-- TAB 1: RATE EXPERIENCE -->
        <div v-if="activeTab === 'rate' && !isFullyRated" class="space-y-4">
          <!-- Rider Rating -->
          <div v-if="hasDeliveringRider && !order?.hasRatedErrander" class="rounded-2xl border border-gray-100 bg-gray-50/70 p-4 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Bike class="h-4 w-4 text-[#FF5C1A]" />
                <span class="text-xs font-bold text-gray-900">Rate {{ ninjaName }}</span>
              </div>
              <span v-if="erranderScore > 0" class="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-[#FF5C1A]">
                {{ ratingMood(erranderScore) }}
              </span>
            </div>

            <div class="flex justify-center gap-2 py-1" @mouseleave="hoverErrander = 0">
              <button
                v-for="star in 5"
                :key="'err-' + star"
                type="button"
                :aria-label="`Rate rider ${star} out of 5 stars`"
                class="p-1 transition-transform hover:scale-110 active:scale-95 focus:outline-none"
                @click="erranderScore = star"
                @mouseover="hoverErrander = star"
              >
                <Star
                  class="h-9 w-9 transition-colors"
                  :class="(hoverErrander || erranderScore) >= star ? 'text-[#FF5C1A] fill-[#FF5C1A]' : 'text-gray-200 fill-gray-100'"
                />
              </button>
            </div>

            <!-- Quick compliment chips -->
            <div class="flex flex-wrap justify-center gap-1.5">
              <button
                v-for="tag in riderCompliments"
                :key="tag"
                type="button"
                class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all"
                :class="selectedCompliments.includes(tag)
                  ? 'border-[#FF5C1A] bg-[#FF5C1A]/10 text-[#FF5C1A]'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'"
                @click="toggleCompliment(tag)"
              >
                {{ tag }}
              </button>
            </div>

            <input
              v-model="erranderNote"
              type="text"
              maxlength="200"
              placeholder="Optional comment for your rider..."
              class="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-medium text-gray-800 outline-none focus:border-[#FF5C1A] placeholder:text-gray-400"
            />
          </div>

          <!-- Multi-Store Ratings -->
          <div v-if="order?.type !== 'custom_errand' && storeCount > 1 && pendingStores.length" class="space-y-2.5">
            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-400">Rate Each Vendor</p>
            <div
              v-for="store in order.stores"
              :key="store.vendorId"
              class="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 px-3.5 py-3"
            >
              <div class="min-w-0">
                <p class="truncate text-xs font-bold text-gray-900">{{ store.storeName }}</p>
                <p v-if="store.hasRated" class="text-[10px] font-semibold text-emerald-600">Already rated</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button
                  v-for="star in 5"
                  :key="store.vendorId + '-' + star"
                  type="button"
                  :disabled="store.hasRated"
                  class="p-0.5 transition-transform hover:scale-110 disabled:opacity-50"
                  @click="setStoreScore(store.vendorId, star)"
                >
                  <Star
                    class="h-6 w-6 transition-colors"
                    :class="(storeScores[store.vendorId]?.rating || 0) >= star ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-100'"
                  />
                </button>
              </div>
            </div>
          </div>

          <!-- Single Vendor Rating -->
          <div
            v-else-if="order?.type !== 'custom_errand' && !order?.hasRatedVendor"
            class="rounded-2xl border border-gray-100 bg-gray-50/70 p-4 space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Utensils class="h-4 w-4 text-amber-500" />
                <span class="text-xs font-bold text-gray-900">Rate {{ order?.vendor?.storeName || 'The Store' }}</span>
              </div>
              <span v-if="vendorScore > 0" class="text-[11px] font-bold text-amber-600">{{ ratingMood(vendorScore) }}</span>
            </div>

            <div class="flex justify-center gap-2 py-0.5" @mouseleave="hoverVendor = 0">
              <button
                v-for="star in 5"
                :key="'vnd-' + star"
                type="button"
                :aria-label="`Rate store ${star} out of 5 stars`"
                class="p-1 transition-transform hover:scale-110 active:scale-95 focus:outline-none"
                @click="vendorScore = star"
                @mouseover="hoverVendor = star"
              >
                <Star
                  class="h-8 w-8 transition-colors"
                  :class="(hoverVendor || vendorScore) >= star ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-100'"
                />
              </button>
            </div>

            <input
              v-model="vendorNote"
              type="text"
              maxlength="200"
              placeholder="How was the food / item? (optional)"
              class="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-medium text-gray-800 outline-none focus:border-[#FF5C1A] placeholder:text-gray-400"
            />
          </div>

          <!-- Actions -->
          <div class="space-y-2 pt-1">
            <button
              type="button"
              :disabled="submittingRating || !canSubmitRating"
              class="w-full rounded-xl bg-[#FF5C1A] hover:bg-[#e6511a] py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm shadow-[#FF5C1A]/25 transition-all active:scale-[0.98] disabled:opacity-45 flex items-center justify-center gap-2"
              @click="submitRating"
            >
              <Loader2 v-if="submittingRating" class="h-4 w-4 animate-spin" />
              <span>{{ hasDeliveringRider && !hasTipped ? 'Save Rating & Tip Ninja →' : 'Submit Rating (+20 pts)' }}</span>
            </button>

            <button
              v-if="hasDeliveringRider && !hasTipped"
              type="button"
              class="w-full py-2 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors"
              @click="activeTab = 'tip'"
            >
              Skip to Tip Your Ninja →
            </button>
          </div>
        </div>

        <!-- TAB 2: TIP YOUR NINJA -->
        <div v-else-if="activeTab === 'tip' && hasDeliveringRider && !hasTipped" class="space-y-4">
          <div class="rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50/70 border border-orange-100 p-3.5 flex items-center gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF5C1A] text-white shadow-sm">
              <Sparkles class="h-5 w-5" />
            </div>
            <div class="min-w-0">
              <p class="text-xs font-extrabold text-gray-900">100% goes straight to {{ ninjaName }}</p>
              <p class="text-[11px] text-gray-600">Zero platform commission · credited to their wallet instantly.</p>
            </div>
          </div>

          <!-- Tactile Preset Grid -->
          <div class="grid grid-cols-2 gap-2.5">
            <button
              v-for="preset in tipPresets"
              :key="preset.amount"
              type="button"
              class="flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-all active:scale-[0.98]"
              :class="!isCustomTip && selectedTip === preset.amount
                ? 'border-[#FF5C1A] bg-[#FF5C1A] text-white shadow-md shadow-[#FF5C1A]/20'
                : 'border-gray-200 bg-white text-gray-900 hover:border-[#FF5C1A]/50'"
              @click="selectPresetTip(preset.amount)"
            >
              <div>
                <p class="text-sm font-black">₦{{ preset.amount.toLocaleString() }}</p>
                <p class="text-[10px] font-semibold" :class="!isCustomTip && selectedTip === preset.amount ? 'text-white/85' : 'text-gray-400'">
                  {{ preset.label }}
                </p>
              </div>
              <span class="text-lg">{{ preset.emoji }}</span>
            </button>
          </div>

          <!-- Custom Amount Row -->
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors"
              :class="isCustomTip ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'"
              @click="enableCustomTip"
            >
              Custom
            </button>
            <div v-if="isCustomTip" class="relative flex-1">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">₦</span>
              <input
                v-model.number="customTipAmount"
                type="number"
                min="50"
                max="50000"
                step="50"
                placeholder="Min ₦50"
                class="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-7 pr-3 text-sm font-bold text-gray-900 outline-none focus:border-[#FF5C1A] focus:bg-white"
              />
            </div>
            <p class="text-[11px] font-medium text-gray-500 ml-auto">
              Wallet: <strong class="text-gray-900">₦{{ Number(balance || 0).toLocaleString() }}</strong>
            </p>
          </div>

          <!-- Quick Thank-you Chips + Note -->
          <div class="space-y-2">
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="chip in tipChips"
                :key="chip"
                type="button"
                class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors"
                :class="tipNote === chip
                  ? 'border-[#FF5C1A] bg-[#FF5C1A]/10 text-[#FF5C1A]'
                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'"
                @click="tipNote = tipNote === chip ? '' : chip"
              >
                {{ chip }}
              </button>
            </div>
            <input
              v-model="tipNote"
              type="text"
              maxlength="200"
              placeholder="Add a personal thank-you note (optional)..."
              class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs font-medium text-gray-800 outline-none focus:border-[#FF5C1A] focus:bg-white placeholder:text-gray-400"
            />
          </div>

          <!-- Payment CTAs -->
          <div class="space-y-2 pt-1">
            <button
              v-if="canPayWithWallet"
              type="button"
              :disabled="submittingTip || !isValidTip"
              class="w-full rounded-xl bg-[#FF5C1A] hover:bg-[#e6511a] py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm shadow-[#FF5C1A]/25 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              @click="sendWalletTip"
            >
              <Loader2 v-if="submittingMethod === 'wallet'" class="h-4 w-4 animate-spin" />
              <Wallet v-else class="h-4 w-4" />
              <span>Tip ₦{{ activeTipAmount.toLocaleString() }} from Wallet</span>
            </button>

            <button
              type="button"
              :disabled="submittingTip || !isValidTip"
              class="w-full rounded-xl py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              :class="canPayWithWallet
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                : 'bg-gray-900 hover:bg-black text-white shadow-sm'"
              @click="sendCardTip"
            >
              <Loader2 v-if="submittingMethod === 'card'" class="h-4 w-4 animate-spin" />
              <CreditCard v-else class="h-4 w-4" />
              <span>{{ canPayWithWallet ? `Pay ₦${activeTipAmount.toLocaleString()} with Card` : `Tip ₦${activeTipAmount.toLocaleString()} via Paystack` }}</span>
            </button>
          </div>
        </div>

        <!-- DONE / CELEBRATION STATE -->
        <div v-else class="py-3 text-center space-y-4">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50 border border-emerald-100">
            <Heart class="h-8 w-8 text-emerald-500 fill-emerald-500" />
          </div>

          <div class="space-y-1.5">
            <h2 class="text-lg font-extrabold text-gray-900">
              {{ hasTipped ? `You tipped ${ninjaName} ₦${Number(order.tipAmount).toLocaleString()}! 🎉` : 'Thanks for your feedback! 🎉' }}
            </h2>
            <p class="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
              {{ hasTipped
                ? `100% of your tip is already in ${ninjaName}'s wallet. Thank you for brightening their day!`
                : 'Your review helps our vendors and Errand Ninjas deliver even better service on campus.' }}
            </p>
          </div>

          <p v-if="order?.tipMessage" class="mx-auto max-w-xs rounded-xl border border-amber-100 bg-amber-50/70 px-3.5 py-2 text-xs italic text-amber-900">
            "{{ order.tipMessage }}"
          </p>

          <div v-if="hasDeliveringRider && !hasTipped" class="pt-1">
            <button
              type="button"
              class="w-full rounded-xl bg-[#FF5C1A] hover:bg-[#e6511a] py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition-all active:scale-[0.98]"
              @click="activeTab = 'tip'"
            >
              Tip {{ ninjaName }} 🙌
            </button>
          </div>

          <button
            type="button"
            class="w-full rounded-xl bg-gray-100 hover:bg-gray-200 py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-800 transition-colors"
            @click="requestClose"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { X, Star, Heart, Bike, Utensils, Sparkles, Wallet, CreditCard, Loader2 } from 'lucide-vue-next';
import { orders_api } from '@/api_factory/modules/orders';
import { payments_api } from '@/api_factory/modules/payments';
import { useWallet } from '@/composables/modules/wallets';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useRoute } from '#imports';

const props = defineProps<{
  order: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'updated', updatedOrder: any): void;
}>();

const route = useRoute();
const { balance, fetchWallet } = useWallet();
const { user } = useUser();
const { showToast } = useCustomToast();

const dialogRef = ref<HTMLDialogElement | null>(null);
const activeTab = ref<'rate' | 'tip' | 'done'>('rate');

// Rating state
const erranderScore = ref(0);
const hoverErrander = ref(0);
const erranderNote = ref('');
const selectedCompliments = ref<string[]>([]);
const vendorScore = ref(0);
const hoverVendor = ref(0);
const vendorNote = ref('');
const storeScores = ref<Record<string, { rating: number; review: string; hasRated: boolean }>>({});
const submittingRating = ref(false);

const riderCompliments = ['⚡ Super fast', '😊 Very polite', '📦 Handled with care', '📍 Smooth handoff'];

// Tip state
const tipPresets = [
  { amount: 100, label: 'Coffee', emoji: '☕' },
  { amount: 200, label: 'Popular', emoji: '🧡' },
  { amount: 500, label: 'Fuel boost', emoji: '⚡' },
  { amount: 1000, label: 'Legend', emoji: '🏆' },
];
const tipChips = ['Fast delivery! ⚡', 'Thanks for braving the rain ☔', 'Super polite 🙌'];
const selectedTip = ref(200);
const isCustomTip = ref(false);
const customTipAmount = ref<number | null>(500);
const tipNote = ref('');
const submittingTip = ref(false);
const submittingMethod = ref<'wallet' | 'card' | null>(null);

const deliveringRider = computed(() => {
  const o = props.order;
  if (!o) return null;
  const hasInterception =
    o.interception &&
    (o.interception.status === 'accepted' || o.interception.status === 'completed') &&
    o.interception.secondErrander;
  return hasInterception ? o.interception.secondErrander : o.errander;
});

const hasDeliveringRider = computed(() => Boolean(deliveringRider.value));
const hasTipped = computed(() => Number(props.order?.tipAmount || 0) > 0);

const ninjaName = computed(() => {
  const rider = deliveringRider.value;
  if (!rider) return 'your Errand Ninja';
  const first = rider?.user?.firstName || rider?.firstName;
  const last = rider?.user?.lastName || rider?.lastName;
  if (first) return `${first}${last ? ' ' + last : ''}`.trim();
  return 'your Errand Ninja';
});

const ninjaAvatar = computed(() => {
  const rider = deliveringRider.value;
  return rider?.user?.avatar || rider?.avatar || '';
});

const ninjaInitials = computed(() => {
  const name = ninjaName.value;
  if (name === 'your Errand Ninja') return 'EN';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'EN';
});

const storeCount = computed(() => props.order?.stores?.length || props.order?.vendors?.length || 1);
const pendingStores = computed(() => (props.order?.stores || []).filter((s: any) => !s.hasRated));

const isFullyRated = computed(() => {
  const o = props.order;
  if (!o) return false;
  const riderDone = !hasDeliveringRider.value || Boolean(o.hasRatedErrander || o.erranderRating);
  if (o.type === 'custom_errand') return riderDone;
  if (storeCount.value > 1) {
    return riderDone && pendingStores.value.length === 0;
  }
  return riderDone && Boolean(o.hasRatedVendor || o.vendorRating);
});

const headerHeadline = computed(() => {
  if (activeTab.value === 'done' || (isFullyRated.value && (!hasDeliveringRider.value || hasTipped.value))) {
    return 'Enjoy your order!';
  }
  if (activeTab.value === 'tip') {
    return `Say thanks to ${ninjaName.value}`;
  }
  return 'How did it go?';
});

const canSubmitRating = computed(() => {
  const o = props.order;
  if (!o) return false;
  const hasRiderInput = hasDeliveringRider.value && !o.hasRatedErrander && erranderScore.value > 0;
  if (o.type === 'custom_errand') return hasRiderInput;
  if (storeCount.value > 1) {
    const anyStore = pendingStores.value.some((s: any) => (storeScores.value[s.vendorId]?.rating || 0) > 0);
    return hasRiderInput || anyStore;
  }
  const hasVendorInput = !o.hasRatedVendor && vendorScore.value > 0;
  return hasRiderInput || hasVendorInput;
});

const activeTipAmount = computed(() => {
  const raw = isCustomTip.value ? Number(customTipAmount.value || 0) : Number(selectedTip.value || 0);
  return Math.round(raw);
});
const isValidTip = computed(() => activeTipAmount.value >= 50 && activeTipAmount.value <= 50000);
const canPayWithWallet = computed(() => isValidTip.value && Number(balance.value || 0) >= activeTipAmount.value);

const ratingMood = (stars: number) => {
  return ['', 'Needs work 😕', 'Okay 😐', 'Good 🙂', 'Great! 😊', 'Amazing! 🔥'][stars] || '';
};

const syncInitialTab = () => {
  if (!isFullyRated.value) {
    activeTab.value = 'rate';
  } else if (hasDeliveringRider.value && !hasTipped.value) {
    activeTab.value = 'tip';
  } else {
    activeTab.value = 'done';
  }
};

const initStoreScores = () => {
  const next: Record<string, { rating: number; review: string; hasRated: boolean }> = {};
  for (const store of props.order?.stores || []) {
    next[store.vendorId] = {
      rating: Number(store.rating) || 0,
      review: store.review || '',
      hasRated: store.hasRated === true,
    };
  }
  storeScores.value = next;
};

const setStoreScore = (vendorId: string, star: number) => {
  const cur = storeScores.value[vendorId];
  if (!vendorId || cur?.hasRated) return;
  storeScores.value = {
    ...storeScores.value,
    [vendorId]: { rating: star, review: cur?.review || '', hasRated: false },
  };
};

const toggleCompliment = (tag: string) => {
  const idx = selectedCompliments.value.indexOf(tag);
  if (idx === -1) selectedCompliments.value.push(tag);
  else selectedCompliments.value.splice(idx, 1);
};

const selectPresetTip = (amt: number) => {
  isCustomTip.value = false;
  selectedTip.value = amt;
};

const enableCustomTip = () => {
  isCustomTip.value = true;
  if (!customTipAmount.value || customTipAmount.value < 50) {
    customTipAmount.value = selectedTip.value || 500;
  }
};

const extractErrorMessage = (errOrRes: any, fallback: string) => {
  const msg =
    errOrRes?.data?.message ||
    errOrRes?.response?.data?.message ||
    errOrRes?.message;
  if (Array.isArray(msg)) return msg[0] || fallback;
  return msg || fallback;
};

const submitRating = async () => {
  if (!canSubmitRating.value || submittingRating.value) return;
  const o = props.order;
  const payload: any = {};

  if (hasDeliveringRider.value && !o.hasRatedErrander && erranderScore.value > 0) {
    payload.erranderRating = erranderScore.value;
    const parts = [...selectedCompliments.value, erranderNote.value.trim()].filter(Boolean);
    payload.erranderReview = parts.join(' · ');
  }

  if (o.type !== 'custom_errand') {
    if (storeCount.value > 1) {
      const vendorRatings = pendingStores.value
        .map((s: any) => ({
          vendorId: s.vendorId,
          rating: Number(storeScores.value[s.vendorId]?.rating) || 0,
          review: storeScores.value[s.vendorId]?.review || '',
        }))
        .filter((e: any) => e.rating > 0);
      if (vendorRatings.length) payload.vendorRatings = vendorRatings;
    } else if (!o.hasRatedVendor && vendorScore.value > 0) {
      payload.vendorRating = vendorScore.value;
      payload.vendorReview = vendorNote.value.trim();
    }
  }

  if (!Object.keys(payload).length) return;

  submittingRating.value = true;
  try {
    const res: any = await orders_api.rateOrder(o._id, payload);
    if (!res || res.type === 'ERROR' || (res.status && res.status >= 400)) {
      showToast({
        title: 'Could not save rating',
        message: extractErrorMessage(res, 'Please try again.'),
        toastType: 'error',
      });
      return;
    }
    const updated = res?.data?.data || res?.data || res;
    emit('updated', updated);
    showToast({
      title: 'Feedback Saved! 🎉',
      message: "You've earned 20 reward points!",
      toastType: 'success',
    });
    if (hasDeliveringRider.value && !hasTipped.value) {
      activeTab.value = 'tip';
    } else {
      activeTab.value = 'done';
    }
  } catch (err: any) {
    showToast({
      title: 'Could not save rating',
      message: extractErrorMessage(err, 'Please try again.'),
      toastType: 'error',
    });
  } finally {
    submittingRating.value = false;
  }
};

const sendWalletTip = async () => {
  if (!isValidTip.value || submittingTip.value) return;
  submittingTip.value = true;
  submittingMethod.value = 'wallet';
  try {
    const res: any = await orders_api.tipOrder(props.order._id, {
      amount: activeTipAmount.value,
      message: tipNote.value.trim() || undefined,
      paymentMethod: 'wallet',
    });

    if (!res || res.type === 'ERROR' || (res.status && res.status >= 400)) {
      showToast({
        title: 'Could not send tip',
        message: extractErrorMessage(res, 'Please try again.'),
        toastType: 'error',
      });
      await fetchWallet();
      return;
    }

    const updated = res?.data?.data || res?.data || res;
    if (!updated?._id || !Number(updated?.tipAmount || 0)) {
      showToast({
        title: 'Could not send tip',
        message: 'Unexpected response from server. Please refresh and check.',
        toastType: 'error',
      });
      return;
    }

    showToast({
      title: 'Tip Sent! 🎉',
      message: `₦${activeTipAmount.value.toLocaleString()} sent straight to ${ninjaName.value}'s wallet!`,
      toastType: 'success',
    });
    await fetchWallet();
    emit('updated', updated);
    activeTab.value = 'done';
  } catch (err: any) {
    showToast({
      title: 'Could not send tip',
      message: extractErrorMessage(err, 'Please try again.'),
      toastType: 'error',
    });
  } finally {
    submittingTip.value = false;
    submittingMethod.value = null;
  }
};

const sendCardTip = async () => {
  if (!isValidTip.value || submittingTip.value) return;
  submittingTip.value = true;
  submittingMethod.value = 'card';
  try {
    const callbackUrl = `${window.location.origin}${route.path}`;
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_tip_order', String(props.order._id));
    }

    const res: any = await payments_api.initialize({
      amount: activeTipAmount.value,
      email: user.value?.email || undefined,
      callback_url: callbackUrl,
      metadata: {
        type: 'ninja_tip',
        orderId: props.order._id,
        tipAmount: activeTipAmount.value,
        tipMessage: tipNote.value.trim(),
      },
    });

    if (!res || res.type === 'ERROR' || (res.status && res.status >= 400)) {
      if (typeof window !== 'undefined') localStorage.removeItem('pending_tip_order');
      throw new Error(extractErrorMessage(res, 'Could not initialize card tip.'));
    }

    const payload = res.data;
    const authUrl = payload?.data?.authorization_url || payload?.authorization_url;
    if (authUrl) {
      window.location.href = authUrl;
    } else {
      if (typeof window !== 'undefined') localStorage.removeItem('pending_tip_order');
      throw new Error('Could not start Paystack payment');
    }
  } catch (err: any) {
    showToast({
      title: 'Payment Error',
      message: extractErrorMessage(err, 'Could not initialize card tip.'),
      toastType: 'error',
    });
    submittingTip.value = false;
    submittingMethod.value = null;
  }
};

// Top-layer dialog lifecycle + Safari/Firefox exit transition fallback per modern-web-guidance
let supportsDisplayTransitionCache: boolean | undefined;
const canTransitionDisplay = () => {
  if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
};

const supportsTopLayerExit = () =>
  typeof window !== 'undefined' && Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();

const closeTopLayer = async () => {
  const el = dialogRef.value;
  if (!el || !el.open) return;

  if (!supportsTopLayerExit()) {
    el.setAttribute('data-closing', '');
    const animations = el.getAnimations?.({ subtree: true }) || [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!el.hasAttribute('data-closing')) return;
    el.removeAttribute('data-closing');
  }
  el.close();
};

const requestClose = () => {
  closeTopLayer();
};

const onNativeClose = () => {
  if (dialogRef.value) dialogRef.value.returnValue = '';
  emit('close');
};

const handleFallbackOutsideClick = (event: MouseEvent) => {
  const el = dialogRef.value;
  if (!el || !el.open || event.target !== el) return;
  const rect = el.getBoundingClientRect();
  const inside =
    rect.top <= event.clientY &&
    event.clientY <= rect.top + rect.height &&
    rect.left <= event.clientX &&
    event.clientX <= rect.left + rect.width;
  if (!inside) requestClose();
};

watch(
  () => props.isOpen,
  (open) => {
    const el = dialogRef.value;
    if (!el) return;
    if (open) {
      initStoreScores();
      syncInitialTab();
      fetchWallet();
      if (!el.open) {
        el.removeAttribute('data-closing');
        el.showModal();
      }
    } else if (el.open) {
      closeTopLayer();
    }
  },
  { immediate: true },
);

watch(
  () => props.order,
  () => {
    initStoreScores();
    if (hasTipped.value && isFullyRated.value) {
      activeTab.value = 'done';
    }
  },
  { deep: true },
);

onMounted(() => {
  const el = dialogRef.value;
  if (el && !('closedBy' in HTMLDialogElement.prototype)) {
    el.addEventListener('click', handleFallbackOutsideClick);
  }
  if (props.isOpen && el && !el.open) {
    initStoreScores();
    syncInitialTab();
    fetchWallet();
    el.showModal();
  }
});

onBeforeUnmount(() => {
  dialogRef.value?.removeEventListener('click', handleFallbackOutsideClick);
});
</script>

<style scoped>
dialog.post-delivery-dialog {
  border: 0;
  padding: 0;
  background: transparent;
  width: min(100vw, 440px);
  max-width: 100vw;
  max-height: 92dvh;
  margin: auto auto 0;
  color: inherit;
  opacity: 0;
  transition-property: opacity, transform, display, overlay;
  transition-duration: 0.28s;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
  transition-behavior: allow-discrete;
}

@media (min-width: 640px) {
  dialog.post-delivery-dialog {
    margin: auto;
  }
}

dialog.post-delivery-dialog:modal {
  overscroll-behavior: contain;
}

dialog.post-delivery-dialog::backdrop {
  background-color: rgba(15, 12, 10, 0);
  backdrop-filter: blur(0px);
  overflow: hidden;
  overscroll-behavior: contain;
  transition-property: background-color, backdrop-filter, display, overlay;
  transition-duration: 0.28s;
  transition-timing-function: ease-out;
  transition-behavior: allow-discrete;
}

:is(dialog.post-delivery-dialog[open]):where(:not([data-closing])) {
  opacity: 1;
}

:is(dialog.post-delivery-dialog[open]):where(:not([data-closing]))::backdrop {
  background-color: rgba(15, 12, 10, 0.55);
  backdrop-filter: blur(4px);
}

@starting-style {
  :is(dialog.post-delivery-dialog[open]):where(:not([data-closing])) {
    opacity: 0;
  }
  :is(dialog.post-delivery-dialog[open]):where(:not([data-closing]))::backdrop {
    background-color: rgba(15, 12, 10, 0);
    backdrop-filter: blur(0px);
  }
}

@media (prefers-reduced-motion: no-preference) {
  dialog.post-delivery-dialog {
    transform: translateY(28px);
  }

  @media (min-width: 640px) {
    dialog.post-delivery-dialog {
      transform: translateY(12px) scale(0.95);
    }
  }

  :is(dialog.post-delivery-dialog[open]):where(:not([data-closing])) {
    transform: translateY(0) scale(1);
  }

  @starting-style {
    :is(dialog.post-delivery-dialog[open]):where(:not([data-closing])) {
      transform: translateY(28px);
    }

    @media (min-width: 640px) {
      :is(dialog.post-delivery-dialog[open]):where(:not([data-closing])) {
        transform: translateY(12px) scale(0.95);
      }
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  dialog.post-delivery-dialog,
  dialog.post-delivery-dialog::backdrop {
    transition-duration: 0.1s;
  }
}

.sheet-card {
  width: 100%;
  background: #ffffff;
  border-radius: 24px 24px 0 0;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  max-height: 92dvh;
}

@media (min-width: 640px) {
  .sheet-card {
    border-radius: 24px;
  }
}

.sheet-body {
  overflow-y: auto;
  overscroll-behavior: contain;
}
</style>
