<template>
  <div style="color-scheme: light;" class="min-h-screen bg-[#F8F9FA] pb-20 text-gray-900">
    <!-- Clean Sticky Header with 3-Step Indicator -->
    <header class="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div class="max-w-xl mx-auto px-4 py-3">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to pool orders"
              @click="$router.push('/market-pool/orders')"
              class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft class="w-5 h-5" aria-hidden="true" />
            </button>
            <div>
              <h1 class="text-base sm:text-lg font-extrabold text-gray-900 leading-tight">Complete Payment</h1>
              <p class="text-[11px] font-medium text-gray-500">Step 2 of 3 · Order #{{ String(orderId || '').slice(-6).toUpperCase() }}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[10.5px] font-bold text-amber-700">
            Unpaid
          </span>
        </div>

        <div class="grid grid-cols-3 gap-1.5 mt-3">
          <div class="h-1 rounded-full bg-[#FF5C1A]"></div>
          <div class="h-1 rounded-full bg-[#FF5C1A]"></div>
          <div class="h-1 rounded-full bg-gray-200"></div>
        </div>
      </div>
    </header>

    <div class="max-w-xl mx-auto px-3.5 sm:px-4 pt-5 space-y-4" v-if="!loading">
      <!-- Total Amount Card -->
      <section class="bg-white rounded-2xl border border-gray-100 shadow-2xs p-6 text-center">
        <p class="text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Amount Due</p>
        <h2 class="text-3xl sm:text-4xl font-black text-[#FF5C1A] tracking-tight tabular-nums mt-1">
          ₦{{ totalAmount.toLocaleString() }}
        </h2>
        <div v-if="orderData" class="mt-3 pt-3 border-t border-gray-100 flex items-center justify-center gap-4 text-xs text-gray-500">
          <span>Items: <strong class="text-gray-800">₦{{ (orderData.totalItemCost || 0).toLocaleString() }}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Delivery: <strong class="text-gray-800">₦{{ (orderData.deliveryFee || 0).toLocaleString() }}</strong></span>
        </div>
      </section>

      <!-- Payment Methods -->
      <section class="bg-white rounded-2xl border border-gray-100 shadow-2xs overflow-hidden">
        <div class="px-4 py-3.5 border-b border-gray-100 flex items-center gap-2">
          <CreditCard class="w-4 h-4 text-[#FF5C1A]" aria-hidden="true" />
          <h3 class="font-extrabold text-sm text-gray-900">Choose Payment Method</h3>
        </div>

        <div class="p-4 space-y-3">
          <button
            type="button"
            @click="payWithWallet"
            :disabled="isInitializingPayment || isPayingWithWallet"
            class="w-full flex items-center justify-between gap-3 p-4 rounded-2xl border border-gray-200/80 hover:border-[#FF5C1A] hover:bg-[#FFF8F4] transition-all group cursor-pointer disabled:opacity-60"
          >
            <div class="flex items-center gap-3 text-left">
              <div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Wallet class="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p class="font-bold text-sm text-gray-900">Pay with Erranders Wallet</p>
                <p class="text-xs text-gray-500 mt-0.5">Instant confirmation from your balance</p>
              </div>
            </div>
            <Loader2 v-if="isPayingWithWallet" class="w-4 h-4 text-[#FF5C1A] animate-spin shrink-0" aria-hidden="true" />
            <ChevronRight v-else class="w-4 h-4 text-gray-400 group-hover:text-[#FF5C1A] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            @click="payViaPaystack"
            :disabled="isInitializingPayment || isPayingWithWallet"
            class="w-full flex items-center justify-between gap-3 p-4 rounded-2xl border border-gray-200/80 hover:border-[#FF5C1A] hover:bg-[#FFF8F4] transition-all group cursor-pointer disabled:opacity-60"
          >
            <div class="flex items-center gap-3 text-left">
              <div class="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <CreditCard class="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p class="font-bold text-sm text-gray-900">Card, Bank Transfer or USSD</p>
                <p class="text-xs text-gray-500 mt-0.5">Secured checkout via Paystack</p>
              </div>
            </div>
            <Loader2 v-if="isInitializingPayment" class="w-4 h-4 text-[#FF5C1A] animate-spin shrink-0" aria-hidden="true" />
            <ChevronRight v-else class="w-4 h-4 text-gray-400 group-hover:text-[#FF5C1A] shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>

    <div v-else class="max-w-xl mx-auto px-4 pt-6 space-y-4">
      <div class="h-32 bg-white rounded-2xl border border-gray-100 animate-pulse"></div>
      <div class="h-48 bg-white rounded-2xl border border-gray-100 animate-pulse"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeft, ChevronRight, CreditCard, Wallet, Loader2 } from 'lucide-vue-next'
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config'
import { payments_api } from '@/api_factory/modules/payments'
import { useCustomToast } from '@/composables/core/useCustomToast'
import { useUser } from '@/composables/modules/auth/user'

const route = useRoute()
const router = useRouter()
const { showToast } = useCustomToast()
const { user } = useUser()

const orderId = route.params.id
const loading = ref(true)
const isInitializingPayment = ref(false)
const isPayingWithWallet = ref(false)

const totalAmount = ref(0)
const orderData = ref(null)

onMounted(async () => {
  await fetchPaymentDetails()
})

const fetchPaymentDetails = async () => {
  try {
    const ordersRes = await api.get('/market-pool/orders')
    const order = (Array.isArray(ordersRes.data) ? ordersRes.data : []).find((o) => o._id === orderId)
    if (order) {
      orderData.value = order
      totalAmount.value = (order.totalItemCost || 0) + (order.deliveryFee || 0)
    } else {
      showToast({ title: 'Error', message: 'Order not found', toastType: 'error' })
      router.push('/market-pool')
    }
  } catch (error) {
    showToast({ title: 'Error', message: 'Failed to load details', toastType: 'error' })
  } finally {
    loading.value = false
  }
}

const payViaPaystack = async () => {
  if (!orderData.value) return
  try {
    isInitializingPayment.value = true
    const res = await payments_api.initialize({
      amount: totalAmount.value,
      email: user.value?.email || 'student@erranders.com',
      callback_url: `${window.location.origin}/market-pool/payment/success?orderId=${orderId}`,
      metadata: {
        type: 'market_pool',
        orderId: orderData.value._id
      }
    })

    const authUrl = res?.data?.authorization_url || res?.data?.data?.authorization_url
    if (authUrl) {
      window.location.href = authUrl
    } else {
      showToast({ title: 'Error', message: 'Payment gateway unavailable', toastType: 'error' })
    }
  } catch (e) {
    showToast({ title: 'Error', message: 'Could not initialize payment', toastType: 'error' })
  } finally {
    isInitializingPayment.value = false
  }
}

const payWithWallet = async () => {
  try {
    isPayingWithWallet.value = true
    await api.post(`/market-pool/orders/${orderId}/wallet-pay`)
    showToast({ title: 'Success', message: 'Payment successful via Wallet', toastType: 'success' })
    router.push(`/market-pool/payment/success?orderId=${orderId}`)
  } catch (error) {
    showToast({
      title: 'Payment Failed',
      message: error?.response?.data?.message || 'Insufficient wallet balance',
      toastType: 'error'
    })
  } finally {
    isPayingWithWallet.value = false
  }
}
</script>
