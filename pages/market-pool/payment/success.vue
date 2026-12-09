<template>
  <div style="color-scheme: light;" class="bg-[#F8F9FA] min-h-screen flex flex-col pb-12 text-gray-900">
    <!-- Clean Sticky Header with 3-Step Indicator -->
    <header class="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30 pt-[env(safe-area-inset-top)]">
      <div class="max-w-xl mx-auto px-4 py-3">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-base sm:text-lg font-extrabold text-gray-900 leading-tight">Order Confirmed</h1>
            <p class="text-[11px] font-medium text-gray-500">Step 3 of 3 · Pool order locked</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10.5px] font-bold text-emerald-700">
            Paid
          </span>
        </div>

        <div class="grid grid-cols-3 gap-1.5 mt-3">
          <div class="h-1 rounded-full bg-[#FF5C1A]"></div>
          <div class="h-1 rounded-full bg-[#FF5C1A]"></div>
          <div class="h-1 rounded-full bg-[#FF5C1A]"></div>
        </div>
      </div>
    </header>

    <!-- Success Content -->
    <div class="flex-1 flex flex-col items-center justify-center px-4 pt-8 max-w-md mx-auto w-full text-center">
      <div class="w-20 h-20 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-3xl flex items-center justify-center mb-5 shadow-xs">
        <CheckCircle2 class="w-10 h-10" aria-hidden="true" />
      </div>

      <h2 class="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">Payment Confirmed!</h2>
      <p class="text-xs sm:text-sm text-gray-500 mt-2 mb-6 leading-relaxed">
        Your Market Pool order
        <span v-if="orderId" class="font-bold text-gray-900 uppercase">#{{ String(orderId).slice(-6) }}</span>
        is locked in. You can follow live procurement, packing, and delivery updates anytime.
      </p>

      <div class="w-full space-y-2.5">
        <button
          type="button"
          @click="$router.push('/market-pool/orders')"
          class="w-full py-3.5 bg-[#FF5C1A] hover:bg-[#e54e12] text-white rounded-xl font-bold text-sm transition-all shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ClipboardList class="w-4 h-4" aria-hidden="true" />
          <span>Track My Pool Order</span>
        </button>

        <button
          type="button"
          @click="$router.push('/market-pool')"
          class="w-full py-3.5 bg-white hover:bg-gray-50 text-gray-800 rounded-xl font-bold text-sm transition-colors border border-gray-200 cursor-pointer"
        >
          Back to Market Pool
        </button>
      </div>

      <!-- Support Card -->
      <div class="mt-8 p-4 bg-white rounded-2xl border border-gray-100 w-full text-left flex items-center justify-between gap-3">
        <div>
          <h3 class="text-xs font-extrabold text-gray-900">Need help with this order?</h3>
          <p class="text-[11px] text-gray-500 mt-0.5">Questions on Saturday slot or items</p>
        </div>
        <button
          type="button"
          @click="showSupportModal = true"
          class="px-3.5 py-2 rounded-xl bg-[#FFF4EE] hover:bg-orange-100 text-[#FF5C1A] text-xs font-bold transition-colors shrink-0 cursor-pointer"
        >
          Support
        </button>
      </div>
    </div>

    <!-- Support Bottom Sheet -->
    <Teleport to="body">
      <div
        v-if="showSupportModal"
        style="color-scheme: light;"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4"
        @click.self="showSupportModal = false"
      >
        <div class="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-slide-up">
          <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 class="font-extrabold text-base text-gray-900">Contact Support</h3>
              <p class="text-xs text-gray-500 mt-0.5">We typically reply within minutes.</p>
            </div>
            <button
              type="button"
              aria-label="Close modal"
              @click="showSupportModal = false"
              class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div class="p-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-2.5">
            <a
              href="https://wa.me/2340000000000"
              target="_blank"
              class="flex items-center gap-3 p-3.5 bg-emerald-50 hover:bg-emerald-100/70 rounded-2xl border border-emerald-200/70 transition-colors"
            >
              <div class="w-9 h-9 bg-[#25D366] text-white rounded-full flex items-center justify-center shrink-0">
                <MessageCircle class="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h4 class="font-bold text-sm text-gray-900">WhatsApp</h4>
                <p class="text-xs text-gray-500">Fastest response time</p>
              </div>
            </a>

            <button
              type="button"
              @click="copyEmail"
              class="w-full flex items-center gap-3 p-3.5 bg-[#FAFAFA] hover:bg-gray-100 rounded-2xl border border-gray-200/70 transition-colors text-left cursor-pointer"
            >
              <div class="w-9 h-9 bg-gray-200 text-gray-700 rounded-full flex items-center justify-center shrink-0">
                <Mail class="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h4 class="font-bold text-sm text-gray-900">Email Support</h4>
                <p class="text-xs text-gray-500">support@erranders.com (tap to copy)</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircle2, ClipboardList, MessageCircle, Mail, X } from 'lucide-vue-next'
import { useCustomToast } from '@/composables/core/useCustomToast'

const route = useRoute()
const { showToast } = useCustomToast()

const orderId = computed(() => route.query.orderId || '')
const showSupportModal = ref(false)

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText('support@erranders.com')
    showToast({ title: 'Email Copied', message: 'Support email copied to clipboard.', toastType: 'success' })
    showSupportModal.value = false
  } catch (err) {
    showToast({ title: 'Error', message: 'Failed to copy email', toastType: 'error' })
  }
}
</script>

<style scoped>
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.animate-slide-up {
  animation: slideUp 0.25s ease-out forwards;
}
</style>
