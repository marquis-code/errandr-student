<template>
  <Transition name="confirm-sheet">
    <div
      v-if="isOpen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      class="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
    >
      <!-- Backdrop -->
      <div
        class="confirm-backdrop fixed inset-0 bg-gray-900/55 backdrop-blur-sm"
        @click="$emit('cancel')"
      ></div>

      <!-- Panel -->
      <div
        style="color-scheme: light;"
        class="confirm-panel relative w-full sm:max-w-[400px] bg-white text-gray-900 rounded-t-3xl sm:rounded-3xl border-t sm:border border-gray-200 shadow-2xl overflow-hidden"
      >
        <!-- Mobile grab handle -->
        <div class="pt-3 pb-1 flex justify-center sm:hidden" aria-hidden="true">
          <span class="w-10 h-1 rounded-full bg-gray-200"></span>
        </div>

        <!-- Close button -->
        <button
          type="button"
          aria-label="Close confirmation"
          @click="$emit('cancel')"
          class="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors"
        >
          <X class="w-4 h-4" aria-hidden="true" />
        </button>

        <div class="px-5 pt-5 pb-5 sm:p-6">
          <div class="flex flex-col items-center text-center">
            <div
              :class="variantClass"
              class="w-12 h-12 rounded-2xl border flex items-center justify-center mb-4"
            >
              <component :is="resolvedIcon" class="w-5 h-5" aria-hidden="true" />
            </div>

            <h3
              id="confirm-modal-title"
              class="text-lg font-extrabold text-gray-900 tracking-tight leading-snug"
            >
              {{ title }}
            </h3>
            <p class="mt-2 text-sm text-gray-600 leading-relaxed max-w-[320px]">
              {{ message }}
            </p>
          </div>
        </div>

        <div class="px-5 pb-[calc(20px+env(safe-area-inset-bottom))] sm:px-6 sm:pb-6 pt-1 grid grid-cols-2 gap-2.5 bg-white">
          <button
            type="button"
            class="min-h-[46px] px-4 py-3 bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 hover:border-gray-400 text-sm font-bold rounded-xl transition-all active:scale-[0.98]"
            @click="$emit('cancel')"
          >
            {{ cancelText || 'Cancel' }}
          </button>
          <button
            type="button"
            :class="confirmBtnClass"
            class="min-h-[46px] px-4 py-3 text-sm font-bold rounded-xl transition-all active:scale-[0.98]"
            @click="$emit('confirm')"
          >
            {{ confirmText || 'Proceed' }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, Trash2, CheckCircle, X } from 'lucide-vue-next';

const props = defineProps<{
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'success' | 'info';
  icon?: any;
}>();

defineEmits(['confirm', 'cancel']);

const resolvedIcon = computed(() => {
  if (props.icon) return props.icon;
  if (props.variant === 'danger') return Trash2;
  if (props.variant === 'success') return CheckCircle;
  return AlertTriangle;
});

const variantClass = computed(() => {
  switch (props.variant) {
    case 'danger':
      return 'bg-rose-50 text-rose-600 border-rose-200';
    case 'success':
      return 'bg-emerald-50 text-emerald-600 border-emerald-200';
    case 'warning':
    default:
      return 'bg-[#FFF4EE] text-[#FF5C1A] border-[#FFD8C4]';
  }
});

const confirmBtnClass = computed(() => {
  switch (props.variant) {
    case 'danger':
      return 'bg-rose-600 text-white hover:bg-rose-700 shadow-[0_6px_16px_-4px_rgba(225,29,72,0.4)]';
    case 'success':
      return 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_6px_16px_-4px_rgba(5,150,105,0.35)]';
    case 'warning':
    default:
      return 'bg-[#FF5C1A] text-white hover:bg-[#e54e12] shadow-[0_6px_16px_-4px_rgba(255,92,26,0.4)]';
  }
});
</script>

<style scoped>
.confirm-sheet-enter-active,
.confirm-sheet-leave-active {
  transition: opacity 0.25s ease;
}

.confirm-sheet-enter-active .confirm-panel,
.confirm-sheet-leave-active .confirm-panel {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease;
}

.confirm-sheet-enter-from,
.confirm-sheet-leave-to {
  opacity: 0;
}

.confirm-sheet-enter-from .confirm-panel,
.confirm-sheet-leave-to .confirm-panel {
  opacity: 0;
  transform: translateY(18px) scale(0.98);
}

@media (max-width: 639px) {
  .confirm-sheet-enter-from .confirm-panel,
  .confirm-sheet-leave-to .confirm-panel {
    opacity: 1;
    transform: translateY(100%);
  }
}
</style>
