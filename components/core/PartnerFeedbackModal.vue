<template>
  <Teleport to="body">
    <Transition name="partner-feedback">
      <div
        v-if="visible"
        class="fixed inset-0 z-[2000000] flex items-end justify-center bg-[#14110e]/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
        @click.self="dismissForNow"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-feedback-title"
          class="max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-[28px] sm:p-7"
          @keydown="onKeydown"
        >
          <template v-if="!submitted">
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-center gap-2.5">
                <span class="grid h-10 w-10 place-items-center rounded-2xl bg-[#FFF1E8] text-lg text-[#F26A2E]">✦</span>
                <div>
                  <p class="text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#B84416]">A tiny favour before the year ends</p>
                  <p class="mt-0.5 text-[11px] font-semibold text-gray-400">Takes about 60 seconds</p>
                </div>
              </div>
              <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200" aria-label="Close feedback" @click="dismissForNow">
                <X class="h-4 w-4" />
              </button>
            </div>

            <h2 id="partner-feedback-title" class="mt-4 text-[26px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#14110e]">
              You showed up for us.<br /><span class="text-[#F26A2E]">Can we ask for 60 seconds?</span>
            </h2>
            <p class="mt-2 text-[13px] leading-relaxed text-gray-600">
              Thank you for letting us run your errands this year — the small ones, the last-minute
              ones, and the ones that saved your day. Tell us how we did and what you want to see next.
            </p>

            <div class="mt-5">
              <p class="text-[11px] font-extrabold uppercase tracking-[0.12em] text-gray-400">How has Erranders been for you?</p>
              <div class="mt-2 flex items-start justify-between gap-1">
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  class="flex flex-1 flex-col items-center gap-1 rounded-xl border px-1 py-2 transition-all"
                  :class="rating >= star ? 'border-[#F26A2E] bg-[#FFF3EC] text-[#F26A2E]' : 'border-gray-200 text-gray-300 hover:border-[#F26A2E]/40'"
                  :aria-label="`${star} out of 5 — ${ratingLabels[star - 1]}`"
                  @click="rating = star"
                >
                  <Star class="h-5 w-5" :fill="rating >= star ? 'currentColor' : 'none'" />
                  <span class="text-[8.5px] font-bold leading-none" :class="rating >= star ? 'text-[#B84416]' : 'text-gray-400'">{{ ratingLabels[star - 1] }}</span>
                </button>
              </div>
            </div>

            <label class="mt-4 block">
              <span class="text-[11px] font-extrabold uppercase tracking-[0.12em] text-gray-400">Which store or service should we bring to your campus next?</span>
              <input v-model="vendorWish" type="text" maxlength="160" placeholder="e.g. a late-night suya spot, laundry, printing..." class="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-3 text-[13px] font-semibold outline-none focus:border-[#F26A2E] focus:bg-white" />
            </label>

            <label class="mt-3 block">
              <span class="text-[11px] font-extrabold uppercase tracking-[0.12em] text-gray-400">What should we fix or do better? Be honest — we can take it.</span>
              <textarea v-model="improvement" rows="3" maxlength="600" placeholder="Tell us the one thing that would make Erranders better for you..." class="mt-1.5 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-3 text-[13px] font-semibold outline-none focus:border-[#F26A2E] focus:bg-white" />
            </label>

            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              <label class="block">
                <span class="text-[11px] font-extrabold uppercase tracking-[0.12em] text-gray-400">How should we follow up?</span>
                <select v-model="improvementMethod" class="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[12px] font-semibold outline-none focus:border-[#F26A2E] focus:bg-white">
                  <option value="">No follow-up needed</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="in-app">In-app message</option>
                </select>
              </label>
              <label v-if="improvementMethod" class="block">
                <span class="text-[11px] font-extrabold uppercase tracking-[0.12em] text-gray-400">Best contact (optional)</span>
                <input v-model="contact" type="text" maxlength="120" :placeholder="improvementMethod === 'email' ? 'you@example.com' : 'Phone or handle'" class="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[12px] font-semibold outline-none focus:border-[#F26A2E] focus:bg-white" />
              </label>
            </div>

            <p v-if="error" class="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-600">{{ error }}</p>

            <div class="sticky bottom-0 -mx-5 mt-4 border-t border-gray-100 bg-white px-5 pb-1 pt-3 sm:-mx-7 sm:px-7">
              <button type="button" :disabled="!rating || submitting" class="w-full rounded-xl bg-[#F26A2E] px-4 py-3.5 text-[13px] font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(242,106,46,0.6)] transition-all hover:bg-[#d95a26] disabled:opacity-40" @click="submit">
                {{ submitting ? 'Sending your feedback…' : 'Send my feedback' }}
              </button>

              <div class="mt-2.5 flex flex-col items-center gap-1.5">
                <button type="button" class="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#B84416] hover:underline" :disabled="snoozing" @click="remindLater">
                  <CalendarClock class="h-3.5 w-3.5" />
                  {{ snoozing ? 'Saving…' : 'Remind me in 3 days' }}
                </button>
                <button type="button" class="text-[10px] font-semibold text-gray-400 hover:text-gray-600" @click="dismissForNow">
                  I'll fill this later
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="py-8 text-center">
              <div class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFF1E8] text-3xl">✦</div>
              <h2 class="mt-4 text-[25px] font-extrabold tracking-[-0.03em] text-[#14110e]">You just made Erranders better.</h2>
              <p class="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-gray-600">
                Thank you for being part of this. We read every note, and we’ll use yours to make the next semester smoother.
              </p>
              <button type="button" class="mt-6 rounded-xl bg-[#14110e] px-6 py-3 text-[12px] font-extrabold text-white" @click="visible = false">
                Back to Erranders
              </button>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { CalendarClock, Star, X } from 'lucide-vue-next';
import { useRoute } from 'vue-router';
import { feedback_api } from '@/api_factory/modules/feedback';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';

const START = new Date('2026-12-10T00:00:00+01:00').getTime();
const END = new Date('2026-12-31T23:59:59.999+01:00').getTime();
const GUEST_SUBMITTED_KEY = 'errandr_partner_feedback_submitted';
const GUEST_SNOOZE_KEY = 'errandr_partner_feedback_snooze';
const GUEST_ID_KEY = 'errandr_partner_feedback_guest_id';

const ratingLabels = ['Not it', 'Could be better', 'Solid', 'Love it', 'Obsessed'];
const route = useRoute();
const { user } = useUser();
const { showToast } = useCustomToast();

const visible = ref(false);
const submitted = ref(false);
const submitting = ref(false);
const snoozing = ref(false);
const rating = ref(0);
const vendorWish = ref('');
const improvement = ref('');
const improvementMethod = ref('');
const contact = ref('');
const error = ref('');
const panel = ref<HTMLElement | null>(null);
let lastFocused: HTMLElement | null = null;

const guestId = () => {
  if (typeof localStorage === 'undefined') return '';
  let id = localStorage.getItem(GUEST_ID_KEY);
  if (!id) {
    id = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(GUEST_ID_KEY, id);
  }
  return id;
};

const snoozeIsActive = () => {
  if (typeof localStorage === 'undefined') return false;
  const value = localStorage.getItem(GUEST_SNOOZE_KEY);
  return Boolean(value && new Date(value).getTime() > Date.now());
};

const dismissForNow = () => {
  visible.value = false;
};

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') visible.value = false;
};

watch(visible, async (open) => {
  if (typeof document === 'undefined') return;
  if (open) {
    lastFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    await nextTick();
    panel.value?.querySelector<HTMLButtonElement>('button[aria-label="Close feedback"]')?.focus();
  } else {
    document.body.style.overflow = '';
    lastFocused?.focus?.();
  }
});

const submit = async () => {
  if (!rating.value || submitting.value) return;
  submitting.value = true;
  error.value = '';
  try {
    await feedback_api.submit({
      rating: rating.value,
      vendorWish: vendorWish.value.trim(),
      improvement: improvement.value.trim(),
      improvementMethod: improvementMethod.value,
      contact: contact.value.trim(),
      page: route.fullPath,
      guestId: guestId(),
    });
    if (typeof localStorage !== 'undefined') localStorage.setItem(GUEST_SUBMITTED_KEY, new Date().toISOString());
    submitted.value = true;
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Could not send that. Please try again.';
  } finally {
    submitting.value = false;
  }
};

const remindLater = async () => {
  if (snoozing.value) return;
  snoozing.value = true;
  try {
    const res: any = await feedback_api.snooze(3);
    const until = res?.data?.data?.snoozeUntil || res?.data?.snoozeUntil;
    if (typeof localStorage !== 'undefined' && until) {
      localStorage.setItem(GUEST_SNOOZE_KEY, until);
    }
    visible.value = false;
    showToast({ title: 'We’ll come back', message: 'We’ll ask again in 3 days. Enjoy the rest of your day.', toastType: 'success' });
  } catch {
    showToast({ title: 'Could not snooze', message: 'Please try again.', toastType: 'error' });
  } finally {
    snoozing.value = false;
  }
};

onMounted(async () => {
  const now = Date.now();
  if (now < START || now > END) return;
  if (typeof localStorage !== 'undefined' && localStorage.getItem(GUEST_SUBMITTED_KEY)) return;
  if (snoozeIsActive()) return;

  try {
    const res: any = await feedback_api.getStatus();
    const status = res?.data?.data ?? res?.data;
    if (!status?.active || status?.submitted) return;
    if (status?.snoozeUntil && new Date(status.snoozeUntil).getTime() > now) return;
    if (typeof localStorage !== 'undefined' && status?.snoozeUntil) localStorage.setItem(GUEST_SNOOZE_KEY, status.snoozeUntil);
  } catch {
    // Guests without a session still get the local prompt.
  }

  contact.value = user.value?.email || user.value?.phone || '';
  visible.value = true;
  document.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
  if (typeof document !== 'undefined') document.body.style.overflow = '';
});
</script>

<style scoped>
.partner-feedback-enter-active,
.partner-feedback-leave-active {
  transition: opacity 0.2s ease;
}
.partner-feedback-enter-active > div > div,
.partner-feedback-leave-active > div > div {
  transition: transform 0.22s ease;
}
.partner-feedback-enter-from,
.partner-feedback-leave-to {
  opacity: 0;
}
.partner-feedback-enter-from > div > div,
.partner-feedback-leave-to > div > div {
  transform: translateY(12px);
}
</style>
