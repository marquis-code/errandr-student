<template>
  <div style="color-scheme: light;" class="bg-[#F8F9FA] min-h-screen pb-28 text-gray-900">
    <!-- Clean Sticky Header -->
    <header class="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div class="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back to Market Pool"
            @click="$router.push('/market-pool')"
            class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft class="w-5 h-5" aria-hidden="true" />
          </button>
          <div class="min-w-0">
            <h1 class="text-base sm:text-lg font-extrabold text-gray-900 leading-tight truncate">My Pool Orders</h1>
            <p class="text-[11px] font-medium text-gray-500">
              <template v-if="!loading && orders.length">{{ orders.length }} {{ orders.length === 1 ? 'order' : 'orders' }} tracked end-to-end</template>
              <template v-else>Track wholesale bulk deliveries</template>
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="$router.push('/market-pool')"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF4EE] border border-orange-200/70 text-[#FF5C1A] hover:bg-orange-100/70 text-xs font-bold transition-colors shrink-0 cursor-pointer"
        >
          <ShoppingBag class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Shop Pool</span>
        </button>
      </div>
    </header>

    <div class="max-w-3xl mx-auto w-full px-3.5 sm:px-4 pt-4">
      <!-- Quick Status Filter Tabs -->
      <div v-if="!loading && orders.length > 0" class="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-3 mb-1">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          type="button"
          @click="activeFilter = tab.key"
          class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer"
          :class="
            activeFilter === tab.key
              ? 'bg-[#FF5C1A] text-white border-[#FF5C1A]'
              : 'bg-white text-gray-600 border-gray-200/80 hover:border-gray-300'
          "
        >
          {{ tab.label }} ({{ tab.count }})
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="space-y-4 py-2">
        <div v-for="n in 2" :key="n" class="bg-white rounded-2xl border border-gray-100 p-4 space-y-4 animate-pulse">
          <div class="flex justify-between">
            <div class="h-4 w-24 bg-gray-200 rounded"></div>
            <div class="h-5 w-16 bg-gray-200 rounded"></div>
          </div>
          <div class="h-12 bg-gray-100 rounded-xl"></div>
          <div class="h-16 bg-gray-100 rounded-xl"></div>
        </div>
      </div>

      <!-- Orders List -->
      <div v-else-if="filteredOrders.length > 0" class="space-y-4">
        <article
          v-for="order in filteredOrders"
          :key="order._id"
          class="bg-white rounded-2xl border border-gray-200/70 shadow-[0_2px_10px_rgba(17,24,39,0.03)] overflow-hidden"
        >
          <!-- Order Header & Status Pill -->
          <div class="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 bg-[#FAFAFA]/70">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-white border border-gray-200/80 flex items-center justify-center text-[#FF5C1A] shrink-0">
                <Package class="w-4 h-4" aria-hidden="true" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-extrabold text-gray-900 text-sm tracking-tight uppercase tabular-nums">
                    #{{ String(order._id || '').slice(-6) }}
                  </span>
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border"
                    :class="getStatusBadge(order.status).classes"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="getStatusBadge(order.status).dot"></span>
                    {{ getStatusBadge(order.status).label }}
                  </span>
                </div>
                <p class="text-[11px] font-medium text-gray-400 mt-0.5">
                  {{ formatOrderDate(order.createdAt) }}
                </p>
              </div>
            </div>

            <div class="text-right shrink-0">
              <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total</p>
              <p class="text-base font-black text-[#FF5C1A] tabular-nums">
                ₦{{ ((order.totalItemCost || 0) + (order.deliveryFee || 0)).toLocaleString() }}
              </p>
            </div>
          </div>

          <!-- Action Required Banner for Unpaid Orders -->
          <div
            v-if="order.status === 'pending_payment'"
            class="mx-4 mt-3.5 p-3 rounded-xl bg-[#FFF6F0] border border-orange-200/80 flex items-center justify-between gap-3"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <AlertCircle class="w-4 h-4 text-[#FF5C1A] shrink-0" aria-hidden="true" />
              <div class="min-w-0">
                <p class="text-xs font-bold text-gray-900">Payment needed to lock your items</p>
                <p class="text-[11px] text-gray-600">Complete checkout before the pool closes.</p>
              </div>
            </div>
            <button
              type="button"
              @click="$router.push(`/market-pool/payment/${order._id}`)"
              class="px-3.5 py-2 rounded-xl bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-xs font-bold shrink-0 shadow-xs transition-colors cursor-pointer"
            >
              Pay Now
            </button>
          </div>

          <!-- End-to-End 5-Step Fulfillment Tracker -->
          <div class="px-4 py-4">
            <div class="flex items-center justify-between gap-2 mb-3">
              <p class="text-[11px] font-bold uppercase tracking-wider text-gray-400">Fulfillment Progress</p>
              <p class="text-[11px] font-bold text-gray-700">{{ getStepSummary(order.status) }}</p>
            </div>

            <div class="relative grid grid-cols-5 items-start">
              <!-- Track line centered on the 32px (h-8) step nodes -> top-[15px] -->
              <div
                class="absolute top-[15px] left-[10%] right-[10%] h-[3px] bg-gray-200/80 rounded-full overflow-hidden"
                aria-hidden="true"
              >
                <div
                  class="h-full bg-[#FF5C1A] rounded-full transition-all duration-500"
                  :style="{ width: `${getMilestoneProgress(order.status)}%` }"
                ></div>
              </div>

              <div
                v-for="(milestone, idx) in milestones"
                :key="milestone.value"
                class="relative z-10 flex flex-col items-center gap-1.5 px-0.5"
              >
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border-2"
                  :class="getStepNodeClasses(order.status, idx)"
                >
                  <Check v-if="isStepCompleted(order.status, idx)" class="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  <component v-else :is="milestone.icon" class="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                <span
                  class="text-[10px] font-bold text-center leading-tight"
                  :class="isStepReachedOrActive(order.status, idx) ? 'text-gray-900' : 'text-gray-400'"
                >
                  {{ milestone.label }}
                </span>
              </div>
            </div>
          </div>

          <!-- Ordered Items -->
          <div class="px-4 py-3 border-t border-gray-100 space-y-2.5">
            <div
              v-for="item in order.items"
              :key="item.itemId"
              class="flex items-center gap-3"
            >
              <div class="w-11 h-11 rounded-xl bg-[#F5F6F8] border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                <img
                  v-if="getItemImage(item)"
                  :src="getItemImage(item)"
                  :alt="item.itemDetails?.name || 'Pool item'"
                  class="w-full h-full object-cover"
                />
                <ShoppingBag v-else class="w-5 h-5 text-gray-300" aria-hidden="true" />
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="text-sm font-bold text-gray-900 leading-tight truncate">
                  {{ item.itemDetails?.name || 'Pool Item' }}
                </h4>
                <p class="text-xs font-medium text-gray-500 mt-0.5">
                  {{ item.quantity }} × {{ item.itemDetails?.studentQuantity || 'Unit' }}
                  <span v-if="item.preferences" class="text-[#FF5C1A]"> · {{ item.preferences }}</span>
                </p>
              </div>
              <p class="text-sm font-extrabold text-gray-900 tabular-nums shrink-0">
                ₦{{ ((item.priceAtPurchase || 0) * (item.quantity || 1)).toLocaleString() }}
              </p>
            </div>
          </div>

          <!-- Delivery & Action Footer -->
          <div class="px-4 py-3 bg-[#FAFAFA] border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
              <span class="inline-flex items-center gap-1.5">
                <Clock class="w-3.5 h-3.5 text-[#FF5C1A]" aria-hidden="true" />
                <span class="font-semibold text-gray-900">{{ order.deliverySlot || 'Saturday Slot' }}</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <User class="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                <span>{{ order.proxyName ? `${order.proxyName} (${order.proxyPhone})` : 'Receiving personally' }}</span>
              </span>
            </div>

            <button
              v-if="['pending_payment', 'payment_verifying', 'paid', 'procuring', 'repackaging'].includes(order.status)"
              type="button"
              @click="openEditModal(order)"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-gray-200/80 hover:border-[#FF5C1A] text-xs font-bold text-gray-800 hover:text-[#FF5C1A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal class="w-3 h-3" aria-hidden="true" />
              <span>Edit Preferences</span>
            </button>
          </div>
        </article>
      </div>

      <!-- Empty Filter State (when orders exist but none match filter) -->
      <div v-else-if="!loading && orders.length > 0" class="bg-white rounded-2xl border border-gray-100 p-8 text-center">
        <p class="text-sm font-bold text-gray-900">No {{ activeFilter }} pool orders</p>
        <p class="text-xs text-gray-500 mt-1">Switch filters above to view your other orders.</p>
        <button
          type="button"
          @click="activeFilter = 'all'"
          class="mt-4 px-4 py-2 rounded-xl bg-[#FFF4EE] text-[#FF5C1A] text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
        >
          Show All Orders
        </button>
      </div>

      <!-- Empty State (no pool orders at all) -->
      <div v-else class="bg-white rounded-3xl border border-gray-100 shadow-xs p-8 sm:p-12 text-center mt-4">
        <div class="w-16 h-16 bg-[#FFF4EE] border border-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#FF5C1A]">
          <ShoppingBag class="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 class="font-extrabold text-gray-900 text-lg sm:text-xl tracking-tight">No Pool Orders Yet</h2>
        <p class="text-xs sm:text-sm text-gray-500 mt-1.5 mb-6 max-w-sm mx-auto leading-relaxed">
          Join this week's bulk Market Pool to buy foodstuffs at wholesale prices and save up to 40%.
        </p>
        <button
          type="button"
          @click="$router.push('/market-pool')"
          class="inline-flex items-center justify-center gap-2 bg-[#FF5C1A] hover:bg-[#e54e12] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] transition-all cursor-pointer"
        >
          <span>Explore Market Pool</span>
          <ArrowRight class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Edit Preferences Bottom Sheet Modal -->
    <Teleport to="body">
      <div
        v-if="showEditModal"
        style="color-scheme: light;"
        class="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 overscroll-contain"
        @click.self="showEditModal = false"
      >
        <div class="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-slide-up max-h-[90dvh] flex flex-col">
          <div class="px-5 pt-4 pb-3.5 border-b border-gray-100 flex items-center justify-between shrink-0">
            <div>
              <h3 class="font-extrabold text-base text-gray-900">Edit Delivery Preference</h3>
              <p class="text-xs text-gray-500 mt-0.5">Order #{{ String(activeOrder?._id || '').slice(-6).toUpperCase() }}</p>
            </div>
            <button
              type="button"
              aria-label="Close modal"
              @click="showEditModal = false"
              class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto overscroll-contain flex-1">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Delivery Time Slot</label>
              <div class="space-y-2">
                <label
                  v-for="(slot, idx) in availableSlots"
                  :key="idx"
                  class="flex items-center justify-between gap-3 p-3.5 border rounded-xl cursor-pointer transition-colors"
                  :class="editForm.deliverySlot === slot ? 'border-[#FF5C1A] bg-[#FFF6F0]' : 'border-gray-200/80 bg-white hover:bg-gray-50'"
                >
                  <span class="text-sm font-bold text-gray-900">{{ slot }}</span>
                  <input type="radio" v-model="editForm.deliverySlot" :value="slot" class="sr-only" />
                  <span
                    class="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                    :class="editForm.deliverySlot === slot ? 'border-[#FF5C1A]' : 'border-gray-300'"
                  >
                    <span v-if="editForm.deliverySlot === slot" class="w-2 h-2 rounded-full bg-[#FF5C1A]"></span>
                  </span>
                </label>
              </div>
            </div>

            <div class="pt-1">
              <button
                type="button"
                @click="editForm.useProxy = !editForm.useProxy"
                class="w-full flex items-center justify-between p-3.5 rounded-xl border border-gray-200/80 bg-[#FAFAFA] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <div class="text-left">
                  <p class="text-sm font-bold text-gray-900">Someone else will receive this</p>
                  <p class="text-[11px] text-gray-500">Assign a friend or roommate as proxy</p>
                </div>
                <span
                  class="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors"
                  :class="editForm.useProxy ? 'bg-[#FF5C1A] border-[#FF5C1A] text-white' : 'bg-white border-gray-300'"
                >
                  <Check v-if="editForm.useProxy" class="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>

              <div v-if="editForm.useProxy" class="mt-3 space-y-3 p-3.5 bg-[#FAFAFA] rounded-xl border border-gray-100">
                <div>
                  <label class="block text-xs font-bold text-gray-700 mb-1">Receiver Name</label>
                  <input
                    v-model="editForm.proxyName"
                    type="text"
                    placeholder="e.g. Chinedu (Roommate)"
                    class="w-full bg-white border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 text-gray-900 rounded-xl px-3.5 py-2.5 outline-none text-sm font-medium"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 mb-1">Receiver Phone</label>
                  <input
                    v-model="editForm.proxyPhone"
                    type="tel"
                    placeholder="080..."
                    class="w-full bg-white border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 text-gray-900 rounded-xl px-3.5 py-2.5 outline-none text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100 flex gap-2.5 shrink-0">
            <button
              type="button"
              @click="showEditModal = false"
              class="flex-1 py-3 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="submitEditPreference"
              :disabled="saving"
              class="flex-1 py-3 text-sm font-bold bg-[#FF5C1A] hover:bg-[#e54e12] text-white rounded-xl transition-colors disabled:opacity-60 cursor-pointer"
            >
              {{ saving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import {
  ChevronLeft,
  ShoppingBag,
  Package,
  Clock,
  User,
  Check,
  CreditCard,
  ShoppingBasket,
  Box,
  Truck,
  PackageCheck,
  AlertCircle,
  SlidersHorizontal,
  ArrowRight,
  X
} from 'lucide-vue-next'
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config'
import { useCustomToast } from '@/composables/core/useCustomToast'

const { showToast } = useCustomToast()
const orders = ref([])
const loading = ref(true)
const marketConfig = ref(null)
const activeFilter = ref('all')

const availableSlots = computed(() => {
  return marketConfig.value?.slots || ['Morning (8am - 12pm)', 'Afternoon (1pm - 5pm)']
})

const showEditModal = ref(false)
const saving = ref(false)
const activeOrder = ref(null)
const editForm = ref({
  deliverySlot: '',
  useProxy: false,
  proxyName: '',
  proxyPhone: ''
})

const openEditModal = (order) => {
  activeOrder.value = order
  editForm.value = {
    deliverySlot: order.deliverySlot,
    useProxy: !!order.proxyName,
    proxyName: order.proxyName || '',
    proxyPhone: order.proxyPhone || ''
  }
  showEditModal.value = true
}

const submitEditPreference = async () => {
  if (!activeOrder.value) return
  try {
    saving.value = true
    const payload = {
      deliverySlot: editForm.value.deliverySlot,
      proxyName: editForm.value.useProxy ? editForm.value.proxyName : '',
      proxyPhone: editForm.value.useProxy ? editForm.value.proxyPhone : ''
    }
    await api.put(`/market-pool/orders/${activeOrder.value._id}/delivery-details`, payload)
    showToast({ title: 'Success', message: 'Delivery preference updated', toastType: 'success' })
    showEditModal.value = false
    await fetchOrders()
  } catch (err) {
    showToast({ title: 'Error', message: err.response?.data?.message || 'Update failed', toastType: 'error' })
  } finally {
    saving.value = false
  }
}

const milestones = [
  { value: 'paid', label: 'Paid', icon: CreditCard },
  { value: 'procuring', label: 'Buying', icon: ShoppingBasket },
  { value: 'repackaging', label: 'Packing', icon: Box },
  { value: 'out_for_delivery', label: 'On Way', icon: Truck },
  { value: 'delivered', label: 'Delivered', icon: PackageCheck }
]

const normalizedStepIndex = (status) => {
  if (status === 'partially_refunded') return 0
  return milestones.findIndex((m) => m.value === status)
}

const isStepCompleted = (status, idx) => {
  const cur = normalizedStepIndex(status)
  if (cur === -1) return false
  if (status === 'delivered') return true
  return idx < cur
}

const isStepCurrent = (status, idx) => {
  const cur = normalizedStepIndex(status)
  return cur === idx && status !== 'delivered'
}

const isStepReachedOrActive = (status, idx) => {
  const cur = normalizedStepIndex(status)
  return cur >= idx && cur !== -1
}

const getStepNodeClasses = (status, idx) => {
  if (isStepCompleted(status, idx) || (status === 'delivered' && idx === milestones.length - 1)) {
    return 'bg-[#FF5C1A] border-[#FF5C1A] text-white'
  }
  if (isStepCurrent(status, idx)) {
    return 'bg-white border-[#FF5C1A] text-[#FF5C1A] ring-4 ring-[#FF5C1A]/15'
  }
  if ((status === 'pending_payment' || status === 'payment_verifying') && idx === 0) {
    return 'bg-amber-50 border-amber-400 text-amber-600'
  }
  return 'bg-gray-100 border-white text-gray-400'
}

const getMilestoneProgress = (currentStatus) => {
  const cur = normalizedStepIndex(currentStatus)
  if (cur <= 0) return 0
  return (cur / (milestones.length - 1)) * 100
}

const getStepSummary = (status) => {
  switch (status) {
    case 'pending_payment': return 'Awaiting payment'
    case 'payment_verifying': return 'Verifying payment'
    case 'paid': return 'Paid · Queued for market run'
    case 'partially_refunded': return 'Partially refunded'
    case 'procuring': return 'Buying bulk items now'
    case 'repackaging': return 'Sorting & packing your portion'
    case 'out_for_delivery': return 'Rider is heading to you'
    case 'delivered': return 'Completed & delivered'
    default: return 'In progress'
  }
}

const getStatusBadge = (status) => {
  switch (status) {
    case 'pending_payment':
      return { label: 'Unpaid', classes: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' }
    case 'payment_verifying':
      return { label: 'Verifying', classes: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' }
    case 'paid':
      return { label: 'Paid', classes: 'bg-orange-50 text-[#FF5C1A] border-orange-200', dot: 'bg-[#FF5C1A]' }
    case 'partially_refunded':
      return { label: 'Partial Refund', classes: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' }
    case 'procuring':
      return { label: 'Procuring', classes: 'bg-orange-50 text-[#FF5C1A] border-orange-200', dot: 'bg-[#FF5C1A]' }
    case 'repackaging':
      return { label: 'Packing', classes: 'bg-orange-50 text-[#FF5C1A] border-orange-200', dot: 'bg-[#FF5C1A]' }
    case 'out_for_delivery':
      return { label: 'On Way', classes: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' }
    case 'delivered':
      return { label: 'Delivered', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' }
    default:
      return { label: String(status || 'Order').replace(/_/g, ' '), classes: 'bg-gray-100 text-gray-700 border-gray-200', dot: 'bg-gray-400' }
  }
}

const getItemImage = (item) => {
  const d = item?.itemDetails
  if (!d) return ''
  if (d.imageUrl) return d.imageUrl
  const first = Array.isArray(d.images) && d.images[0]
  return typeof first === 'string' ? first : (first?.url || '')
}

const formatOrderDate = (iso) => {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const statusTabs = computed(() => {
  const active = orders.value.filter((o) => !['delivered'].includes(o.status)).length
  const completed = orders.value.filter((o) => o.status === 'delivered').length
  return [
    { key: 'all', label: 'All', count: orders.value.length },
    { key: 'active', label: 'Active', count: active },
    { key: 'delivered', label: 'Delivered', count: completed }
  ]
})

const filteredOrders = computed(() => {
  if (activeFilter.value === 'active') return orders.value.filter((o) => o.status !== 'delivered')
  if (activeFilter.value === 'delivered') return orders.value.filter((o) => o.status === 'delivered')
  return orders.value
})

const fetchOrders = async () => {
  try {
    loading.value = true
    const res = await api.get('/market-pool/orders')
    orders.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.error('Failed to fetch orders', error)
  } finally {
    loading.value = false
  }
}

const fetchConfig = async () => {
  try {
    const res = await api.get('/settings/market-pool/config')
    marketConfig.value = res.data
  } catch (error) {
    console.error('Failed to load config', error)
  }
}

onMounted(() => {
  fetchConfig()
  fetchOrders()
})
</script>

<style scoped>
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.animate-slide-up {
  animation: slideUp 0.25s ease-out forwards;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
