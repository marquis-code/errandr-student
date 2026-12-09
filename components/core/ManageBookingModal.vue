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
              class="relative w-full h-[100dvh] sm:h-auto sm:max-h-[90dvh] sm:max-w-lg flex flex-col overflow-y-auto overscroll-contain rounded-none sm:rounded-3xl bg-white text-left text-gray-900 shadow-2xl border-0 sm:border sm:border-gray-200 transition-all"
            >
              <!-- Close Button -->
              <button
                type="button"
                aria-label="Close booking manager"
                @click="closeModal"
                class="fixed sm:absolute top-[max(14px,env(safe-area-inset-top))] right-4 z-20 w-9 h-9 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <XIcon class="w-4 h-4" aria-hidden="true" />
              </button>

              <!-- State 1: Lookup Booking Form -->
              <div v-if="!appointment" class="flex-1 flex flex-col justify-between bg-[#FAFAFA] sm:bg-white">
                <div class="px-5 pt-[max(24px,env(safe-area-inset-top))] pb-6 sm:p-6 bg-white flex-1 flex flex-col justify-center sm:block">
                  <div class="flex items-start gap-3 pr-10 mb-6">
                    <div class="w-10 h-10 rounded-2xl bg-[#FFF4EE] border border-[#FFD8C4] text-[#FF5C1A] flex items-center justify-center shrink-0">
                      <CalendarIcon class="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <DialogTitle as="h2" class="text-xl font-extrabold text-gray-900 tracking-tight leading-snug">
                        Manage your booking
                      </DialogTitle>
                      <p class="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
                        Enter your booking reference and email to view your slot, invoice, or cancel.
                      </p>
                    </div>
                  </div>

                  <form @submit.prevent="handleTrackBooking" class="space-y-4" aria-label="Find booking form">
                    <div>
                      <label for="bookingReference" class="block text-xs font-bold text-gray-800 mb-1.5">
                        Booking reference <span class="text-[#FF5C1A]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="bookingReference"
                        name="reference"
                        v-model="form.reference"
                        type="text"
                        required
                        autocorrect="off"
                        autocapitalize="characters"
                        spellcheck="false"
                        enterkeyhint="next"
                        aria-describedby="bookingRefHelp"
                        placeholder="e.g. BK-A1B2C3D4"
                        class="w-full min-h-[48px] bg-white text-gray-900 placeholder:text-gray-400 border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/20 rounded-xl px-3.5 py-3 text-base outline-none transition-all shadow-xs"
                      />
                      <p id="bookingRefHelp" class="mt-1 text-[11.5px] text-gray-500">
                        Sent in your booking confirmation email or receipt.
                      </p>
                    </div>

                    <div>
                      <label for="bookingEmail" class="block text-xs font-bold text-gray-800 mb-1.5">
                        Email address <span class="text-[#FF5C1A]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="bookingEmail"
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
                        class="w-full min-h-[48px] bg-white text-gray-900 placeholder:text-gray-400 border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/20 rounded-xl px-3.5 py-3 text-base outline-none transition-all shadow-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      :disabled="loading"
                      class="w-full min-h-[48px] mt-2 bg-[#FF5C1A] hover:bg-[#e54e12] disabled:opacity-60 text-white py-3.5 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] active:scale-[0.98] cursor-pointer"
                    >
                      <Loader2 v-if="loading" class="w-4 h-4 animate-spin" aria-hidden="true" />
                      <template v-else>
                        <span>Find Booking</span>
                        <ArrowRight class="w-4 h-4" aria-hidden="true" />
                      </template>
                    </button>
                  </form>
                </div>

                <!-- Clean light footer capabilities strip -->
                <div class="bg-[#FAFAFA] border-t border-gray-100 px-5 py-4 pb-[max(20px,env(safe-area-inset-bottom))]">
                  <p class="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                    What you can do here
                  </p>
                  <div class="grid grid-cols-3 gap-2">
                    <div
                      v-for="item in capabilities"
                      :key="item.title"
                      class="rounded-xl bg-white border border-gray-200/70 p-2.5"
                    >
                      <p class="text-[11.5px] font-bold text-gray-900 leading-tight">{{ item.title }}</p>
                      <p class="text-[10.5px] text-gray-500 mt-0.5 leading-snug">{{ item.desc }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- State 2: Booking Details -->
              <div v-else class="bg-white flex-1 px-5 pt-[max(20px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] sm:p-6">
                <div class="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-100 pr-10">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-200/80 overflow-hidden flex items-center justify-center shrink-0">
                      <img v-if="appointment.vendor?.logo" :src="appointment.vendor.logo" alt="" class="w-full h-full object-cover" />
                      <CalendarIcon v-else class="w-5 h-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-bold text-gray-900 text-base truncate">{{ appointment.vendor?.storeName || 'Service Provider' }}</h3>
                      <p class="text-xs text-gray-500 truncate">{{ appointment.vendor?.address }}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click="appointment = null"
                    class="inline-flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 shrink-0 cursor-pointer"
                  >
                    <ChevronLeft class="w-3.5 h-3.5" aria-hidden="true" />
                    Back
                  </button>
                </div>

                <div class="space-y-4">
                  <!-- Status and Total -->
                  <div class="flex justify-between items-center bg-[#FAFAFA] p-4 rounded-2xl border border-gray-200/70">
                    <div>
                      <p class="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Status</p>
                      <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize" :class="statusClass(appointment.status)">
                        {{ String(appointment.status || '').replace(/_/g, ' ') }}
                      </span>
                    </div>
                    <div class="text-right">
                      <p class="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Total</p>
                      <p class="text-lg font-extrabold text-[#FF5C1A] tabular-nums">₦{{ appointment.price?.toLocaleString() }}</p>
                    </div>
                  </div>

                  <!-- Date & Time -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="bg-[#FAFAFA] rounded-2xl p-3.5 border border-gray-200/70 flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-gray-200/80 text-[#FF5C1A] shrink-0">
                        <CalendarIcon class="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div class="min-w-0">
                        <p class="text-[11px] font-bold text-gray-500">Date</p>
                        <p class="text-xs font-bold text-gray-900 mt-0.5">{{ formatDate(appointment.scheduledDate) }}</p>
                      </div>
                    </div>
                    <div class="bg-[#FAFAFA] rounded-2xl p-3.5 border border-gray-200/70 flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-gray-200/80 text-[#FF5C1A] shrink-0">
                        <ClockIcon class="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div class="min-w-0">
                        <p class="text-[11px] font-bold text-gray-500">Time</p>
                        <p class="text-xs font-bold text-gray-900 mt-0.5 tabular-nums">{{ appointment.startTime }} - {{ appointment.endTime }}</p>
                      </div>
                    </div>
                  </div>

                  <!-- Services -->
                  <div>
                    <h4 class="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2.5">Services Booked</h4>
                    <div class="space-y-2.5">
                      <div v-for="(item, idx) in appointment.items" :key="idx" class="flex justify-between items-start gap-3 bg-[#FAFAFA] p-3.5 rounded-xl border border-gray-200/70">
                        <div class="min-w-0">
                          <p class="text-sm font-bold text-gray-900">{{ item.variantName || item.service?.name }}</p>
                          <p class="text-xs text-gray-500 mt-0.5">{{ item.durationInMinutes }} mins</p>
                          <div v-if="item.extras?.length" class="mt-1.5 space-y-0.5">
                            <p v-for="ext in item.extras" :key="ext.name" class="text-xs text-gray-500 flex items-center gap-1.5">
                              <span class="w-1 h-1 rounded-full bg-gray-400"></span>
                              {{ ext.name }}
                            </p>
                          </div>
                        </div>
                        <p class="text-sm font-bold text-gray-900 shrink-0 tabular-nums">₦{{ getItemTotal(item).toLocaleString() }}</p>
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
                        class="w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                      >
                        <Loader2 v-if="cancelling" class="w-4 h-4 animate-spin mr-2" aria-hidden="true" />
                        <span>Cancel Appointment</span>
                      </button>
                    </template>
                    <div v-else class="text-center text-xs font-medium text-gray-600 bg-[#FAFAFA] rounded-xl py-3 px-4 border border-gray-200/70">
                      This appointment cannot be cancelled because it is {{ String(appointment.status || '').replace(/_/g, ' ') }}.
                    </div>
                    <p class="text-xs text-center text-gray-400 mt-3">To reschedule, cancel this booking and pick a new slot.</p>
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
import { X as XIcon, Loader2, Calendar as CalendarIcon, Clock as ClockIcon, ArrowRight, ChevronLeft } from 'lucide-vue-next';
import { appointments_api } from '@/api_factory/modules/appointments';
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
  reference: '',
  email: ''
});

const loading = ref(false);
const cancelling = ref(false);
const appointment = ref<any>(null);

const capabilities = [
  {
    title: 'Booking status',
    desc: 'Check confirmation & slot time.'
  },
  {
    title: 'Your invoice',
    desc: 'View service fees & breakdown.'
  },
  {
    title: 'Easy cancel',
    desc: 'Cancel eligible slots anytime.'
  }
];

const closeModal = () => {
  emit('close');
};

const handleTrackBooking = async () => {
  loading.value = true;
  try {
    const res = await appointments_api.trackAppointment(form.value.reference.trim(), form.value.email.trim());
    appointment.value = res.data;
    showToast({ title: 'Success', message: 'Booking found successfully.', toastType: 'success' });
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not find booking with those details.', toastType: 'error' });
    appointment.value = null;
  } finally {
    loading.value = false;
  }
};

const handleCancel = async () => {
  const isConfirmed = await confirm({
    title: 'Cancel Appointment',
    message: 'Are you sure you want to cancel this appointment? This action cannot be undone.',
    variant: 'danger',
    confirmText: 'Yes, Cancel'
  });
  if (!isConfirmed) return;

  cancelling.value = true;
  try {
    await appointments_api.cancelTrackedAppointment(form.value.reference.trim(), form.value.email.trim());
    appointment.value.status = 'cancelled';
    showToast({ title: 'Cancelled', message: 'Your appointment has been cancelled.', toastType: 'success' });
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not cancel booking.', toastType: 'error' });
  } finally {
    cancelling.value = false;
  }
};

const canCancel = computed(() => {
  if (!appointment.value) return false;
  return ['pending', 'confirmed'].includes(appointment.value.status);
});

const formatDate = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

const getItemTotal = (item: any) => {
  let total = item.price;
  if (item.extras) {
    total += item.extras.reduce((sum: number, ext: any) => sum + ext.price, 0);
  }
  return total;
};

const statusClass = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-amber-100 text-amber-800';
    case 'confirmed': return 'bg-emerald-100 text-emerald-800';
    case 'completed': return 'bg-blue-100 text-blue-800';
    case 'cancelled': return 'bg-rose-100 text-rose-800';
    case 'no_show': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};
</script>
