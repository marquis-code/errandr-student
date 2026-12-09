<template>
  <Teleport to="body">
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
        <div class="drag-handle-wrap sm:hidden">
          <span class="drag-handle" aria-hidden="true"></span>
        </div>

        <!-- Celebratory Dark Header -->
        <div class="sheet-header">
          <div class="header-glow" aria-hidden="true"></div>

          <div class="header-top">
            <div class="header-identity">
              <div class="ninja-avatar">
                <img v-if="ninjaAvatar" :src="ninjaAvatar" :alt="ninjaName" class="ninja-avatar-img" />
                <span v-else class="ninja-avatar-initials">{{ ninjaInitials }}</span>
              </div>
              <div class="header-titles">
                <div class="header-meta">
                  <span class="delivered-pill">Delivered 🎉</span>
                  <span class="order-ref">#{{ order?.orderNumber || String(order?._id || '').slice(-6) }}</span>
                </div>
                <h1 id="post-delivery-title" class="keep-type header-headline">
                  {{ headerHeadline }}
                </h1>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close delivery feedback modal"
              class="close-btn"
              @click="requestClose"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <!-- Mode Pills -->
          <div v-if="hasDeliveringRider && (!isFullyRated || !hasTipped)" class="tab-bar">
            <button
              type="button"
              class="tab-pill"
              :class="{ 'is-active-light': activeTab === 'rate' }"
              @click="activeTab = 'rate'"
            >
              <Star class="h-3.5 w-3.5" :class="isFullyRated ? 'text-emerald-500 fill-emerald-500' : 'text-[#FF5C1A]'" />
              <span>{{ isFullyRated ? 'Rated ✓' : '1. Rate (+20 pts)' }}</span>
            </button>
            <button
              type="button"
              class="tab-pill"
              :class="{ 'is-active-orange': activeTab === 'tip' }"
              @click="activeTab = 'tip'"
            >
              <Heart class="h-3.5 w-3.5" :class="hasTipped ? 'fill-current' : ''" />
              <span>{{ hasTipped ? `Tipped ₦${Number(order.tipAmount).toLocaleString()} ✓` : '2. Tip Ninja 🙌' }}</span>
            </button>
          </div>
        </div>

        <!-- Scrollable Body -->
        <div class="sheet-body">
          <!-- TAB 1: RATE EXPERIENCE -->
          <div v-if="activeTab === 'rate' && !isFullyRated" class="section-stack">
            <!-- Rider Rating -->
            <div v-if="hasDeliveringRider && !order?.hasRatedErrander" class="rate-box">
              <div class="rate-box-head">
                <div class="rate-box-title">
                  <Bike class="h-4 w-4 text-[#FF5C1A]" />
                  <span>Rate {{ ninjaName }}</span>
                </div>
                <span v-if="erranderScore > 0" class="mood-pill">
                  {{ ratingMood(erranderScore) }}
                </span>
              </div>

              <div class="star-row" @mouseleave="hoverErrander = 0">
                <button
                  v-for="star in 5"
                  :key="'err-' + star"
                  type="button"
                  :aria-label="`Rate rider ${star} out of 5 stars`"
                  class="star-btn"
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
              <div class="chip-wrap justify-center">
                <button
                  v-for="tag in riderCompliments"
                  :key="tag"
                  type="button"
                  class="compliment-chip"
                  :class="{ 'is-picked': selectedCompliments.includes(tag) }"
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
                class="modal-input"
              />
            </div>

            <!-- Multi-Store Ratings -->
            <div v-if="order?.type !== 'custom_errand' && storeCount > 1 && pendingStores.length" class="space-y-2.5">
              <p class="text-[11px] font-bold uppercase tracking-wider text-gray-500">Rate Each Vendor</p>
              <div
                v-for="store in order.stores"
                :key="store.vendorId"
                class="multi-store-row"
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
              class="rate-box"
            >
              <div class="rate-box-head">
                <div class="rate-box-title">
                  <Utensils class="h-4 w-4 text-amber-500" />
                  <span>Rate {{ order?.vendor?.storeName || 'The Store' }}</span>
                </div>
                <span v-if="vendorScore > 0" class="mood-pill-amber">{{ ratingMood(vendorScore) }}</span>
              </div>

              <div class="star-row" @mouseleave="hoverVendor = 0">
                <button
                  v-for="star in 5"
                  :key="'vnd-' + star"
                  type="button"
                  :aria-label="`Rate store ${star} out of 5 stars`"
                  class="star-btn"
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
                class="modal-input"
              />
            </div>

            <!-- Actions -->
            <div class="space-y-2 pt-1">
              <button
                type="button"
                :disabled="submittingRating || !canSubmitRating"
                class="primary-cta"
                @click="submitRating"
              >
                <Loader2 v-if="submittingRating" class="h-4 w-4 animate-spin" />
                <span>{{ hasDeliveringRider && !hasTipped ? 'Save Rating & Tip Ninja →' : 'Submit Rating (+20 pts)' }}</span>
              </button>

              <button
                v-if="hasDeliveringRider && !hasTipped"
                type="button"
                class="skip-link"
                @click="activeTab = 'tip'"
              >
                Skip to Tip Your Ninja →
              </button>
            </div>
          </div>

          <!-- TAB 2: TIP YOUR NINJA -->
          <div v-else-if="activeTab === 'tip' && hasDeliveringRider && !hasTipped" class="section-stack">
            <div class="assurance-banner">
              <div class="assurance-icon">
                <Sparkles class="h-5 w-5" />
              </div>
              <div class="min-w-0">
                <p class="assurance-title">100% goes straight to {{ ninjaName }}</p>
                <p class="assurance-sub">Zero platform commission · credited to their wallet instantly.</p>
              </div>
            </div>

            <!-- Tactile Preset Grid -->
            <div class="preset-grid">
              <button
                v-for="preset in tipPresets"
                :key="preset.amount"
                type="button"
                class="tip-preset-card"
                :class="{ 'is-selected': !isCustomTip && selectedTip === preset.amount }"
                @click="selectPresetTip(preset.amount)"
              >
                <div>
                  <p class="tip-preset-amount">₦{{ preset.amount.toLocaleString() }}</p>
                  <p class="tip-preset-label">{{ preset.label }}</p>
                </div>
                <span class="tip-preset-emoji">{{ preset.emoji }}</span>
              </button>
            </div>

            <!-- Custom Amount Row -->
            <div class="custom-row">
              <button
                type="button"
                class="custom-toggle"
                :class="{ 'is-active': isCustomTip }"
                @click="enableCustomTip"
              >
                Custom
              </button>
              <div v-if="isCustomTip" class="custom-input-wrap">
                <span class="currency-prefix">₦</span>
                <input
                  v-model.number="customTipAmount"
                  type="number"
                  min="50"
                  max="50000"
                  step="50"
                  placeholder="Min ₦50"
                  class="modal-input pl-7"
                />
              </div>
              <p class="wallet-readout">
                Wallet: <strong>₦{{ Number(balance || 0).toLocaleString() }}</strong>
              </p>
            </div>

            <!-- Quick Thank-you Chips + Note -->
            <div class="space-y-2">
              <div class="chip-wrap">
                <button
                  v-for="chip in tipChips"
                  :key="chip"
                  type="button"
                  class="compliment-chip"
                  :class="{ 'is-picked': tipNote === chip }"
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
                class="modal-input"
              />
            </div>

            <!-- Payment CTAs -->
            <div class="space-y-2 pt-1">
              <button
                v-if="canPayWithWallet"
                type="button"
                :disabled="submittingTip || !isValidTip"
                class="primary-cta"
                @click="sendWalletTip"
              >
                <Loader2 v-if="submittingMethod === 'wallet'" class="h-4 w-4 animate-spin" />
                <Wallet v-else class="h-4 w-4" />
                <span>Tip ₦{{ activeTipAmount.toLocaleString() }} from Wallet</span>
              </button>

              <button
                type="button"
                :disabled="submittingTip || !isValidTip"
                :class="canPayWithWallet ? 'secondary-cta' : 'dark-cta'"
                @click="sendCardTip"
              >
                <Loader2 v-if="submittingMethod === 'card'" class="h-4 w-4 animate-spin" />
                <CreditCard v-else class="h-4 w-4" />
                <span>{{ canPayWithWallet ? `Pay ₦${activeTipAmount.toLocaleString()} with Card` : `Tip ₦${activeTipAmount.toLocaleString()} via Paystack` }}</span>
              </button>
            </div>
          </div>

          <!-- DONE / CELEBRATION STATE -->
          <div v-else class="done-view">
            <div class="done-badge">
              <Heart class="h-8 w-8 text-emerald-500 fill-emerald-500" />
            </div>

            <div class="space-y-1.5">
              <h2 class="keep-type done-title">
                {{ hasTipped ? `You tipped ${ninjaName} ₦${Number(order.tipAmount).toLocaleString()}! 🎉` : 'Thanks for your feedback! 🎉' }}
              </h2>
              <p class="done-sub">
                {{ hasTipped
                  ? `100% of your tip is already in ${ninjaName}'s wallet. Thank you for brightening their day!`
                  : 'Your review helps our vendors and Errand Ninjas deliver even better service on campus.' }}
              </p>
            </div>

            <p v-if="order?.tipMessage" class="done-quote">
              "{{ order.tipMessage }}"
            </p>

            <div v-if="hasDeliveringRider && !hasTipped" class="pt-1">
              <button
                type="button"
                class="primary-cta"
                @click="activeTab = 'tip'"
              >
                Tip {{ ninjaName }} 🙌
              </button>
            </div>

            <button
              type="button"
              class="secondary-cta"
              @click="requestClose"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </dialog>
  </Teleport>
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
  color: #171310;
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
  color: #171310;
  border-radius: 24px 24px 0 0;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
  max-height: 92dvh;
}

@media (min-width: 640px) {
  .sheet-card {
    border-radius: 24px;
  }
}

.drag-handle-wrap {
  display: flex;
  justify-content: center;
  padding: 10px 0 4px;
  background: #171310;
}

.drag-handle {
  height: 4px;
  width: 40px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
}

.sheet-header {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #171310 0%, #241913 55%, #3b1b0d 100%);
  padding: 16px 20px 20px;
  color: #ffffff;
}

.header-glow {
  pointer-events: none;
  position: absolute;
  right: -36px;
  top: -36px;
  height: 128px;
  width: 128px;
  border-radius: 999px;
  background: rgba(255, 92, 26, 0.28);
  filter: blur(28px);
}

.header-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.header-identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.ninja-avatar {
  height: 44px;
  width: 44px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 14px;
  border: 1.5px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 92, 26, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ninja-avatar-img {
  height: 100%;
  width: 100%;
  object-fit: cover;
}

.ninja-avatar-initials {
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 0.02em;
}

.header-titles {
  min-width: 0;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.delivered-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.22);
  border: 1px solid rgba(52, 211, 153, 0.4);
  padding: 2px 9px;
  font-size: 10.5px;
  font-weight: 700;
  color: #6ee7b7;
}

.order-ref {
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.72);
}

.header-headline {
  margin: 4px 0 0;
  font-size: 18px;
  line-height: 1.25;
  font-weight: 800;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  width: 34px;
  flex-shrink: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  transition: background-color 0.15s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.24);
}

.tab-bar {
  position: relative;
  z-index: 1;
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.35);
  padding: 4px;
}

.tab-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.8);
  background: transparent;
  transition: all 0.15s ease;
}

.tab-pill:hover {
  color: #ffffff;
}

.tab-pill.is-active-light {
  background: #ffffff;
  color: #171310;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
}

.tab-pill.is-active-orange {
  background: #ff5c1a;
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(255, 92, 26, 0.35);
}

.sheet-body {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 18px 20px 22px;
  background: #ffffff;
}

.section-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.rate-box {
  border-radius: 16px;
  border: 1px solid #ece7df;
  background: #faf8f5;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rate-box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rate-box-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 800;
  color: #171310;
}

.mood-pill {
  border-radius: 999px;
  background: #fff0e8;
  color: #c2410c;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 700;
}

.mood-pill-amber {
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 700;
}

.star-row {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 2px 0;
}

.star-btn {
  padding: 3px;
  transition: transform 0.15s ease;
}

.star-btn:hover {
  transform: scale(1.1);
}

.multi-store-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-radius: 14px;
  border: 1px solid #ece7df;
  background: #faf8f5;
  padding: 10px 14px;
}

.assurance-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 16px;
  border: 1px solid #fed7aa;
  background: linear-gradient(90deg, #fff7ed 0%, #fffbeb 100%);
  padding: 12px 14px;
}

.assurance-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  width: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #ff5c1a;
  color: #ffffff;
}

.assurance-title {
  font-size: 12.5px;
  font-weight: 800;
  color: #171310;
  line-height: 1.3;
}

.assurance-sub {
  font-size: 11px;
  font-weight: 500;
  color: #57534e;
  margin-top: 2px;
  line-height: 1.35;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.tip-preset-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 16px;
  border: 1.5px solid #e7e2da;
  background: #ffffff;
  padding: 12px 14px;
  text-align: left;
  transition: all 0.15s ease;
}

.tip-preset-card:hover {
  border-color: #ff5c1a;
}

.tip-preset-card.is-selected {
  border-color: #ff5c1a;
  background: #ff5c1a;
  box-shadow: 0 8px 20px rgba(255, 92, 26, 0.28);
}

.tip-preset-amount {
  font-size: 15px;
  font-weight: 800;
  color: #171310;
  line-height: 1.2;
}

.tip-preset-card.is-selected .tip-preset-amount {
  color: #ffffff;
}

.tip-preset-label {
  font-size: 11px;
  font-weight: 600;
  color: #6b655e;
  margin-top: 2px;
}

.tip-preset-card.is-selected .tip-preset-label {
  color: rgba(255, 255, 255, 0.9);
}

.tip-preset-emoji {
  font-size: 20px;
  line-height: 1;
}

.custom-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.custom-toggle {
  flex-shrink: 0;
  border-radius: 12px;
  border: 1.5px solid #e7e2da;
  background: #f7f5f2;
  padding: 9px 14px;
  font-size: 12px;
  font-weight: 700;
  color: #44403c;
  transition: all 0.15s ease;
}

.custom-toggle.is-active {
  border-color: #171310;
  background: #171310;
  color: #ffffff;
}

.custom-input-wrap {
  position: relative;
  flex: 1;
}

.currency-prefix {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 13px;
  font-weight: 700;
  color: #78716c;
}

.wallet-readout {
  margin-left: auto;
  font-size: 12px;
  font-weight: 500;
  color: #6b655e;
  white-space: nowrap;
}

.wallet-readout strong {
  color: #171310;
  font-weight: 800;
}

.chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.compliment-chip {
  border-radius: 999px;
  border: 1px solid #e7e2da;
  background: #f8f6f3;
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 600;
  color: #44403c;
  transition: all 0.15s ease;
}

.compliment-chip.is-picked {
  border-color: #ff5c1a;
  background: #fff0e8;
  color: #c2410c;
}

.modal-input {
  width: 100%;
  border-radius: 12px;
  border: 1.5px solid #e7e2da;
  background: #faf8f5;
  padding: 10px 13px;
  font-size: 14px;
  font-weight: 500;
  color: #171310;
  outline: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.modal-input::placeholder {
  color: #8c857d;
}

.modal-input:focus {
  border-color: #ff5c1a;
  background: #ffffff;
}

.primary-cta {
  width: 100%;
  border-radius: 14px;
  background: #ff5c1a;
  color: #ffffff;
  padding: 13px 16px;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 6px 18px rgba(255, 92, 26, 0.28);
  transition: background-color 0.15s ease, transform 0.12s ease;
}

.primary-cta:hover:not(:disabled) {
  background: #e6511a;
}

.primary-cta:active:not(:disabled) {
  transform: scale(0.985);
}

.primary-cta:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dark-cta {
  width: 100%;
  border-radius: 14px;
  background: #171310;
  color: #ffffff;
  padding: 13px 16px;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.15s ease, transform 0.12s ease;
}

.dark-cta:hover:not(:disabled) {
  background: #000000;
}

.dark-cta:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.secondary-cta {
  width: 100%;
  border-radius: 14px;
  background: #f1efec;
  color: #171310;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.15s ease;
}

.secondary-cta:hover:not(:disabled) {
  background: #e7e4df;
}

.skip-link {
  width: 100%;
  padding: 6px 0;
  font-size: 12px;
  font-weight: 700;
  color: #6b655e;
  text-align: center;
}

.skip-link:hover {
  color: #171310;
}

.done-view {
  padding: 10px 0 4px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.done-badge {
  margin: 0 auto;
  height: 62px;
  width: 62px;
  border-radius: 20px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.done-title {
  font-size: 18px;
  font-weight: 800;
  color: #171310;
  margin: 0;
}

.done-sub {
  font-size: 13px;
  color: #57534e;
  max-width: 300px;
  margin: 0 auto;
  line-height: 1.45;
}

.done-quote {
  margin: 0 auto;
  max-width: 300px;
  border-radius: 12px;
  border: 1px solid #fde68a;
  background: #fffbeb;
  padding: 8px 12px;
  font-size: 12px;
  font-style: italic;
  color: #78350f;
}
</style>
