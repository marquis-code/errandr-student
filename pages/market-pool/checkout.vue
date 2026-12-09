<template>
  <div style="color-scheme: light;" class="min-h-screen bg-[#F8F9FA] pb-28 text-gray-900">
    <!-- Header with Step Indicator -->
    <header class="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div class="max-w-2xl mx-auto px-4 py-3">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to Market Pool"
              @click="$router.push('/market-pool')"
              class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft class="w-5 h-5" aria-hidden="true" />
            </button>
            <div>
              <h1 class="text-base sm:text-lg font-extrabold text-gray-900 leading-tight">Pool Checkout</h1>
              <p class="text-[11px] font-medium text-gray-500">Step 1 of 3 · Review &amp; delivery slot</p>
            </div>
          </div>

          <span class="px-2.5 py-1 rounded-full bg-[#FFF4EE] border border-orange-200/70 text-[11px] font-bold text-[#FF5C1A] tabular-nums">
            {{ marketStore.cartItemCount }} {{ marketStore.cartItemCount === 1 ? 'item' : 'items' }}
          </span>
        </div>

        <!-- 3-Step End-to-End Progress Bar -->
        <div class="grid grid-cols-3 gap-1.5 mt-3">
          <div class="h-1 rounded-full bg-[#FF5C1A]"></div>
          <div class="h-1 rounded-full bg-gray-200"></div>
          <div class="h-1 rounded-full bg-gray-200"></div>
        </div>
      </div>
    </header>

    <div class="max-w-2xl mx-auto px-3.5 sm:px-4 pt-4" v-if="marketStore.cart.length > 0">
      <div class="space-y-4">
        <!-- Items Card -->
        <section class="bg-white rounded-2xl border border-gray-100 shadow-2xs overflow-hidden">
          <div class="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h2 class="font-extrabold text-sm text-gray-900">Your Pool Cart</h2>
            <button
              type="button"
              @click="$router.push('/market-pool')"
              class="text-xs font-bold text-[#FF5C1A] hover:underline cursor-pointer"
            >
              + Add more
            </button>
          </div>

          <div class="divide-y divide-gray-100">
            <div v-for="item in marketStore.cart" :key="item.cartId" class="p-4 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <div class="w-12 h-12 bg-[#F5F6F8] border border-gray-100 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                  <img v-if="getThumb(item)" :src="getThumb(item)" :alt="item.name" class="w-full h-full object-cover" />
                  <ShoppingBag v-else class="w-5 h-5 text-gray-300" aria-hidden="true" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="font-bold text-sm text-gray-900 truncate">{{ item.name }}</p>
                  <p class="text-xs text-gray-500 mt-0.5">{{ item.studentQuantity }} × {{ item.quantity }}</p>
                  <p
                    v-if="item.preferences"
                    class="inline-block text-[10.5px] font-semibold text-[#C2410C] bg-[#FFF4EE] px-2 py-0.5 rounded-md mt-1 max-w-full truncate"
                    :title="item.preferences"
                  >
                    {{ item.preferences }}
                  </p>
                </div>
              </div>

              <div class="text-right shrink-0">
                <p class="font-extrabold text-sm text-gray-900 tabular-nums">
                  ₦{{ (item.appPrice * item.quantity).toLocaleString() }}
                </p>
                <div class="inline-flex items-center gap-1.5 mt-1.5 bg-[#F8F9FA] border border-gray-200/70 rounded-lg p-0.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    @click="marketStore.updateQuantity(item.cartId, item.quantity - 1)"
                    class="w-7 h-7 rounded-md bg-white flex items-center justify-center text-gray-700 hover:text-[#FF5C1A] font-bold text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span class="text-xs font-extrabold w-5 text-center tabular-nums">{{ item.quantity }}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    @click="marketStore.updateQuantity(item.cartId, item.quantity + 1)"
                    class="w-7 h-7 rounded-md bg-white flex items-center justify-center text-gray-700 hover:text-[#FF5C1A] font-bold text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Delivery Preferences Card -->
        <section class="bg-white rounded-2xl border border-gray-100 shadow-2xs p-4 space-y-4">
          <div class="flex items-center gap-2">
            <Clock class="w-4 h-4 text-[#FF5C1A]" aria-hidden="true" />
            <h3 class="font-extrabold text-sm text-gray-900">Saturday Delivery Slot &amp; Receiver</h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label
              v-for="(slot, idx) in availableSlots"
              :key="idx"
              class="flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-colors"
              :class="deliveryDetails.deliverySlot === slot ? 'border-[#FF5C1A] bg-[#FFF6F0]' : 'border-gray-200/80 bg-white hover:bg-gray-50'"
            >
              <span class="text-sm font-bold text-gray-900">{{ slot }}</span>
              <input type="radio" v-model="deliveryDetails.deliverySlot" :value="slot" class="sr-only" />
              <span
                class="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                :class="deliveryDetails.deliverySlot === slot ? 'border-[#FF5C1A]' : 'border-gray-300'"
              >
                <span v-if="deliveryDetails.deliverySlot === slot" class="w-2 h-2 rounded-full bg-[#FF5C1A]"></span>
              </span>
            </label>
          </div>

          <div>
            <button
              type="button"
              @click="useProxy = !useProxy"
              class="w-full flex items-center justify-between p-3.5 rounded-xl border border-gray-200/80 bg-[#FAFAFA] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div class="text-left">
                <p class="text-sm font-bold text-gray-900">Someone else will receive this (Proxy)</p>
                <p class="text-[11px] text-gray-500">Optional — assign a roommate or friend at drop-off</p>
              </div>
              <span
                class="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors"
                :class="useProxy ? 'bg-[#FF5C1A] border-[#FF5C1A] text-white' : 'bg-white border-gray-300'"
              >
                <Check v-if="useProxy" class="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            <div v-if="useProxy" class="mt-3 space-y-3 p-3.5 bg-[#FAFAFA] rounded-xl border border-gray-100">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Receiver Name</label>
                <input
                  v-model="deliveryDetails.proxyName"
                  type="text"
                  placeholder="e.g. Chinedu (Roommate)"
                  class="w-full bg-white border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 text-gray-900 rounded-xl px-3.5 py-2.5 outline-none text-sm font-medium"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Receiver Phone Number</label>
                <input
                  v-model="deliveryDetails.proxyPhone"
                  type="tel"
                  placeholder="080..."
                  class="w-full bg-white border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 text-gray-900 rounded-xl px-3.5 py-2.5 outline-none text-sm font-medium"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- Payment Breakdown Card -->
        <section class="bg-white rounded-2xl border border-gray-100 shadow-2xs p-4 space-y-2.5">
          <div class="flex justify-between text-xs sm:text-sm">
            <span class="text-gray-500 font-medium">Items Subtotal</span>
            <span class="font-bold text-gray-900 tabular-nums">₦{{ marketStore.cartTotal.toLocaleString() }}</span>
          </div>
          <div class="flex justify-between text-xs sm:text-sm">
            <span class="text-gray-500 font-medium">Pool Delivery &amp; Packaging Fee</span>
            <span class="font-bold text-gray-900 tabular-nums">₦{{ deliveryFee.toLocaleString() }}</span>
          </div>
          <div class="pt-2.5 border-t border-gray-100 flex justify-between items-center">
            <span class="font-extrabold text-sm text-gray-900">Total to Pay</span>
            <span class="font-black text-lg text-[#FF5C1A] tabular-nums">
              ₦{{ (marketStore.cartTotal + deliveryFee).toLocaleString() }}
            </span>
          </div>
        </section>

        <!-- Primary Action -->
        <button
          type="button"
          @click="processCheckout"
          :disabled="loading"
          class="w-full bg-[#FF5C1A] hover:bg-[#e54e12] text-white font-bold text-sm rounded-xl py-4 flex items-center justify-center gap-2 shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] disabled:opacity-60 transition-all cursor-pointer"
        >
          <Loader2 v-if="loading" class="w-4 h-4 animate-spin" aria-hidden="true" />
          <template v-else>
            <span>Continue to Payment</span>
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </template>
        </button>
        <p class="text-center text-[11px] text-gray-400 px-4">
          Deliveries run on Saturday within your selected slot after wholesale procurement completes.
        </p>
      </div>
    </div>

    <!-- Empty Cart -->
    <div v-else class="max-w-md mx-auto px-4 pt-12 text-center">
      <div class="bg-white rounded-3xl border border-gray-100 p-8 shadow-xs">
        <div class="w-16 h-16 bg-[#FFF4EE] border border-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#FF5C1A]">
          <ShoppingCart class="w-7 h-7" aria-hidden="true" />
        </div>
        <h2 class="font-extrabold text-gray-900 text-lg">Your Pool Cart Is Empty</h2>
        <p class="text-xs sm:text-sm text-gray-500 mt-1.5 mb-6">
          Add bulk food items from this week's Market Pool before checking out.
        </p>
        <button
          type="button"
          @click="$router.push('/market-pool')"
          class="w-full py-3 rounded-xl bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-sm font-bold transition-colors cursor-pointer"
        >
          Browse Market Pool
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronLeft, ShoppingBag, ShoppingCart, Clock, Check, Loader2, ArrowRight } from 'lucide-vue-next'
import { useMarketPoolStore } from '~/stores/marketPool'
import { useCustomToast } from '@/composables/core/useCustomToast'
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config'

const router = useRouter()
const marketStore = useMarketPoolStore()
const { showToast } = useCustomToast()
const loading = ref(false)
const useProxy = ref(false)
const marketConfig = ref(null)

const deliveryDetails = ref({
  deliverySlot: '',
  proxyName: '',
  proxyPhone: ''
})

const availableSlots = computed(() => {
  return marketConfig.value?.slots || ['Morning (8am - 12pm)', 'Afternoon (1pm - 5pm)']
})

const deliveryFee = computed(() => {
  if (!marketConfig.value) return 500
  if (marketConfig.value.feeType === 'percentage') {
    return Math.round((marketStore.cartTotal * marketConfig.value.feeValue) / 100)
  }
  return marketConfig.value.feeValue
})

const getThumb = (item) => {
  if (!item) return ''
  if (item.imageUrl) return item.imageUrl
  const first = Array.isArray(item.images) && item.images[0]
  return typeof first === 'string' ? first : (first?.url || '')
}

onMounted(async () => {
  try {
    const res = await api.get('/settings/market-pool/config')
    marketConfig.value = res.data
    if (availableSlots.value.length > 0) {
      deliveryDetails.value.deliverySlot = availableSlots.value[0]
    }
  } catch (error) {
    console.error('Failed to load market config', error)
    if (availableSlots.value.length > 0 && !deliveryDetails.value.deliverySlot) {
      deliveryDetails.value.deliverySlot = availableSlots.value[0]
    }
  }
})

const processCheckout = async () => {
  if (useProxy.value && (!deliveryDetails.value.proxyName?.trim() || !deliveryDetails.value.proxyPhone?.trim())) {
    showToast({ title: 'Missing Receiver Info', message: 'Please enter the proxy name and phone number.', toastType: 'error' })
    return
  }

  try {
    loading.value = true
    const payload = {
      deliverySlot: deliveryDetails.value.deliverySlot || availableSlots.value[0],
      ...(useProxy.value && {
        proxyName: deliveryDetails.value.proxyName.trim(),
        proxyPhone: deliveryDetails.value.proxyPhone.trim()
      })
    }
    const order = await marketStore.checkout(payload)
    showToast({ title: 'Order Created', message: 'Choose your payment method to confirm.', toastType: 'success' })
    if (order && order._id) {
      router.push(`/market-pool/payment/${order._id}`)
    } else {
      router.push('/market-pool/orders')
    }
  } catch (error) {
    showToast({ title: 'Checkout Failed', message: error.response?.data?.message || 'Could not create pool order. Please try again.', toastType: 'error' })
  } finally {
    loading.value = false
  }
}
</script>
