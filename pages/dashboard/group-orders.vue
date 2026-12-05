<template>
  <div class="space-y-4">

    <!-- Loading State -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20 gap-4">
      <div class="w-8 h-8 border border-gray-25 border-t-parentPrimary rounded-full animate-spin"></div>
      <p class="text-sm font-bold text-gray-400">Loading your history...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="!history.length" class="bg-white rounded-3xl border border-gray-50 shadow-sm p-12 text-center">
      <div class="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
        <Users class="w-10 h-10 text-gray-300" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 mb-2">No group orders yet</h3>
      <p class="text-sm text-gray-500 max-w-sm mx-auto mb-8">
        You haven't hosted or joined any group orders yet. Start one from a vendor's page to shop together with friends!
      </p>
      <NuxtLink to="/dashboard/search" class="inline-flex items-center justify-center px-4 py-3 bg-parentPrimary text-white text-sm font-bold rounded-xl shadow-sm border border-gray-50 hover:bg-parentPrimary/90 transition-all">
        Find a Vendor
      </NuxtLink>
    </div>

    <!-- History List: a group order is a short fact sheet, not a poster. -->
    <div v-else class="grid grid-cols-1 gap-2.5 md:grid-cols-2">
      <div
        v-for="order in history"
        :key="order._id"
        class="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white"
      >
        <div class="flex items-start gap-3 p-3.5">
          <div class="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-gray-50 bg-gray-50">
            <video v-if="order.vendor?.logo && order.vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i)" :src="order.vendor.logo" class="h-full w-full object-cover" autoplay loop muted playsinline></video>
            <img v-else-if="order.vendor?.logo" :src="order.vendor.logo" class="h-full w-full object-cover" alt="" />
            <span v-else class="flex h-full w-full items-center justify-center text-[13px] font-bold text-gray-400">{{ order.vendor?.storeName?.[0] }}</span>
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h3 class="truncate text-[13px] font-bold leading-tight text-gray-900">{{ order.name }}</h3>
                <p class="truncate text-[11px] text-gray-500">
                  {{ order.vendors?.length ? order.vendors.map((v: any) => v.storeName).filter(Boolean).join(', ') : (order.vendor?.storeName || 'Multi-vendor group order') }}
                </p>
              </div>
              <span
                class="shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                :class="{
                  'bg-emerald-50 text-emerald-600': order.status === 'open',
                  'bg-amber-50 text-amber-600': order.status === 'locked',
                  'bg-gray-100 text-gray-600': order.status === 'completed',
                  'bg-rose-50 text-rose-600': order.status === 'cancelled'
                }"
              >{{ order.status }}</span>
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-gray-500">
              <span class="inline-flex items-center gap-1">
                <Users class="h-3 w-3" />
                {{ order.participants?.length || 0 }} participant{{ (order.participants?.length || 0) === 1 ? '' : 's' }}
              </span>
              <span class="inline-flex items-center gap-1">
                <img v-if="order.host?.avatar" :src="order.host.avatar" class="h-3.5 w-3.5 rounded-full" alt="" />
                <span v-else class="grid h-3.5 w-3.5 place-items-center rounded-full bg-gray-100 text-[7px] font-bold text-gray-500">
                  {{ order.host?.firstName?.[0] || 'G' }}
                </span>
                {{ order.host?.firstName || 'Guest' }}
              </span>
              <span>{{ useDateFormat(order.createdAt, 'MMM DD').value }}</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 border-t border-gray-50 px-3.5 py-2.5">
          <button
            @click="handleReuse(order)"
            class="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-900 py-2 text-[11.5px] font-bold text-white transition-colors hover:bg-gray-800"
          >
            <RefreshCw class="h-3 w-3" /> Re-use
          </button>

          <NuxtLink
            v-if="order.status === 'open'"
            :to="`/cart?group=${order.inviteCode}`"
            class="flex flex-1 items-center justify-center rounded-lg border border-gray-200 py-2 text-[11.5px] font-bold text-gray-800 transition-colors hover:border-[#FF5C1A] hover:text-[#FF5C1A]"
          >
            Go to cart
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Users, RefreshCw, ShoppingBag } from 'lucide-vue-next'
import { useGroupOrder } from '@/composables/modules/group-order'
import { useDateFormat } from '@vueuse/core'
import { useRouter } from 'vue-router'
import { useToast } from '@/composables/useToast'

definePageMeta({
  layout: 'student'
})

const { fetchHistory, createGroupOrder } = useGroupOrder()
const router = useRouter()
const { showToast } = useToast()

const loading = ref(true)
const history = ref<any[]>([])

const loadHistory = async () => {
  loading.value = true
  try {
    history.value = await fetchHistory()
  } finally {
    loading.value = false
  }
}

const handleReuse = async (order: any) => {
  if (!order.vendor?._id) {
    showToast('Cannot reuse this order: Vendor missing', 'error')
    return
  }
  try {
    const newGroup = await createGroupOrder(order.vendor._id, order.name)
    showToast('Re-used group order! Redirecting...', 'success')
    router.push(`/vendors/${order.vendor._id}?group=${newGroup.inviteCode}`)
  } catch (error) {
    showToast('Failed to re-use order', 'error')
  }
}

onMounted(() => {
  loadHistory()
})
</script>
