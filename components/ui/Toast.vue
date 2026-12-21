<template>
  <ClientOnly>
    <Teleport to="body">
      <div class="toast-shelf" aria-live="polite">
        <TransitionGroup name="toast">
          <div
            v-for="toast in toasts"
            :key="toast.id"
            class="toast-card"
            :class="[`is-${toastTone(toast)}`, { 'has-action': !!toast.action }]"
            :style="{ '--toast-duration': `${toast.duration || 5000}ms` }"
            :role="toast.type === 'error' ? 'alert' : 'status'"
            @click="handleToastClick(toast)"
          >
            <span class="toast-halo" aria-hidden="true" />

            <div class="toast-main">
              <span class="toast-icon">
                <img v-if="toast.type === 'notification'" :src="errandersLogo" alt="" class="toast-logo" />
                <CheckCircle2 v-else-if="toast.type === 'success'" :size="18" />
                <AlertCircle v-else-if="toast.type === 'error'" :size="18" />
                <AlertTriangle v-else-if="toast.type === 'warning'" :size="18" />
                <Info v-else :size="18" />
              </span>

              <div class="toast-copy">
                <p class="toast-title">{{ titleFor(toast) }}</p>
                <p v-if="messageFor(toast)" class="toast-message">{{ messageFor(toast) }}</p>
              </div>

              <button
                type="button"
                class="toast-close"
                aria-label="Dismiss notification"
                @click.stop="removeToast(toast.id)"
              >
                <X :size="14" />
              </button>
            </div>

            <div class="toast-progress" aria-hidden="true"><i /></div>
          </div>
        </TransitionGroup>
      </div>
    </Teleport>
  </ClientOnly>
</template>

<script setup lang="ts">
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import errandersLogo from '@/assets/img/erranders.png'

const { toasts, removeToast } = useToast()

const VALID_TONES = new Set(['success', 'error', 'warning', 'info', 'notification'])
const GENERIC_TITLES = new Set(['success', 'error', 'warning', 'info', 'notice', 'saved', 'done', 'ok', 'oops', 'oops!'])

const toastTone = (toast: any) => (VALID_TONES.has(toast?.type) ? toast.type : 'info')
const isGenericTitle = (title: unknown) => {
  const value = String(title || '').trim().toLowerCase()
  return !value || GENERIC_TITLES.has(value)
}
const titleFor = (toast: any) => (isGenericTitle(toast?.title) ? toast?.message || '' : toast.title)
const messageFor = (toast: any) => (isGenericTitle(toast?.title) ? '' : toast?.message || '')
const handleToastClick = (toast: any) => {
  if (toast.action) toast.action()
  removeToast(toast.id)
}
</script>

<style scoped>
.toast-shelf {
  position: fixed;
  top: calc(env(safe-area-inset-top, 0px) + 0.75rem);
  left: 50%;
  z-index: 9999999;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  width: min(calc(100vw - 1.5rem), 27rem);
  transform: translateX(-50%);
  pointer-events: none;
}

.toast-card {
  --toast-accent: #93c5fd;
  --toast-accent-rgb: 147, 197, 253;
  position: relative;
  pointer-events: auto;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1.15rem;
  background:
    radial-gradient(120% 160% at 100% 0%, rgba(255, 255, 255, 0.07), transparent 42%),
    linear-gradient(135deg, rgba(35, 27, 21, 0.98), rgba(17, 13, 10, 0.98));
  box-shadow:
    0 26px 70px -24px rgba(10, 7, 5, 0.62),
    0 8px 22px -10px rgba(10, 7, 5, 0.35);
  color: #fff;
  cursor: pointer;
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
  transition: border-color 0.18s ease;
}

.toast-card:hover {
  border-color: rgba(255, 255, 255, 0.17);
}

.toast-card.is-success {
  --toast-accent: #6ee7b7;
  --toast-accent-rgb: 110, 231, 183;
}

.toast-card.is-error {
  --toast-accent: #ff8a9b;
  --toast-accent-rgb: 255, 138, 155;
}

.toast-card.is-warning {
  --toast-accent: #fcd34d;
  --toast-accent-rgb: 252, 211, 77;
}

.toast-card.is-info {
  --toast-accent: #93c5fd;
  --toast-accent-rgb: 147, 197, 253;
}

.toast-card.is-notification {
  --toast-accent: #ffad7d;
  --toast-accent-rgb: 255, 173, 125;
}

.toast-halo {
  position: absolute;
  top: -4.75rem;
  right: -3.25rem;
  width: 11rem;
  height: 11rem;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(var(--toast-accent-rgb), 0.28), transparent 68%);
  pointer-events: none;
}

.toast-main {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  padding: 0.95rem 0.95rem 0.85rem 1rem;
}

.toast-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border: 1px solid rgba(var(--toast-accent-rgb), 0.22);
  border-radius: 0.85rem;
  background: rgba(var(--toast-accent-rgb), 0.13);
  color: var(--toast-accent);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.toast-icon :deep(svg),
.toast-icon > svg {
  width: 1.15rem;
  height: 1.15rem;
  stroke-width: 2.2;
}

.toast-logo {
  width: 1.35rem;
  height: 1.35rem;
  object-fit: contain;
}

.toast-copy {
  flex: 1;
  min-width: 0;
  padding-top: 0.05rem;
}

.toast-title {
  margin: 0;
  color: #fffaf5;
  font-size: 0.84rem;
  font-weight: 750;
  line-height: 1.35;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.toast-message {
  margin: 0.2rem 0 0;
  color: rgba(255, 247, 239, 0.66);
  font-size: 0.78rem;
  font-weight: 500;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.toast-close {
  flex: none;
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  margin: -0.15rem -0.25rem 0 0;
  border: 0;
  border-radius: 0.6rem;
  background: transparent;
  color: rgba(255, 255, 255, 0.36);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.toast-close:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.toast-progress {
  height: 2px;
  margin: 0 1rem 0.6rem;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}

.toast-progress i {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, rgba(var(--toast-accent-rgb), 0.45), var(--toast-accent));
  transform-origin: left center;
  animation: toast-timer var(--toast-duration, 5000ms) linear forwards;
}

@keyframes toast-timer {
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
}

.toast-enter-active {
  transition: opacity 0.26s ease, transform 0.26s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-0.65rem) scale(0.97);
}

.toast-move {
  transition: transform 0.22s ease;
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active,
  .toast-move {
    transition: none;
  }

  .toast-progress i {
    animation: none;
  }
}
</style>
