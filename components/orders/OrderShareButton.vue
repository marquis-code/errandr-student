<template>
  <button
    type="button"
    class="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700 shadow-sm transition-all hover:border-[#FF5C1A] hover:text-[#FF5C1A] active:scale-95"
    aria-label="Share this order for live tracking"
    @click="open"
  >
    <Share2 class="h-3.5 w-3.5" aria-hidden="true" />
    <span>Share order</span>
  </button>

  <UiModal
    :is-open="isOpen"
    title="Share this order"
    description="They can follow the delivery live. No account needed."
    size="sm"
    @close="close"
  >
    <div class="space-y-4">
      <div class="rounded-2xl border border-orange-100 bg-[#FFF8F1] p-4">
        <div class="flex items-start gap-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FF5C1A]/10 text-[#FF5C1A]">
            <Link2 class="h-4 w-4" aria-hidden="true" />
          </span>
          <div class="min-w-0">
            <p class="text-sm font-extrabold text-gray-900">Live order link</p>
            <p class="mt-1 text-xs leading-relaxed text-gray-600">
              Anyone with this link can see this order's status, items, destination and rider.
              Your phone number, email, payment details and delivery PIN stay hidden.
            </p>
          </div>
        </div>
      </div>

      <div v-if="loading" class="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm font-bold text-gray-500">
        <Loader2 class="h-4 w-4 animate-spin text-[#FF5C1A]" aria-hidden="true" />
        Creating your tracking link...
      </div>

      <div v-else-if="error" class="rounded-2xl border border-rose-100 bg-rose-50 p-4">
        <p class="text-sm font-bold text-rose-700">{{ error }}</p>
        <button
          type="button"
          class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-rose-700 shadow-sm ring-1 ring-rose-200 transition hover:bg-rose-100"
          @click="createLink"
        >
          <RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </button>
      </div>

      <template v-else-if="link">
        <div class="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-1.5 pl-3">
          <Link2 class="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
          <p class="min-w-0 flex-1 truncate text-xs font-medium text-gray-500" :title="link">{{ link }}</p>
          <button
            type="button"
            class="shrink-0 rounded-lg bg-[#171310] px-3 py-2 text-xs font-bold text-white transition hover:bg-black active:scale-95"
            @click="copyLink"
          >
            <span class="inline-flex items-center gap-1.5">
              <Check v-if="copied" class="h-3.5 w-3.5" aria-hidden="true" />
              <Copy v-else class="h-3.5 w-3.5" aria-hidden="true" />
              {{ copied ? 'Copied' : 'Copy' }}
            </span>
          </button>
        </div>

        <div :class="canNativeShare ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-2 gap-2'">
          <button
            v-if="canNativeShare"
            type="button"
            class="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-gray-200 bg-white px-2 py-3 text-xs font-bold text-gray-700 transition hover:border-[#FF5C1A] hover:text-[#FF5C1A]"
            @click="nativeShare"
          >
            <Share2 class="h-5 w-5" aria-hidden="true" />
            More
          </button>
          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-green-100 bg-green-50 px-2 py-3 text-xs font-bold text-green-700 transition hover:bg-green-100"
            @click="shareWhatsApp"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
            WhatsApp
          </button>
          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-gray-200 bg-gray-50 px-2 py-3 text-xs font-bold text-gray-700 transition hover:bg-gray-100"
            @click="copyLink"
          >
            <Copy class="h-5 w-5" aria-hidden="true" />
            Copy link
          </button>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <p class="text-[11px] font-medium leading-relaxed text-gray-400">
            This link works while the order is on the way and after delivery.
          </p>
          <button
            type="button"
            class="shrink-0 rounded-lg px-2 py-1.5 text-[11px] font-bold text-gray-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
            :disabled="stopping"
            @click="stopSharing"
          >
            {{ stopping ? 'Stopping…' : 'Stop sharing' }}
          </button>
        </div>
      </template>
    </div>
  </UiModal>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Check, Copy, Link2, Loader2, RefreshCw, Share2 } from 'lucide-vue-next';
import UiModal from '@/components/ui/UiModal.vue';
import { orders_api } from '@/api_factory/modules/orders';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useConfirmModal } from '@/composables/core/useConfirmModal';

const props = defineProps<{
  orderId: string;
  orderNumber?: string;
  recipientName?: string;
}>();

const { showToast } = useCustomToast();
const { confirm } = useConfirmModal();

const isOpen = ref(false);
const loading = ref(false);
const stopping = ref(false);
const error = ref('');
const link = ref('');
const copied = ref(false);
const canNativeShare = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

const shareText = () => {
  const text = props.recipientName
    ? `I placed an Erranders order for you. Follow it here:`
    : `Follow my Erranders order${props.orderNumber ? ` #${props.orderNumber}` : ''} here:`;
  return `${text} ${link.value}`;
};

const createLink = async () => {
  if (!props.orderId || loading.value) return;
  loading.value = true;
  error.value = '';
  try {
    const res: any = await orders_api.shareOrder(props.orderId);
    if (!res || res.type === 'ERROR') {
      error.value = res?.data?.message || 'Could not create a tracking link. Please try again.';
      return;
    }
    const data = res.data || res;
    link.value = data.url || (data.token && typeof window !== 'undefined'
      ? `${window.location.origin}/orders/share/${data.token}`
      : '');
    if (!link.value) {
      error.value = 'The tracking link could not be created. Please try again.';
    }
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Could not create a tracking link. Please try again.';
  } finally {
    loading.value = false;
  }
};

const open = () => {
  isOpen.value = true;
  if (!link.value && !loading.value) createLink();
};

const close = () => {
  isOpen.value = false;
};

const copyLink = async () => {
  if (!link.value) return;
  try {
    await navigator.clipboard.writeText(link.value);
    copied.value = true;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => { copied.value = false; }, 1800);
    showToast({ title: 'Link copied', message: 'Share it with anyone who needs to follow this order.', toastType: 'success' });
  } catch {
    showToast({ title: 'Could not copy', message: 'Select and copy the link manually.', toastType: 'error' });
  }
};

const nativeShare = async () => {
  if (!link.value || typeof navigator === 'undefined' || !navigator.share) return;
  try {
    await navigator.share({
      title: 'Track an Erranders order',
      text: shareText(),
      url: link.value,
    });
  } catch (e: any) {
    if (e?.name !== 'AbortError') {
      showToast({ title: 'Could not share', message: 'Try copying the link instead.', toastType: 'error' });
    }
  }
};

const shareWhatsApp = () => {
  if (!link.value) return;
  window.open(`https://wa.me/?text=${encodeURIComponent(shareText())}`, '_blank', 'noopener,noreferrer');
};

const stopSharing = async () => {
  if (stopping.value) return;
  const ok = await confirm({
    title: 'Stop sharing?',
    message: 'The current tracking link will stop working for anyone who has it. You can create a new link later.',
    confirmText: 'Stop sharing',
    cancelText: 'Keep sharing',
    variant: 'warning',
  });
  if (!ok) return;

  stopping.value = true;
  try {
    const res: any = await orders_api.revokeOrderShare(props.orderId);
    if (!res || res.type === 'ERROR') {
      showToast({ title: 'Could not stop sharing', message: res?.data?.message || 'Please try again.', toastType: 'error' });
      return;
    }
    link.value = '';
    copied.value = false;
    isOpen.value = false;
    showToast({ title: 'Sharing stopped', message: 'The old tracking link no longer works.', toastType: 'success' });
  } catch (e: any) {
    showToast({ title: 'Could not stop sharing', message: e?.message || 'Please try again.', toastType: 'error' });
  } finally {
    stopping.value = false;
  }
};

onMounted(() => {
  canNativeShare.value = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
});

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer);
});
</script>
