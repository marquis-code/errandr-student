<template>
  <div
    v-if="canShow"
    class="rounded-2xl border p-5 transition-all text-left"
    :class="hasTipped ? 'bg-amber-50/70 border-amber-200' : 'bg-white border-orange-200/80 shadow-sm'"
  >
    <!-- Already Tipped State -->
    <div v-if="hasTipped" class="flex items-start gap-3.5">
      <div class="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
        <Heart class="w-5 h-5 fill-amber-500 text-amber-500" />
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <p class="text-sm font-bold text-gray-900">
            You tipped {{ ninjaName }} ₦{{ Number(order.tipAmount).toLocaleString() }}! 🎉
          </p>
          <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
            Credited to Ninja
          </span>
        </div>
        <p class="text-xs text-gray-600 mt-1">
          100% of your tip went straight to {{ ninjaName }}'s wallet. Thank you for spreading good energy!
        </p>
        <p v-if="order.tipMessage" class="mt-2 text-xs italic text-amber-900 bg-white/80 border border-amber-100 rounded-xl px-3 py-2">
          "{{ order.tipMessage }}"
        </p>
      </div>
    </div>

    <!-- Tip Form State -->
    <div v-else class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#FF5C1A]/10 text-[#FF5C1A] flex items-center justify-center shrink-0">
            <Sparkles class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-sm font-bold text-gray-900">Tip Your Ninja! 🙌</h4>
            <p class="text-xs text-gray-500 mt-0.5">
              Say thanks to <span class="font-semibold text-gray-800">{{ ninjaName }}</span> — 100% goes straight to their wallet.
            </p>
          </div>
        </div>
      </div>

      <!-- Preset Tip Pills -->
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="amt in presets"
          :key="amt"
          type="button"
          @click="selectPreset(amt)"
          class="py-2.5 px-2 rounded-xl text-xs font-bold border transition-all active:scale-95"
          :class="!isCustom && selectedAmount === amt
            ? 'bg-[#FF5C1A] text-white border-[#FF5C1A] shadow-sm shadow-[#FF5C1A]/20'
            : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#FF5C1A]/50'"
        >
          ₦{{ amt.toLocaleString() }}
        </button>
      </div>

      <!-- Custom Amount Toggle + Input -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="enableCustom"
          class="px-3 py-2.5 rounded-xl text-xs font-bold border transition-colors shrink-0"
          :class="isCustom
            ? 'bg-gray-900 text-white border-gray-900'
            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'"
        >
          Custom
        </button>
        <div v-if="isCustom" class="relative flex-1">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">₦</span>
          <input
            v-model.number="customAmount"
            type="number"
            min="50"
            max="50000"
            step="50"
            placeholder="Enter amount (min ₦50)"
            class="w-full pl-7 pr-3 py-2 text-sm font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#FF5C1A] focus:bg-white outline-none"
          />
        </div>
        <span v-else class="text-[11px] text-gray-400 font-medium">
          Wallet balance: <strong class="text-gray-700">₦{{ Number(balance || 0).toLocaleString() }}</strong>
        </span>
      </div>

      <p v-if="isCustom" class="text-[11px] text-gray-400 font-medium -mt-2">
        Wallet balance: <strong class="text-gray-700">₦{{ Number(balance || 0).toLocaleString() }}</strong> · Min ₦50
      </p>

      <!-- Optional Appreciation Note -->
      <input
        v-model="tipNote"
        type="text"
        maxlength="200"
        placeholder="Add a quick thank-you note (optional)..."
        class="w-full px-3.5 py-2.5 text-xs font-medium text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#FF5C1A] focus:bg-white outline-none placeholder:text-gray-400"
      />

      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row gap-2">
        <button
          v-if="canPayWithWallet"
          type="button"
          @click="sendWalletTip"
          :disabled="submitting || !isValidAmount"
          class="flex-1 py-3 px-4 rounded-xl bg-[#FF5C1A] hover:bg-[#e6511a] text-white text-xs font-bold tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-[#FF5C1A]/20"
        >
          <Loader2 v-if="submittingMethod === 'wallet'" class="w-4 h-4 animate-spin" />
          <Wallet v-else class="w-4 h-4" />
          <span>Tip ₦{{ activeAmount.toLocaleString() }} from Wallet</span>
        </button>

        <button
          type="button"
          @click="sendCardTip"
          :disabled="submitting || !isValidAmount"
          class="flex-1 py-3 px-4 rounded-xl text-xs font-bold tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          :class="canPayWithWallet
            ? 'bg-gray-100 hover:bg-gray-200 text-gray-800'
            : 'bg-gray-900 hover:bg-black text-white shadow-sm'"
        >
          <Loader2 v-if="submittingMethod === 'card'" class="w-4 h-4 animate-spin" />
          <CreditCard v-else class="w-4 h-4" />
          <span>{{ canPayWithWallet ? `Pay ₦${activeAmount.toLocaleString()} with Card` : `Tip ₦${activeAmount.toLocaleString()} via Paystack` }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Heart, Sparkles, Wallet, CreditCard, Loader2 } from 'lucide-vue-next';
import { orders_api } from '@/api_factory/modules/orders';
import { payments_api } from '@/api_factory/modules/payments';
import { useWallet } from '@/composables/modules/wallets';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useRoute } from '#imports';

const props = defineProps<{
  order: any;
}>();

const emit = defineEmits<{
  (e: 'tipped', updatedOrder: any): void;
}>();

const route = useRoute();
const { balance, fetchWallet } = useWallet();
const { user } = useUser();
const { showToast } = useCustomToast();

const presets = [100, 200, 500, 1000];
const selectedAmount = ref(200);
const isCustom = ref(false);
const customAmount = ref<number | null>(500);
const tipNote = ref('');
const submitting = ref(false);
const submittingMethod = ref<'wallet' | 'card' | null>(null);

const hasTipped = computed(() => Number(props.order?.tipAmount || 0) > 0);

const deliveringRider = computed(() => {
  const o = props.order;
  if (!o) return null;
  const hasInterception =
    o.interception &&
    (o.interception.status === 'accepted' || o.interception.status === 'completed') &&
    o.interception.secondErrander;
  return hasInterception ? o.interception.secondErrander : o.errander;
});

const canShow = computed(() => {
  return props.order?.status === 'delivered' && Boolean(deliveringRider.value);
});

const ninjaName = computed(() => {
  const rider = deliveringRider.value;
  if (!rider) return 'your Errand Ninja';
  const first = rider?.user?.firstName || rider?.firstName;
  const last = rider?.user?.lastName || rider?.lastName;
  if (first) return `${first}${last ? ' ' + last : ''}`.trim();
  return 'your Errand Ninja';
});

const activeAmount = computed(() => {
  const raw = isCustom.value ? Number(customAmount.value || 0) : Number(selectedAmount.value || 0);
  return Math.round(raw);
});

const isValidAmount = computed(() => activeAmount.value >= 50 && activeAmount.value <= 50000);

const canPayWithWallet = computed(() => isValidAmount.value && Number(balance.value || 0) >= activeAmount.value);

const selectPreset = (amt: number) => {
  isCustom.value = false;
  selectedAmount.value = amt;
};

const enableCustom = () => {
  isCustom.value = true;
  if (!customAmount.value || customAmount.value < 50) {
    customAmount.value = selectedAmount.value || 500;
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

const sendWalletTip = async () => {
  if (!isValidAmount.value || submitting.value) return;
  submitting.value = true;
  submittingMethod.value = 'wallet';
  try {
    const res: any = await orders_api.tipOrder(props.order._id, {
      amount: activeAmount.value,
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
      message: `₦${activeAmount.value.toLocaleString()} sent straight to ${ninjaName.value}'s wallet!`,
      toastType: 'success',
    });
    await fetchWallet();
    emit('tipped', updated);
  } catch (err: any) {
    showToast({
      title: 'Could not send tip',
      message: extractErrorMessage(err, 'Please try again.'),
      toastType: 'error',
    });
  } finally {
    submitting.value = false;
    submittingMethod.value = null;
  }
};

const sendCardTip = async () => {
  if (!isValidAmount.value || submitting.value) return;
  submitting.value = true;
  submittingMethod.value = 'card';
  try {
    // Keep callback_url clean without query params so Paystack appends ?trxref=...&reference=... cleanly
    const callbackUrl = `${window.location.origin}${route.path}`;
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_tip_order', String(props.order._id));
    }

    const res: any = await payments_api.initialize({
      amount: activeAmount.value,
      email: user.value?.email || undefined,
      callback_url: callbackUrl,
      metadata: {
        type: 'ninja_tip',
        orderId: props.order._id,
        tipAmount: activeAmount.value,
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
    submitting.value = false;
    submittingMethod.value = null;
  }
};

onMounted(() => {
  fetchWallet();
});
</script>
