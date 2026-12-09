<template>
  <TransitionRoot appear :show="isOpen" as="template">
    <Dialog as="div" @close="closeModal" class="relative z-[120]">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto overscroll-contain">
        <div class="flex min-h-full items-end sm:items-center justify-center p-0 sm:p-4">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="translate-y-full sm:translate-y-4 sm:scale-95 opacity-0"
            enter-to="translate-y-0 sm:scale-100 opacity-100"
            leave="duration-200 ease-in"
            leave-from="translate-y-0 sm:scale-100 opacity-100"
            leave-to="translate-y-full sm:translate-y-4 sm:scale-95 opacity-0"
          >
            <DialogPanel
              style="color-scheme: light;"
              class="relative w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl bg-white text-left text-gray-900 shadow-2xl border-t sm:border border-gray-200 transition-all"
            >
              <!-- Mobile grab handle -->
              <div class="pt-3 pb-1 flex justify-center sm:hidden" aria-hidden="true">
                <span class="w-10 h-1 rounded-full bg-gray-200"></span>
              </div>

              <!-- Close Button -->
              <button
                type="button"
                aria-label="Close order tracker"
                @click="closeModal"
                class="absolute top-3.5 right-3.5 z-10 w-9 h-9 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full flex items-center justify-center transition-colors"
              >
                <XIcon class="w-4 h-4" aria-hidden="true" />
              </button>

              <!-- State 1: Track Order Form -->
              <div v-if="!order">
                <div class="px-5 pt-4 pb-5 sm:p-6">
                  <div class="flex items-start gap-3 pr-10 mb-5">
                    <div class="w-10 h-10 rounded-2xl bg-[#FFF4EE] border border-[#FFD8C4] text-[#FF5C1A] flex items-center justify-center shrink-0">
                      <PackageIcon class="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <DialogTitle as="h2" class="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight leading-snug">
                        Track &amp; Manage Order
                      </DialogTitle>
                      <p class="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
                        Enter your order reference and email to check live status, view your receipt, or cancel.
                      </p>
                    </div>
                  </div>

                  <form @submit.prevent="handleTrackOrder" class="space-y-4" aria-label="Track order form">
                    <div>
                      <label for="orderNumber" class="block text-xs font-bold text-gray-800 mb-1.5">
                        Order reference <span class="text-[#FF5C1A]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="orderNumber"
                        name="orderNumber"
                        v-model="form.orderNumber"
                        type="text"
                        required
                        autocorrect="off"
                        autocapitalize="characters"
                        spellcheck="false"
                        enterkeyhint="next"
                        aria-describedby="orderRefHelp"
                        placeholder="e.g. ERR-A1B2C3D4"
                        class="w-full min-h-[48px] bg-[#F9FAFB] focus:bg-white text-gray-900 placeholder:text-gray-400 border border-gray-300 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/20 rounded-xl px-3.5 py-3 text-base outline-none transition-all"
                      />
                      <p id="orderRefHelp" class="mt-1 text-[11.5px] text-gray-500">
                        Found in your confirmation email or WhatsApp update.
                      </p>
                    </div>

                    <div>
                      <label for="trackOrderEmail" class="block text-xs font-bold text-gray-800 mb-1.5">
                        Email address <span class="text-[#FF5C1A]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="trackOrderEmail"
                        name="email"
                        v-model="form.email"
                        type="email"
                        required
                        autocomplete="email"
                        autocorrect="off"
                        autocapitalize="none"
                        spellcheck="false"
                        enterkeyhint="done"
                        placeholder="you@example.com"
                        class="w-full min-h-[48px] bg-[#F9FAFB] focus:bg-white text-gray-900 placeholder:text-gray-400 border border-gray-300 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/20 rounded-xl px-3.5 py-3 text-base outline-none transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      :disabled="loading"
                      class="w-full min-h-[48px] mt-1 bg-[#FF5C1A] hover:bg-[#e54e12] disabled:opacity-60 text-white py-3.5 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] active:scale-[0.98]"
                    >
                      <Loader2 v-if="loading" class="w-4 h-4 animate-spin" aria-hidden="true" />
                      <template v-else>
                        <span>Track Order</span>
                        <ArrowRight class="w-4 h-4" aria-hidden="true" />
                      </template>
                    </button>
                  </form>
                </div>

                <!-- Subtle clean footer capabilities strip -->
                <div class="bg-[#FAFAFA] border-t border-gray-100 px-5 py-4 pb-[calc(18px+env(safe-area-inset-bottom))]">
                  <p class="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                    What you can do here
                  </p>
                  <div class="grid grid-cols-3 gap-2">
                    <div
                      v-for="item in slides"
                      :key="item.title"
                      class="rounded-xl bg-white border border-gray-200/80 p-2.5"
                    >
                      <p class="text-[11.5px] font-bold text-gray-900 leading-tight">{{ item.title }}</p>
                      <p class="text-[10.5px] text-gray-500 mt-0.5 leading-snug">{{ item.desc }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- State 2: Order Details -->
              <div v-else class="bg-white p-5 sm:p-6 pb-[calc(20px+env(safe-area-inset-bottom))]">
                <div class="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-100 pr-10">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                      <video v-if="order.vendor?.logo && order.vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i)" :src="order.vendor.logo" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                      <img v-else-if="order.vendor?.logo" :src="order.vendor.logo" alt="" class="w-full h-full object-cover" />
                      <PackageIcon v-else class="w-5 h-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-bold text-gray-900 text-base truncate">{{ order.vendor?.storeName || 'Custom Errands' }}</h3>
                      <p class="text-xs text-gray-500 truncate">{{ order.type === 'custom_errand' ? 'Erranders Delivery' : order.vendor?.address }}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click="order = null"
                    class="inline-flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 shrink-0"
                  >
                    <ChevronLeft class="w-3.5 h-3.5" aria-hidden="true" />
                    Back
                  </button>
                </div>

                <div class="space-y-4">
                  <!-- Status and Total -->
                  <div class="flex justify-between items-center bg-[#FAFAFA] p-4 rounded-2xl border border-gray-200/80">
                    <div>
                      <p class="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Status</p>
                      <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize" :class="statusClass(order.status)">
                        {{ order.status.replace(/_/g, ' ') }}
                      </span>
                    </div>
                    <div class="text-right">
                      <p class="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Total</p>
                      <p class="text-lg font-extrabold text-[#FF5C1A] tabular-nums">₦{{ order.total?.toLocaleString() }}</p>
                    </div>
                  </div>

                  <!-- Date & Location -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="bg-[#FAFAFA] rounded-2xl p-3.5 border border-gray-200/80 flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-gray-200 text-[#FF5C1A] shrink-0">
                        <CalendarIcon class="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div class="min-w-0">
                        <p class="text-[11px] font-bold text-gray-500">Order Date</p>
                        <p class="text-xs font-bold text-gray-900 mt-0.5">{{ formatDate(order.createdAt) }}</p>
                      </div>
                    </div>
                    <div class="bg-[#FAFAFA] rounded-2xl p-3.5 border border-gray-200/80 flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-gray-200 text-[#FF5C1A] shrink-0">
                        <MapPinIcon class="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-[11px] font-bold text-gray-500">Delivery Address</p>
                        <p class="text-xs font-bold text-gray-900 line-clamp-2 mt-0.5" :title="order.deliveryAddress || order.customDetails?.dropoffLocation || 'Not provided'">
                          {{ order.deliveryAddress || order.customDetails?.dropoffLocation || 'Not provided' }}
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- Items List -->
                  <div>
                    <h4 class="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2.5">Order Items</h4>
                    <div v-if="order.type === 'custom_errand'" class="text-sm text-gray-900 bg-[#FAFAFA] p-4 rounded-xl border border-gray-200/80">
                      <p><span class="font-bold">Pickup:</span> {{ order.customDetails?.pickupLocation }}</p>
                      <p class="mt-2"><span class="font-bold">Details:</span> {{ order.customDetails?.description }}</p>
                    </div>

                    <div v-else class="space-y-2.5">
                      <div v-for="(item, idx) in order.items" :key="idx" class="flex justify-between items-start gap-3 bg-[#FAFAFA] p-3.5 rounded-xl border border-gray-200/80">
                        <div class="min-w-0">
                          <p class="text-sm font-bold text-gray-900">{{ item.name }} x{{ item.quantity }}</p>
                          <div v-if="item.customizations?.length" class="mt-1.5 space-y-0.5">
                            <p v-for="ext in item.customizations" :key="ext.name" class="text-xs text-gray-500 flex items-center gap-1.5">
                              <span class="w-1 h-1 rounded-full bg-gray-400"></span>
                              {{ ext.name }}: {{ ext.selected }} (+₦{{ ext.price }})
                            </p>
                          </div>
                        </div>
                        <p class="text-sm font-bold text-gray-900 shrink-0 tabular-nums">₦{{ item.subtotal?.toLocaleString() }}</p>
                      </div>
                      <div v-for="(pack, pIdx) in order.packs" :key="'pack'+pIdx" class="flex justify-between items-start bg-[#FAFAFA] p-3.5 rounded-xl border border-gray-200/80">
                        <div>
                          <p class="text-sm font-bold text-gray-900">Pack: {{ pack.name || 'Custom Pack' }}</p>
                          <div class="mt-1.5 space-y-0.5">
                            <p v-for="item in pack.items" :key="item.name" class="text-xs text-gray-500 flex items-center gap-1.5">
                              <span class="w-1 h-1 rounded-full bg-gray-400"></span>
                              {{ item.name }} x{{ item.quantity }}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Actions -->
                  <div class="pt-1">
                    <template v-if="canCancel">
                      <button
                        type="button"
                        @click="handleCancel"
                        :disabled="cancelling"
                        class="w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                      >
                        <Loader2 v-if="cancelling" class="w-4 h-4 animate-spin mr-2" aria-hidden="true" />
                        <span>Cancel Order</span>
                      </button>
                    </template>
                    <div v-else class="text-center text-xs font-medium text-gray-600 bg-[#FAFAFA] rounded-xl py-3 px-4 border border-gray-200/80">
                      This order cannot be cancelled because it is {{ order.status.replace(/_/g, ' ') }}.
                    </div>
                  </div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Dialog, DialogPanel, DialogTitle, TransitionRoot, TransitionChild } from '@headlessui/vue';
import { X as XIcon, Loader2, Calendar as CalendarIcon, MapPin as MapPinIcon, Package as PackageIcon, ArrowRight, ChevronLeft } from 'lucide-vue-next';
import { orders_api } from '@/api_factory/modules/orders';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useConfirmModal } from '@/composables/core/useConfirmModal';

defineProps({
  isOpen: {
    type: Boolean,
    required: true
  }
});

const emit = defineEmits(['close']);

const { showToast } = useCustomToast();
const { confirm } = useConfirmModal();

const form = ref({
  orderNumber: '',
  email: ''
});

const loading = ref(false);
const cancelling = ref(false);
const order = ref<any>(null);

const slides = [
  {
    title: 'Live tracking',
    desc: 'Follow your Ninja in real time.'
  },
  {
    title: 'Instant receipt',
    desc: 'View totals and item breakdown.'
  },
  {
    title: 'Quick cancel',
    desc: 'Cancel eligible orders safely.'
  }
];

const closeModal = () => {
  emit('close');
};

const handleTrackOrder = async () => {
  loading.value = true;
  try {
    const res = await orders_api.trackOrder(form.value.orderNumber.trim(), form.value.email.trim());
    order.value = res.data;
    showToast({ title: 'Success', message: 'Order found successfully.', toastType: 'success' });
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not find order with those details.', toastType: 'error' });
    order.value = null;
  } finally {
    loading.value = false;
  }
};

const handleCancel = async () => {
  const isConfirmed = await confirm({
    title: 'Cancel Order',
    message: 'Are you sure you want to cancel this order? This action cannot be undone.',
    variant: 'danger',
    confirmText: 'Yes, Cancel'
  });
  if (!isConfirmed) return;

  cancelling.value = true;
  try {
    await orders_api.cancelTrackedOrder(form.value.orderNumber.trim(), form.value.email.trim());
    order.value.status = 'cancelled';
    showToast({ title: 'Cancelled', message: 'Your order has been cancelled.', toastType: 'success' });
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not cancel order.', toastType: 'error' });
  } finally {
    cancelling.value = false;
  }
};

const canCancel = computed(() => {
  if (!order.value) return false;
  return ['pending', 'awaiting_payment', 'negotiating', 'scheduled'].includes(order.value.status);
});

const formatDate = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const statusClass = (status: string) => {
  switch (status) {
    case 'pending':
    case 'awaiting_payment': return 'bg-amber-100 text-amber-800';
    case 'confirmed':
    case 'preparing': return 'bg-emerald-100 text-emerald-800';
    case 'ready_for_pickup':
    case 'picked_up':
    case 'in_transit': return 'bg-purple-100 text-purple-800';
    case 'delivered': return 'bg-blue-100 text-blue-800';
    case 'cancelled':
    case 'refunded': return 'bg-rose-100 text-rose-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};
</script>
