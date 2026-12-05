<template>
  <div class="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 text-center">
    <div v-if="state === 'verifying'" class="space-y-3">
      <div class="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#FF5C1A]/30 border-t-[#FF5C1A]" />
      <p class="text-sm font-bold text-[#14110D]">Confirming your payment…</p>
      <p class="text-[11px] text-gray-500">Do not close this page.</p>
    </div>

    <div v-else-if="state === 'done'" class="space-y-3">
      <p class="text-lg font-black text-[#14110D]">Consultation booked</p>
      <p class="text-[12px] text-gray-600">The pharmacist has been notified. Opening your conversation…</p>
    </div>

    <div v-else class="space-y-3">
      <p class="text-lg font-black text-[#14110D]">Payment could not be confirmed</p>
      <p class="text-[12px] text-gray-600">{{ message }}</p>
      <button class="rounded-xl bg-[#FF5C1A] px-4 py-2.5 text-xs font-bold text-white" @click="router.push('/vendors?category=pharmacy')">
        Back to pharmacies
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config';

/**
 * The page Paystack returns to.
 *
 * Verification happens here, against our own reference, and only then does the session exist. The student is sent back to the pharmacy page with the thread
 * already in their list, so the conversation is where they left it rather than a thank-you screen.
 */
const route = useRoute();
const router = useRouter();
const state = ref<'verifying' | 'done' | 'failed'>('verifying');
const message = ref('');

onMounted(async () => {
  const reference = String(route.query.reference || '');
  if (!reference) {
    state.value = 'failed';
    message.value = 'No payment reference was returned.';
    return;
  }

  try {
    const res = await api.post('/consultations/verify-payment', { reference });
    const conversation = res?.data;
    state.value = 'done';

    const vendorId = conversation?.vendor?._id || conversation?.vendor;
    // Give the success state a beat, then land on the pharmacy with the thread ready.
    setTimeout(() => {
      router.replace(vendorId ? `/pharmacy/${vendorId}` : '/vendors?category=pharmacy');
    }, 900);
  } catch (error: any) {
    state.value = 'failed';
    message.value = error?.response?.data?.message || 'We could not verify that payment. If you were charged, contact support.';
  }
});
</script>
