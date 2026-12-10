<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      style="color-scheme: light;"
      class="fixed inset-0 z-[130] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 overscroll-contain"
      @click.self="close"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="start-group-title"
        class="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-slide-up max-h-[92dvh] min-h-[600px] sm:min-h-0 flex flex-col text-gray-900"
      >
        <!-- Header -->
        <div class="px-5 pt-4 pb-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
              :class="createdGroup ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-[#FFF4EE] border-orange-200/70 text-[#F26A2E]'"
            >
              <CheckCircle2 v-if="createdGroup" class="w-4 h-4" aria-hidden="true" />
              <Users v-else class="w-4 h-4" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <h2 id="start-group-title" class="font-extrabold text-base text-gray-900 truncate">
                {{ createdGroup ? 'Group Pool Ready!' : 'Start a Group Order' }}
              </h2>
              <p class="text-xs text-gray-500 truncate">
                {{ createdGroup ? 'Invite friends, then shop any campus stores' : 'No store needed first — shop anywhere together' }}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            @click="close"
            class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <!-- Step 1: Name & Create -->
        <div v-if="!createdGroup" class="p-6 space-y-5 overflow-y-auto flex-1">
          <!-- Existing active group warning -->
          <div
            v-if="groupOrder && groupOrder.status === 'open'"
            class="p-3.5 rounded-2xl bg-[#FFF6F0] border border-orange-200/80 space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-gray-900">
                Active Pool: {{ groupOrder.name || 'Group Order' }}
              </span>
              <span class="px-2 py-0.5 rounded-md bg-white border border-orange-200 text-[10px] font-extrabold text-[#F26A2E]">
                #{{ groupOrder.inviteCode }}
              </span>
            </div>
            <p class="text-[11px] text-gray-600">
              You already have an open group pool. Open it now or create a new one below.
            </p>
            <button
              type="button"
              @click="goToGroupCart(groupOrder.inviteCode)"
              class="text-xs font-bold text-[#F26A2E] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Open current pool cart</span>
              <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div>
            <label for="pool-name-input" class="block text-xs font-bold text-gray-700 mb-1.5">
              Group Name <span class="text-[#F26A2E]" aria-hidden="true">*</span>
            </label>
            <input
              id="pool-name-input"
              v-model="groupName"
              type="text"
              required
              aria-required="true"
              placeholder="e.g. Block 4 Lunch Pool"
              @keydown.enter="handleCreate"
              class="w-full bg-white text-gray-900 placeholder:text-gray-400 border border-gray-200 focus:border-[#F26A2E] focus:ring-2 focus:ring-[#F26A2E]/15 rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none transition-all"
            />
            <p class="mt-1.5 text-[10.5px] font-medium text-gray-400">
              Required. This is the name friends will see.
            </p>
            <div class="flex flex-wrap gap-1.5 mt-2">
              <button
                v-for="preset in namePresets"
                :key="preset"
                type="button"
                @click="groupName = preset"
                class="px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer"
                :class="groupName === preset ? 'bg-[#FFF4EE] border-[#F26A2E] text-[#F26A2E]' : 'bg-[#FAFAFA] border-gray-200/80 text-gray-600 hover:border-gray-300'"
              >
                {{ preset }}
              </button>
            </div>
          </div>

          <!-- Cart Sync Hint -->
          <div
            v-if="cartStore.itemCount.value > 0"
            class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70 flex items-center gap-2.5 text-xs text-emerald-800"
          >
            <ShoppingBag class="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>
              Your <strong>{{ cartStore.itemCount.value }}</strong> cart {{ cartStore.itemCount.value === 1 ? 'item' : 'items' }} will be included in this pool automatically.
            </span>
          </div>

          <div class="p-3.5 rounded-2xl bg-[#FAFAFA] border border-gray-100 space-y-2 text-xs text-gray-600">
            <p class="font-bold text-gray-900">How open group pools work</p>
            <p class="leading-relaxed">
              Share your link right away — everyone can browse and add items from <strong>any open store</strong> into one shared delivery.
            </p>
          </div>
        </div>

        <!-- Step 2: Created & Shareable Invite Link -->
        <div v-else class="p-5 space-y-4 overflow-y-auto flex-1">
          <div class="p-4 rounded-2xl bg-[#F8F9FA] border border-gray-200/70 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div>
                <p class="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">Pool Code</p>
                <p class="text-lg font-black text-gray-900 tracking-wider tabular-nums">#{{ createdGroup.inviteCode }}</p>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                Open · Multi-Vendor
              </span>
            </div>

            <div class="bg-white border border-gray-200 rounded-xl p-2 flex items-center gap-2">
              <input
                type="text"
                readonly
                :value="inviteUrl"
                aria-label="Group invite link"
                class="flex-1 text-xs font-medium text-gray-700 bg-transparent outline-none px-1.5 truncate"
              />
              <button
                type="button"
                @click="copyInviteLink"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 inline-flex items-center gap-1 cursor-pointer"
                :class="copied ? 'bg-emerald-600 text-white' : 'bg-[#FFF4EE] text-[#F26A2E] hover:bg-orange-100'"
              >
                <Check v-if="copied" class="w-3.5 h-3.5" aria-hidden="true" />
                <Copy v-else class="w-3.5 h-3.5" aria-hidden="true" />
                <span>{{ copied ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>

            <button
              type="button"
              @click="shareOnWhatsApp"
              class="w-full py-2.5 rounded-xl bg-[#25D366]/12 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-[#128C7E] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share Invite on WhatsApp</span>
            </button>
          </div>
        </div>

        <!-- Footer CTA -->
        <div class="px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100 shrink-0 space-y-2.5">
          <template v-if="!createdGroup">
            <button
              type="button"
              @click="handleCreate"
              :disabled="creating || !groupName.trim()"
              class="w-full py-3.5 rounded-xl bg-[#F26A2E] hover:bg-[#d95a26] text-white text-sm font-bold shadow-[0_6px_18px_-4px_rgba(242,106,46,0.45)] flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Loader2 v-if="creating" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <template v-else>
                <span>Create Pool &amp; Get Invite Link</span>
                <ArrowRight class="w-4 h-4" aria-hidden="true" />
              </template>
            </button>
            <div class="text-center">
              <NuxtLink
                to="/dashboard/group-orders"
                @click="close"
                class="text-xs font-bold text-gray-500 hover:text-[#F26A2E] transition-colors"
              >
                View past group orders
              </NuxtLink>
            </div>
          </template>
          <template v-else>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                @click="goToGroupCart(createdGroup.inviteCode)"
                class="py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                View Group Cart
              </button>
              <button
                type="button"
                @click="browseStores"
                class="py-3 rounded-xl bg-[#F26A2E] hover:bg-[#d95a26] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <span>Add Items Now</span>
                <ArrowRight class="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Users, CheckCircle2, X, ArrowRight, ShoppingBag, Copy, Check, Share2, Loader2 } from 'lucide-vue-next'
import { useGroupOrder } from '@/composables/modules/group-order'
import { useCart } from '@/composables/modules/cart'
import { useCustomToast } from '@/composables/core/useCustomToast'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created', group: any): void
}>()

const router = useRouter()
const { groupOrder, createGroupOrder, syncWithCart } = useGroupOrder()
const cartStore = useCart()
const { showToast } = useCustomToast()

const groupName = ref('')
const creating = ref(false)
const createdGroup = ref<any>(null)
const copied = ref(false)

const namePresets = ['Lunch Pool', 'Hostel Dinner', 'Snack Run', 'Weekend Cravings']

watch(() => props.isOpen, (open) => {
  if (open) {
    createdGroup.value = null
    groupName.value = ''
    copied.value = false
  }
})

const inviteUrl = computed(() => {
  if (!createdGroup.value?.inviteCode || typeof window === 'undefined') return ''
  return `${window.location.origin}/cart?group=${createdGroup.value.inviteCode}`
})

const close = () => {
  emit('close')
}

const handleCreate = async () => {
  const name = groupName.value.trim()
  if (creating.value || !name) return
  creating.value = true
  try {
    const group = await createGroupOrder(undefined, name)
    if (cartStore.itemCount.value > 0) {
      syncWithCart()
    }
    createdGroup.value = group
    emit('created', group)
    showToast({ title: 'Group Pool Created', message: 'Share your invite link or start adding items.', toastType: 'success' })
  } catch (err: any) {
    showToast({ title: 'Could not start group order', message: err?.response?.data?.message || 'Please try again.', toastType: 'error' })
  } finally {
    creating.value = false
  }
}

const copyInviteLink = async () => {
  if (!inviteUrl.value) return
  try {
    await navigator.clipboard.writeText(inviteUrl.value)
    copied.value = true
    showToast({ title: 'Link Copied', message: 'Invite link copied to clipboard.', toastType: 'success' })
    setTimeout(() => { copied.value = false }, 2500)
  } catch {
    showToast({ title: 'Copy failed', message: 'Please copy the link manually.', toastType: 'error' })
  }
}

const shareOnWhatsApp = () => {
  if (!inviteUrl.value) return
  const name = createdGroup.value?.name || 'our group order'
  const text = `Join ${name} on Erranders! Add your items from any store here: ${inviteUrl.value}`
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
}

const goToGroupCart = (code: string) => {
  close()
  router.push(`/cart?group=${code}`)
}

const browseStores = () => {
  close()
  router.push('/vendors')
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
