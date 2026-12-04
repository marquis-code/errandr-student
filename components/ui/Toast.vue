<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        class="pointer-events-none fixed inset-x-0 z-[9999999] flex flex-col items-center gap-2 px-4"
        style="top: calc(env(safe-area-inset-top, 0px) + 0.75rem)"
      >
        <TransitionGroup name="toast">
          <div
            v-for="toast in toasts"
            :key="toast.id"
            class="toast-card pointer-events-auto w-full max-w-[420px] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)]"
            role="status"
            @click="toast.action ? toast.action() : null; removeToast(toast.id)"
          >
            <div class="flex items-start gap-3 p-3.5">
              <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full" :class="toneFor(toast).iconBg">
                <CheckCircle v-if="toast.type === 'success'" :size="17" :class="toneFor(toast).icon" />
                <AlertCircle v-else-if="toast.type === 'error'" :size="17" :class="toneFor(toast).icon" />
                <AlertTriangle v-else-if="toast.type === 'warning'" :size="17" :class="toneFor(toast).icon" />
                <img v-else-if="toast.type === 'notification'" :src="errandersLogo" alt="" class="h-5 w-5 rounded-full object-contain" />
                <Info v-else :size="17" :class="toneFor(toast).icon" />
              </span>

              <div class="min-w-0 flex-1 pt-0.5">
                <p v-if="toast.title" class="text-[13px] font-bold leading-tight text-gray-900">
                  {{ toast.title }}
                </p>
                <p class="mt-0.5 break-words text-[12.5px] leading-snug text-gray-600">
                  {{ toast.message }}
                </p>
              </div>

              <button
                type="button"
                class="-mr-1 -mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-gray-300 transition hover:bg-gray-50 hover:text-gray-500"
                aria-label="Dismiss"
                @click.stop="removeToast(toast.id)"
              >
                <X :size="13" />
              </button>
            </div>

            <div class="h-1 w-full" :class="toneFor(toast).bar" />
          </div>
        </TransitionGroup>
      </div>
    </Teleport>
  </ClientOnly>
</template>

<script setup lang="ts">
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import errandersLogo from '@/assets/img/erranders.png'

const { toasts, removeToast } = useToast()

/*
 * A toast carries a sentence someone has to read — usually the reason a payment did not go through. Solid saturation
 * backgrounds made that sentence white-on-red and hard to scan; this is a white card with a tinted icon and a thin accent,
 * so the message keeps full contrast and can wrap to three lines without looking broken.
 */
const TONES = {
  error: { iconBg: 'bg-rose-50', icon: 'text-rose-600', bar: 'bg-rose-500' },
  success: { iconBg: 'bg-emerald-50', icon: 'text-emerald-600', bar: 'bg-emerald-500' },
  warning: { iconBg: 'bg-amber-50', icon: 'text-amber-600', bar: 'bg-amber-500' },
  info: { iconBg: 'bg-blue-50', icon: 'text-blue-600', bar: 'bg-blue-500' },
  notification: { iconBg: 'bg-gray-50', icon: 'text-gray-600', bar: 'bg-gray-200' },
} as const

const toneFor = (toast: any) => (TONES as any)[toast?.type] || TONES.info
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
