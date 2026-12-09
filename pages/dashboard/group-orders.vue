<template>
  <div class="space-y-4">
    <!-- Top Start Group Order Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-gradient-to-br from-[#FFF6F0] via-white to-white p-4">
      <div class="min-w-0">
        <p class="text-[10.5px] font-extrabold uppercase tracking-wider text-[#FF5C1A]">Multi-Vendor Group Pool</p>
        <h2 class="text-base sm:text-lg font-extrabold text-gray-900 mt-0.5">Order together, split delivery</h2>
        <p class="text-xs text-gray-500 mt-0.5">Start a group pool first, share the link, and add items from any campus store.</p>
      </div>
      <button
        type="button"
        @click="showStartModal = true"
        class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-xs sm:text-sm font-bold shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] transition-all shrink-0 cursor-pointer"
      >
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>Start Group Order</span>
      </button>
    </div>

    <!-- Active Open Pool Banner -->
    <div
      v-if="groupOrder && groupOrder.status === 'open'"
      class="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div class="min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
            Live Pool
          </span>
          <span class="font-extrabold text-sm text-gray-900 truncate">{{ groupOrder.name || 'Group Order' }}</span>
          <span class="text-xs font-extrabold text-[#FF5C1A]">#{{ groupOrder.inviteCode }}</span>
        </div>
        <p class="text-xs text-gray-600 mt-1">
          {{ groupOrder.participants?.length || 1 }} {{ (groupOrder.participants?.length || 1) === 1 ? 'person' : 'people' }} · Anyone with the link can add from any store
        </p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="copyActiveInvite(groupOrder.inviteCode)"
          class="px-3 py-2 rounded-xl bg-white border border-gray-200 hover:border-[#FF5C1A] text-xs font-bold text-gray-800 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Copy class="w-3.5 h-3.5 text-[#FF5C1A]" aria-hidden="true" />
          <span>Copy Link</span>
        </button>
        <NuxtLink
          :to="`/cart?group=${groupOrder.inviteCode}`"
          class="px-3.5 py-2 rounded-xl bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <span>Open Cart</span>
          <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20 gap-4">
      <div class="w-8 h-8 border border-gray-25 border-t-parentPrimary rounded-full animate-spin"></div>
      <p class="text-sm font-bold text-gray-400">Loading your history...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="!history.length" class="bg-white rounded-3xl border border-gray-100 shadow-xs p-8 sm:p-12 text-center">
      <div class="w-16 h-16 bg-[#FFF4EE] border border-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-5 text-[#FF5C1A]">
        <Users class="w-8 h-8" />
      </div>
      <h3 class="text-lg font-extrabold text-gray-900 mb-2">No group orders yet</h3>
      <p class="text-sm text-gray-500 max-w-sm mx-auto mb-6">
        Start an open group pool right now to get an invite link, or pick a vendor first!
      </p>
      <div class="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-xs mx-auto">
        <button
          type="button"
          @click="showStartModal = true"
          class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-sm font-bold rounded-xl shadow-sm transition-all cursor-pointer"
        >
          <Plus class="w-4 h-4" aria-hidden="true" />
          <span>Start Group Order</span>
        </button>
        <NuxtLink to="/vendors" class="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold rounded-xl transition-all">
          Browse Vendors
        </NuxtLink>
      </div>
    </div>

    <!-- History List -->
    <div v-else class="space-y-3">
      <div class="flex items-center justify-between px-1">
        <p class="text-[11px] font-bold uppercase tracking-[0.08em] text-gray-400">
          {{ history.length }} group order{{ history.length === 1 ? '' : 's' }}
        </p>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#FF5C1A]"
          @click="loadHistory"
        >
          <RefreshCw class="h-3 w-3" /> Refresh
        </button>
      </div>

      <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <article
          v-for="order in history"
          :key="order._id"
          class="relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all hover:border-orange-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.04)]"
        >
          <div class="flex items-start gap-3 p-4">
            <div class="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
              <video v-if="order.vendor?.logo && order.vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i)" :src="order.vendor.logo" class="h-full w-full object-cover" autoplay loop muted playsinline></video>
              <img v-else-if="order.vendor?.logo" :src="order.vendor.logo" class="h-full w-full object-cover" alt="" />
              <span v-else class="flex h-full w-full items-center justify-center text-[14px] font-black text-gray-400">{{ order.vendor?.storeName?.[0] || 'G' }}</span>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-start gap-2">
                <div class="min-w-0 flex-1">
                  <h3 class="truncate text-[15px] font-black leading-tight text-gray-900">{{ order.name }}</h3>
                  <p class="mt-0.5 truncate text-[12px] font-medium text-gray-500">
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

              <div class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-gray-500">
                <span class="inline-flex items-center gap-1">
                  <Users class="h-3.5 w-3.5" />
                  {{ order.participants?.length || 0 }} participant{{ (order.participants?.length || 0) === 1 ? '' : 's' }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <img v-if="order.host?.avatar" :src="order.host.avatar" class="h-4 w-4 rounded-full object-cover" alt="" />
                  <span v-else class="grid h-4 w-4 place-items-center rounded-full bg-gray-100 text-[7px] font-bold text-gray-500">
                    {{ order.host?.firstName?.[0] || 'G' }}
                  </span>
                  {{ order.host?.firstName || 'Guest' }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <CalendarDays class="h-3.5 w-3.5" />
                  {{ useDateFormat(order.createdAt, 'MMM DD').value }}
                </span>
              </div>
            </div>

            <button
              v-if="canDeleteOrder(order)"
              type="button"
              class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-gray-300 transition-colors hover:bg-rose-50 hover:text-rose-500"
              title="Delete group order"
              aria-label="Delete group order"
              @click="askDelete(order)"
            >
              <Trash2 class="h-4 w-4" />
            </button>
          </div>

          <div class="mt-auto flex items-center gap-2 border-t border-gray-50 px-4 py-3">
            <NuxtLink
              v-if="order.status === 'open'"
              :to="`/cart?group=${order.inviteCode}`"
              class="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FF5C1A] py-2.5 text-[12px] font-bold text-white transition-colors hover:bg-[#e85517]"
            >
              Open cart <ArrowRight class="h-3.5 w-3.5" />
            </NuxtLink>

            <button
              type="button"
              class="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white py-2.5 text-[12px] font-bold text-gray-800 transition-colors hover:border-[#FF5C1A] hover:text-[#FF5C1A]"
              @click="handleReuse(order)"
            >
              <RefreshCw class="h-3.5 w-3.5" /> Re-use
            </button>
          </div>
        </article>
      </div>
    </div>

    <!-- Delete confirmation -->
    <Teleport to="body">
      <div
        v-if="deleteTarget"
        class="fixed inset-0 z-[200] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        @click.self="deleteTarget = null"
      >
        <div class="w-full rounded-t-[24px] bg-white p-5 shadow-2xl sm:max-w-sm sm:rounded-2xl">
          <div class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-rose-500">
            <Trash2 class="h-5 w-5" />
          </div>
          <h3 class="mt-3 text-center text-lg font-black text-gray-900">Delete group order?</h3>
          <p class="mt-1 text-center text-sm text-gray-500">
            “{{ deleteTarget.name }}” and its cart will be removed for everyone. This cannot be undone.
          </p>
          <div class="mt-5 flex gap-2">
            <button
              type="button"
              class="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              :disabled="deleting"
              @click="deleteTarget = null"
            >
              Cancel
            </button>
            <button
              type="button"
              class="flex-1 rounded-xl bg-rose-500 py-3 text-sm font-bold text-white hover:bg-rose-600 disabled:opacity-50"
              :disabled="deleting"
              @click="confirmDelete"
            >
              {{ deleting ? 'Deleting…' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <CoreStartGroupOrderModal
      :isOpen="showStartModal"
      @close="showStartModal = false"
      @created="loadHistory"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Users, RefreshCw, Plus, Copy, Trash2, ArrowRight, CalendarDays } from 'lucide-vue-next'
import { useGroupOrder } from '@/composables/modules/group-order'
import { useUser } from '@/composables/modules/auth/user'
import { useDateFormat } from '@vueuse/core'
import { useRouter } from 'vue-router'
import { useToast } from '@/composables/useToast'

definePageMeta({
  layout: 'student'
})

const { groupOrder, fetchHistory, createGroupOrder, deleteGroupOrder } = useGroupOrder()
const { user } = useUser()
const router = useRouter()
const { showToast } = useToast()

const loading = ref(true)
const history = ref<any[]>([])
const deleteTarget = ref<any>(null)
const deleting = ref(false)
const showStartModal = ref(false)

const copyActiveInvite = async (code: string) => {
  if (!code || typeof window === 'undefined') return
  try {
    await navigator.clipboard.writeText(`${window.location.origin}/cart?group=${code}`)
    showToast('Invite link copied!', 'success')
  } catch {
    showToast('Could not copy invite link', 'error')
  }
}

const loadHistory = async () => {
  loading.value = true
  try {
    history.value = await fetchHistory()
  } finally {
    loading.value = false
  }
}

const handleReuse = async (order: any) => {
  try {
    const vendorId = order.vendor?._id || undefined
    const newGroup = await createGroupOrder(vendorId, order.name)
    showToast('Re-used group order! Redirecting...', 'success')
    if (vendorId) {
      router.push(`/vendors/${vendorId}?group=${newGroup.inviteCode}`)
    } else {
      router.push(`/cart?group=${newGroup.inviteCode}`)
    }
  } catch (error) {
    showToast('Failed to re-use order', 'error')
  }
}

const canDeleteOrder = (order: any) => {
  const hostId = String(order?.host?._id || order?.host || '')
  return Boolean(hostId && user.value?._id && hostId === String(user.value._id))
}

const askDelete = (order: any) => {
  deleteTarget.value = order
}

const confirmDelete = async () => {
  if (!deleteTarget.value) return
  const target = deleteTarget.value
  deleting.value = true
  try {
    await deleteGroupOrder(target.inviteCode)
    history.value = history.value.filter((order: any) => order.inviteCode !== target.inviteCode)
    deleteTarget.value = null
    showToast('Group order deleted', 'success')
  } catch (error: any) {
    showToast(error?.response?.data?.message || 'Could not delete this group order', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  loadHistory()
})
</script>
