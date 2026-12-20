<template>
  <Teleport to="body">
    <Transition name="partner-feedback">
      <div
        v-if="visible"
        class="fixed inset-0 flex items-end justify-center bg-[#14110e]/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
        style="z-index: 2147483000"
        @click.self="dismissForNow"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-feedback-title"
          class="flex h-[100dvh] max-h-none w-full flex-col overflow-hidden rounded-none shadow-2xl transition-colors sm:h-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-[28px]"
          :class="submitted ? 'bg-[#FFF8F2]' : 'bg-white'"
          @keydown="onKeydown"
        >
          <div class="flex-1 overflow-y-auto p-5 pt-[max(20px,env(safe-area-inset-top))] sm:p-7">
          <template v-if="!submitted">
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-center gap-2.5">
                <span class="grid h-10 w-10 place-items-center rounded-2xl bg-[#FFF1E8] text-lg text-[#F26A2E]">✦</span>
                <div>
                  <p class="text-[11px] font-bold text-[#B84416]">A tiny favour before the year ends</p>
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
              <p class="text-[12px] font-bold text-gray-500">How has Erranders been for you?</p>
              <div class="mt-2 flex items-start justify-between gap-1">
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  class="flex flex-1 flex-col items-center gap-1 rounded-xl border px-1 py-2 transition-all"
                  :class="rating >= star ? 'border-[#F26A2E] bg-[#FFF3EC] text-[#F26A2E]' : 'border-transparent bg-[#F7F4EF] text-gray-400 hover:border-[#F26A2E]/40'"
                  :aria-label="`${star} out of 5 — ${ratingLabels[star - 1]}`"
                  @click="rating = star"
                >
                  <Star class="h-5 w-5" :style="{ color: rating >= star ? '#F26A2E' : '#9CA3AF', fill: rating >= star ? 'currentColor' : 'none' }" />
                  <span class="text-[8.5px] font-bold leading-none" :class="rating >= star ? 'text-[#B84416]' : 'text-gray-400'">{{ ratingLabels[star - 1] }}</span>
                </button>
              </div>
            </div>

            <label class="mt-4 block">
              <span class="text-[12px] font-bold text-gray-500">Which store or service should we bring to your campus next?</span>
              <input v-model="vendorWish" type="text" maxlength="160" placeholder="e.g. a late-night suya spot, laundry, printing..." class="mt-1.5 w-full rounded-xl border-0 bg-[#F5F1EA] px-3.5 py-3 text-[13px] font-semibold text-[#14110e] outline-none transition-colors placeholder:text-gray-400 focus:bg-white focus:ring-1 focus:ring-[#F26A2E]/45" />
            </label>

            <label class="mt-3 block">
              <span class="text-[12px] font-bold text-gray-500">What should we fix or do better? Be honest — we can take it.</span>
              <textarea v-model="improvement" rows="3" maxlength="600" placeholder="Tell us the one thing that would make Erranders better for you..." class="mt-1.5 w-full resize-none rounded-xl border-0 bg-[#F5F1EA] px-3.5 py-3 text-[13px] font-semibold text-[#14110e] outline-none transition-colors placeholder:text-gray-400 focus:bg-white focus:ring-1 focus:ring-[#F26A2E]/45" />
            </label>

            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              <div>
                <span class="text-[12px] font-bold text-gray-500">How should we follow up?</span>
                <div ref="methodRef" class="relative mt-1.5">
                  <button
                    type="button"
                    class="flex w-full items-center justify-between gap-2 rounded-xl border-0 bg-[#F5F1EA] px-3.5 py-2.5 text-left text-[12px] font-semibold text-[#14110e] outline-none transition-colors focus:bg-white focus:ring-1 focus:ring-[#F26A2E]/45"
                    aria-haspopup="listbox"
                    :aria-expanded="methodOpen"
                    @click="methodOpen = !methodOpen"
                  >
                    {{ selectedMethodLabel }}
                    <ChevronDown class="h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform" :class="{ 'rotate-180': methodOpen }" />
                  </button>
                  <Transition name="feedback-dropdown">
                    <div v-if="methodOpen" class="absolute bottom-full left-0 right-0 z-30 mb-1 overflow-hidden rounded-xl border border-[#ECE7DF] bg-white p-1 shadow-xl" role="listbox">
                      <button
                        v-for="option in methodOptions"
                        :key="option.value"
                        type="button"
                        class="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition-colors hover:bg-[#FFF7F2]"
                        :class="improvementMethod === option.value ? 'text-[#B84416]' : 'text-gray-700'"
                        role="option"
                        :aria-selected="improvementMethod === option.value"
                        @click="selectMethod(option.value)"
                      >
                        {{ option.label }}
                        <Check v-if="improvementMethod === option.value" class="h-3.5 w-3.5 text-[#F26A2E]" />
                      </button>
                    </div>
                  </Transition>
                </div>
              </div>
              <label v-if="improvementMethod" class="block">
                <span class="text-[12px] font-bold text-gray-500">Best contact (optional)</span>
                <input v-model="contact" type="text" maxlength="120" :placeholder="improvementMethod === 'email' ? 'you@example.com' : 'Phone or handle'" class="mt-1.5 w-full rounded-xl border-0 bg-[#F5F1EA] px-3.5 py-2.5 text-[12px] font-semibold text-[#14110e] outline-none transition-colors placeholder:text-gray-400 focus:bg-white focus:ring-1 focus:ring-[#F26A2E]/45" />
              </label>
            </div>

            <p v-if="error" class="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-600">{{ error }}</p>

          </template>

          <template v-else>
            <div class="relative overflow-hidden rounded-[22px] px-2 py-2 text-center">
              <div class="pointer-events-none absolute inset-0 opacity-60" style="background-image: radial-gradient(#f3d6c6 1px, transparent 1px); background-size: 18px 18px;" />
              <div class="relative">
                <div class="thanks-mark mx-auto grid h-20 w-20 place-items-center rounded-full bg-white shadow-[0_16px_36px_-16px_rgba(242,106,46,0.55)]">
                  <span class="grid h-12 w-12 place-items-center rounded-full bg-[#F26A2E] text-white">
                    <Check class="h-6 w-6" stroke-width="3" />
                  </span>
                </div>
                <p class="mt-5 text-[12px] font-bold text-[#B84416]">You’re a gem.</p>
                <h2 class="mt-1 text-[27px] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#14110e]">
                  Thank you{{ user?.firstName ? `, ${user.firstName}` : '' }}.
                </h2>
                <p class="mx-auto mt-2.5 max-w-[290px] text-[13px] leading-relaxed text-gray-600">
                  Your note is on its way to the team. We read every single one — and we’ll use yours to make the next semester smoother.
                </p>

                <div class="mx-auto mt-5 flex w-fit items-center gap-1 rounded-full border border-[#F2DED1] bg-white px-3.5 py-2">
                  <Star v-for="n in 5" :key="n" class="h-3.5 w-3.5" :style="{ color: n <= rating ? '#F26A2E' : '#E5E7EB', fill: n <= rating ? 'currentColor' : 'none' }" />
                  <span class="ml-1 text-[10px] font-bold text-gray-500">{{ rating }}/5</span>
                </div>

                <button type="button" class="mt-6 w-full rounded-xl bg-[#14110e] px-6 py-3.5 text-[12px] font-extrabold text-white transition-transform hover:-translate-y-0.5" @click="visible = false">
                  Back to Erranders
                </button>
                <p class="mt-4 text-[10px] font-semibold text-gray-400">With love, from the Erranders team ✦</p>
              </div>
            </div>
          </template>
          </div>

          <div v-if="!submitted" class="shrink-0 border-t border-[#F0E8E0] bg-white px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-7">
            <button type="button" :disabled="!rating || submitting" class="w-full rounded-xl bg-[#F26A2E] px-4 py-3.5 text-[13px] font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(242,106,46,0.6)] transition-all hover:bg-[#d95a26] disabled:opacity-40" @click="submit">
              {{ submitting ? 'Sending your feedback…' : 'Send my feedback' }}
            </button>

            <div class="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <button type="button" class="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#B84416] hover:underline" :disabled="snoozing" @click="remindLater">
                <CalendarClock class="h-3.5 w-3.5" />
                {{ snoozing ? 'Saving…' : 'Remind me in 3 days' }}
              </button>
              <button type="button" class="text-[10.5px] font-semibold text-gray-400 hover:text-gray-600" @click="dismissForNow">
                I'll fill this later
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { CalendarClock, Check, ChevronDown, Star, X } from 'lucide-vue-next';
import { useRoute } from 'vue-router';
import { feedback_api } from '@/api_factory/modules/feedback';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useInstitution } from '@/composables/useInstitution';

const START = new Date('2026-12-10T00:00:00+01:00').getTime();
const END = new Date('2026-12-31T23:59:59.999+01:00').getTime();
const GUEST_SUBMITTED_KEY = 'errandr_partner_feedback_submitted';
const GUEST_SNOOZE_KEY = 'errandr_partner_feedback_snooze';
const GUEST_ID_KEY = 'errandr_partner_feedback_guest_id';

const ratingLabels = ['Not it', 'Could be better', 'Solid', 'Love it', 'Obsessed'];
const route = useRoute();
const { user } = useUser();
const { showToast } = useCustomToast();
const { hasChosen } = useInstitution();

const visible = ref(false);
const submitted = ref(false);
const submitting = ref(false);
const snoozing = ref(false);
const rating = ref(0);
const vendorWish = ref('');
const improvement = ref('');
const improvementMethod = ref('');
const methodOpen = ref(false);
const methodRef = ref<HTMLElement | null>(null);
const methodOptions = [
  { value: '', label: 'No follow-up needed' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
  { value: 'in-app', label: 'In-app message' },
];
const selectedMethodLabel = computed(
  () => methodOptions.find((o) => o.value === improvementMethod.value)?.label || 'No follow-up needed',
);

const selectMethod = (value: string) => {
  improvementMethod.value = value;
  methodOpen.value = false;
};

const onDocumentClick = (event: MouseEvent) => {
  if (methodOpen.value && methodRef.value && !methodRef.value.contains(event.target as Node)) {
    methodOpen.value = false;
  }
};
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
  if (event.key !== 'Escape') return;
  if (methodOpen.value) {
    methodOpen.value = false;
    return;
  }
  visible.value = false;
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
  // The campus picker owns the first-run screen. Never let the feedback survey
  // race it or cover it; the parent v-if also guards this, but this makes the
  // component safe if it is ever mounted elsewhere.
  if (!hasChosen.value) return;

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
  document.addEventListener('click', onDocumentClick);
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
  document.removeEventListener('click', onDocumentClick);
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
@keyframes thanks-pop {
  0% { transform: scale(0.82); opacity: 0; }
  60% { transform: scale(1.06); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

.thanks-mark {
  animation: thanks-pop 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.feedback-dropdown-enter-active,
.feedback-dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.feedback-dropdown-enter-from,
.feedback-dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
