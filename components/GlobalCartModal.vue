<template>
  <UiModal
    :isOpen="isOpen"
    @close="$emit('close')"
    title="Your Cart"
    :description="headerSubtitle"
    size="sm"
  >
    <div v-if="cart.isEmpty.value" class="flex flex-col items-center justify-center py-14 px-4 text-center">
      <div class="w-16 h-16 rounded-2xl bg-[#FFF4EE] text-[#FF5C1A] flex items-center justify-center mb-4 border border-[#FFD9C7]">
        <ShoppingBag class="w-7 h-7" aria-hidden="true" />
      </div>
      <h4 class="text-base font-bold text-gray-900">Your cart is empty</h4>
      <p class="text-sm text-gray-500 mt-1 max-w-[240px]">
        Add meals or items from any store on campus and they will show up right here.
      </p>
      <NuxtLink
        to="/vendors"
        @click="$emit('close')"
        class="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5C1A] text-white text-sm font-bold hover:bg-[#e54e12] transition-colors"
      >
        Browse stores
        <ArrowRight class="w-4 h-4" aria-hidden="true" />
      </NuxtLink>
    </div>

    <div v-else class="space-y-3.5">
      <article
        v-for="vendorId in cart.allVendorIds.value"
        :key="vendorId"
        class="rounded-2xl bg-white border border-gray-200/90 overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      >
        <!-- Store Header -->
        <header class="flex items-center justify-between gap-3 px-3.5 py-3 bg-[#FAFAFA] border-b border-gray-100">
          <NuxtLink
            :to="`/vendors/${vendorId}`"
            @click="$emit('close')"
            class="flex items-center gap-2.5 min-w-0 flex-1 group"
          >
            <div class="w-9 h-9 rounded-xl overflow-hidden shrink-0 border border-gray-200/80 bg-[#FFF4EE] flex items-center justify-center">
              <img
                v-if="getVendorLogo(vendorId)"
                :src="getVendorLogo(vendorId)"
                :alt="getVendorName(vendorId)"
                class="w-full h-full object-cover"
              />
              <Store v-else class="w-4 h-4 text-[#FF5C1A]" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <h4 class="text-sm font-bold text-gray-900 truncate group-hover:text-[#FF5C1A] transition-colors">
                  {{ toTitleCase(getVendorName(vendorId)) }}
                </h4>
                <ChevronRight class="w-3.5 h-3.5 text-gray-400 shrink-0 group-hover:text-[#FF5C1A]" aria-hidden="true" />
              </div>
              <p class="text-[11.5px] font-medium text-gray-500">
                {{ vendorStats(vendorId).itemCount }} {{ vendorStats(vendorId).itemCount === 1 ? 'item' : 'items' }} · ₦{{ vendorTotal(vendorId).toLocaleString() }}
              </p>
            </div>
          </NuxtLink>

          <button
            type="button"
            @click="clearVendorCart(vendorId)"
            :aria-label="`Remove all items from ${getVendorName(vendorId)}`"
            title="Remove store from cart"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
          >
            <Trash2 class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </header>

        <!-- Packs & Items -->
        <div class="divide-y divide-gray-100">
          <div
            v-for="(pack, pIdx) in cart.getPacksByVendor(vendorId).value"
            :key="pack.id"
            class="p-3.5 space-y-3"
          >
            <div
              v-if="showPackHeader(vendorId, pack)"
              class="flex items-center justify-between gap-2"
            >
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#FFF4EE] text-[#C2410C] text-[10px] font-bold uppercase tracking-wider">
                <Package class="w-3 h-3" aria-hidden="true" />
                {{ pack.name || `Pack ${pIdx + 1}` }}
              </span>
              <span v-if="pack.packType?.price" class="text-[11px] font-semibold text-gray-500">
                Pack ₦{{ Number(pack.packType.price).toLocaleString() }}
              </span>
            </div>

            <ul class="space-y-3">
              <li
                v-for="(item, idx) in pack.items"
                :key="`${item.productId || idx}-${idx}`"
                class="flex items-start gap-3"
              >
                <!-- Product Image -->
                <div class="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 flex items-center justify-center">
                  <video
                    v-if="item.image && /\.(mp4|webm|ogg|mov)$/i.test(item.image)"
                    :src="item.image"
                    class="w-full h-full object-cover"
                    autoplay
                    loop
                    muted
                    playsinline
                  />
                  <img
                    v-else-if="item.image"
                    :src="item.image"
                    alt=""
                    class="w-full h-full object-cover"
                    @error="item.image = ''"
                  />
                  <ShoppingBag v-else class="w-4 h-4 text-gray-300" aria-hidden="true" />
                </div>

                <!-- Details + Stepper -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-2">
                    <p class="text-[13.5px] font-semibold text-gray-900 leading-snug">
                      {{ toTitleCase(item.name) }}
                    </p>
                    <span class="text-[13.5px] font-bold text-gray-900 shrink-0 tabular-nums">
                      ₦{{ getItemSubtotal(item).toLocaleString() }}
                    </span>
                  </div>

                  <p
                    v-if="item.customizations && item.customizations.length > 0"
                    class="text-[11.5px] text-gray-500 mt-0.5 leading-snug"
                  >
                    {{ formatCustomizations(item.customizations) }}
                  </p>

                  <div class="flex items-center justify-between gap-2 mt-2">
                    <span class="text-[11px] font-medium text-gray-400 tabular-nums">
                      ₦{{ getUnitPrice(item).toLocaleString() }} each
                    </span>

                    <!-- Inline Stepper -->
                    <div class="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-0.5">
                      <button
                        type="button"
                        @click="updateQty(vendorId, pack.id, idx, item.quantity - 1)"
                        :aria-label="item.quantity <= 1 ? `Remove ${item.name}` : `Decrease ${item.name} quantity`"
                        class="w-6 h-6 rounded-md bg-white flex items-center justify-center text-gray-700 hover:text-[#FF5C1A] border border-gray-200/70 transition-colors active:scale-95"
                      >
                        <Trash2 v-if="item.quantity <= 1" class="w-3 h-3 text-rose-500" aria-hidden="true" />
                        <Minus v-else class="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span class="min-w-[20px] text-center text-xs font-bold text-gray-900 tabular-nums">
                        {{ item.quantity }}
                      </span>
                      <button
                        type="button"
                        @click="updateQty(vendorId, pack.id, idx, item.quantity + 1)"
                        :aria-label="`Increase ${item.name} quantity`"
                        class="w-6 h-6 rounded-md bg-white flex items-center justify-center text-gray-700 hover:text-[#FF5C1A] border border-gray-200/70 transition-colors active:scale-95"
                      >
                        <Plus class="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </article>
    </div>

    <template v-if="!cart.isEmpty.value" #footer>
      <div class="w-full space-y-3 pb-[env(safe-area-inset-bottom)]">
        <div class="flex items-center justify-between text-sm">
          <div class="flex items-center gap-2">
            <span class="text-gray-500 font-medium">
              Subtotal ({{ cart.itemCount.value }} {{ cart.itemCount.value === 1 ? 'item' : 'items' }})
            </span>
            <span v-if="totalPackagingFee > 0" class="text-[11px] font-semibold text-gray-400">
              + ₦{{ totalPackagingFee.toLocaleString() }} pack
            </span>
          </div>
          <span class="text-base font-extrabold text-gray-900 tabular-nums">
            ₦{{ cart.total.value.toLocaleString() }}
          </span>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            @click="clearAll"
            class="px-3.5 py-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/60 transition-colors shrink-0"
          >
            Clear
          </button>
          <NuxtLink
            to="/cart"
            @click="$emit('close')"
            class="flex-1 py-3 px-4 bg-[#FF5C1A] hover:bg-[#e54e12] text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-[0_6px_18px_-4px_rgba(255,92,26,0.4)] transition-all active:scale-[0.98]"
          >
            <span>Go to Checkout</span>
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </template>
  </UiModal>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useCart } from '@/composables/modules/cart'
import { useVendors } from '@/composables/modules/vendors'
import { useGroupOrder } from '@/composables/modules/group-order'
import { ShoppingBag, Store, Trash2, Plus, Minus, ArrowRight, ChevronRight, Package } from 'lucide-vue-next'
import UiModal from '@/components/ui/UiModal.vue'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close'])

const cart = useCart()
const { vendorsMetadata, fetchBulkMetadata } = useVendors()
const { groupOrder, syncWithCart } = useGroupOrder()

watch(
  () => [props.isOpen, cart.allVendorIds.value],
  ([open]) => {
    if (open && cart.allVendorIds.value.length > 0) {
      fetchBulkMetadata(cart.allVendorIds.value)
    }
  },
  { immediate: true, deep: true },
)

const toTitleCase = (str: string) => {
  if (!str) return ''
  return String(str)
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

const getVendorName = (vendorId: string) => {
  const fromMeta = vendorsMetadata.value[vendorId]?.storeName
  if (fromMeta) return fromMeta
  const fromItem = cart.getPacksByVendor(vendorId).value?.[0]?.items?.[0]?.vendorName
  return fromItem || 'Store'
}

const getVendorLogo = (vendorId: string) => {
  return vendorsMetadata.value[vendorId]?.logo || ''
}

const vendorStats = (vendorId: string) => cart.getVendorStats(vendorId)

const vendorTotal = (vendorId: string) => {
  const s = vendorStats(vendorId)
  return s.subtotal + s.packagingFee
}

const totalPackagingFee = computed(() =>
  cart.allVendorIds.value.reduce((sum, vId) => sum + vendorStats(vId).packagingFee, 0),
)

const headerSubtitle = computed(() => {
  if (cart.isEmpty.value) return 'No items selected yet'
  const stores = cart.allVendorIds.value.length
  const count = cart.itemCount.value
  return `${count} ${count === 1 ? 'item' : 'items'} · ${stores} ${stores === 1 ? 'store' : 'stores'}`
})

const showPackHeader = (vendorId: string, pack: any) => {
  const packs = cart.getPacksByVendor(vendorId).value || []
  return packs.length > 1 || Boolean(pack.packType?.price) || (pack.name && pack.name !== 'Pack 1')
}

const getUnitPrice = (item: any) => {
  const base = Number(item?.price) || 0
  const extras = Array.isArray(item?.customizations)
    ? item.customizations.reduce((s: number, c: any) => s + (Number(c?.price) || 0), 0)
    : 0
  return base + extras
}

const getItemSubtotal = (item: any) => {
  const stored = Number(item?.subtotal)
  if (Number.isFinite(stored) && stored > 0) return stored
  return getUnitPrice(item) * Math.max(1, Number(item?.quantity) || 1)
}

const formatCustomizations = (customizations: any[]) => {
  return customizations
    .map((c: any) => (c?.price > 0 ? `${c.name} (+₦${Number(c.price).toLocaleString()})` : c?.name))
    .filter(Boolean)
    .join(' · ')
}

const syncGroupIfOpen = () => {
  if (groupOrder.value && groupOrder.value.status === 'open') {
    syncWithCart()
  }
}

const updateQty = (vendorId: string, packId: string, idx: number, nextQty: number) => {
  cart.updateItemQuantity(vendorId, packId, idx, nextQty)
  syncGroupIfOpen()
  if (cart.isEmpty.value) {
    emit('close')
  }
}

const clearVendorCart = (vendorId: string) => {
  cart.clearCart(vendorId)
  syncGroupIfOpen()
  if (cart.isEmpty.value) {
    emit('close')
  }
}

const clearAll = () => {
  cart.clearCart()
  syncGroupIfOpen()
  emit('close')
}
</script>
