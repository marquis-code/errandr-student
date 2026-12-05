<template>
  <div class="min-h-screen bg-[#FBFDF9] pb-32">
    <div class="border-b border-[#E4EFDC] bg-white px-4 py-4">
      <div class="mx-auto flex max-w-2xl items-center gap-3">
        <button class="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F9EE]" @click="router.back()">
          <ArrowLeft class="h-4 w-4 text-[#12300F]" />
        </button>
        <div>
          <p class="text-[10px] font-bold uppercase tracking-wider text-[#7C9075]">Pharmacy checkout</p>
          <h1 class="text-lg font-black tracking-tight text-[#12300F]">Review before you pay</h1>
        </div>
      </div>
    </div>

    <div class="mx-auto max-w-2xl space-y-4 px-4 pt-4">
      <!-- Items -->
      <section class="rounded-2xl border border-[#E4EFDC] bg-white p-4">
        <h2 class="mb-3 text-[10px] font-bold uppercase tracking-wider text-[#7C9075]">Your medicines</h2>
        <div
          v-for="line in pharmacyLines"
          :key="line.productId"
          class="flex items-start justify-between gap-3 border-b border-[#F3F9EE] py-3 last:border-0"
        >
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold leading-snug text-[#12300F]">{{ line.item.name }}</p>
            <div class="mt-1 flex flex-wrap items-center gap-1.5">
              <span v-if="line.item.requiresPrescription" class="rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-700">Rx</span>
              <span v-if="line.item.minimumAge" class="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-700">{{ line.item.minimumAge }}+</span>
              <span class="text-[10.5px] text-[#7C9075]">
                ₦{{ Number(line.item.price).toLocaleString() }}{{ line.item.unit && line.item.unit !== 'pack' ? ' / ' + line.item.unit : ' each' }}
              </span>
            </div>

            <!-- Change the quantity here, or drop the line, without leaving this screen. -->
            <div class="mt-2 flex items-center gap-2">
              <div class="flex items-center rounded-lg border border-[#DDEBD4]">
                <button
                  type="button"
                  class="grid h-8 w-8 place-items-center text-base font-bold text-[#12300F] disabled:opacity-30"
                  aria-label="One fewer"
                  @click="setQuantity(line, line.item.quantity - 1)"
                >−</button>
                <span class="w-7 text-center text-sm font-black text-[#12300F]">{{ line.item.quantity }}</span>
                <button
                  type="button"
                  class="grid h-8 w-8 place-items-center text-base font-bold text-[#12300F] disabled:opacity-30"
                  aria-label="One more"
                  :disabled="line.item.quantity >= maxPerOrder(line.item)"
                  @click="setQuantity(line, line.item.quantity + 1)"
                >+</button>
              </div>
              <button
                type="button"
                class="rounded-lg px-2 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                @click="removeLine(line)"
              >Remove</button>
            </div>
          </div>

          <span class="shrink-0 pt-0.5 text-sm font-black text-[#12300F]">
            ₦{{ (Number(line.item.price) * Number(line.item.quantity)).toLocaleString() }}
          </span>
        </div>
        <div v-if="items.length" class="mt-3 flex items-center justify-between border-t border-[#E4EFDC] pt-3">
          <span class="text-xs font-bold text-[#4A6B44]">Items total</span>
          <span class="text-base font-black text-[#12300F]">₦{{ itemsTotal.toLocaleString() }}</span>
        </div>
      </section>

      <!-- Nothing from a pharmacy in the cart: say so rather than showing a pay button for a food order. -->
      <section
        v-if="!loadingItems && !items.length"
        class="rounded-2xl border border-dashed border-[#C9E2B8] bg-white p-8 text-center"
      >
        <p class="text-sm font-black text-[#12300F]">No medicines in your cart</p>
        <p class="mx-auto mt-1 max-w-xs text-[11px] text-[#4A6B44]">
          This screen only checks out medicines. Anything else in your cart stays in the main cart.
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            class="rounded-xl bg-[#12300F] px-4 py-2.5 text-xs font-bold text-white"
            @click="router.push('/vendors?category=pharmacy')"
          >
            Browse pharmacies
          </button>
          <button
            class="rounded-xl border border-[#C9E2B8] px-4 py-2.5 text-xs font-bold text-[#12300F]"
            @click="emptyCart"
          >
            Empty my cart
          </button>
        </div>
      </section>

      <!-- Prescription -->
      <section v-if="needsPrescription" class="rounded-2xl border border-[#C9E2B8] bg-white p-4">
        <div class="flex items-center gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EAF6E2] text-[#2C6B1F]">
            <FileText class="h-5 w-5" />
          </span>
          <div class="min-w-0">
            <p class="text-sm font-black leading-tight text-[#12300F]">Prescription required</p>
            <p class="mt-0.5 text-[11px] leading-snug text-[#4A6B44]">
              A pharmacist checks it before the rider collects.
            </p>
          </div>
        </div>

        <!-- Nothing attached: one clear target, not a button floating in a paragraph. -->
        <label
          v-if="!prescription"
          class="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B7D9A4] bg-[#F6FAF3] px-4 py-6 text-center transition hover:border-[#7FBF62] hover:bg-[#F0F8E9]"
        >
          <span class="grid h-10 w-10 place-items-center rounded-full bg-white text-[#2C6B1F] shadow-sm">
            <ImagePlus class="h-5 w-5" />
          </span>
          <span class="text-xs font-bold text-[#12300F]">{{ uploading ? 'Uploading…' : 'Upload your prescription' }}</span>
          <span class="text-[10.5px] text-[#6E8A66]">A clear photo of the page, or a PDF. Up to 10MB.</span>
          <input type="file" accept="image/*,application/pdf" class="hidden" @change="onPick" :disabled="uploading" />
        </label>

        <!-- Attached: the document, then one aligned row of actions. -->
        <div v-else class="mt-3 overflow-hidden rounded-xl border border-[#DDEBD4]">
          <img
            v-if="!isPdf(prescription)"
            :src="prescription"
            alt="Your uploaded prescription"
            class="max-h-56 w-full cursor-zoom-in bg-[#F6FAF3] object-contain"
            @click="previewOpen = true"
          />
          <div v-else class="flex items-center gap-2 bg-[#F6FAF3] px-3 py-5 text-[11px] font-semibold text-[#3A6B2E]">
            <FileText class="h-4 w-4 shrink-0" />
            <span>A PDF prescription is attached</span>
          </div>

          <div class="flex items-center justify-between gap-2 border-t border-[#DDEBD4] bg-white px-3 py-2">
            <span class="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 class="h-3.5 w-3.5 shrink-0" />
              Attached
            </span>
            <div class="flex items-center gap-1">
              <a
                :href="prescription"
                target="_blank"
                rel="noopener"
                class="rounded-md px-2 py-1 text-[11px] font-bold text-[#12300F] hover:bg-[#F6FAF3]"
              >Open</a>
              <label class="cursor-pointer rounded-md px-2 py-1 text-[11px] font-bold text-[#12300F] hover:bg-[#F6FAF3]">
                Replace
                <input type="file" accept="image/*,application/pdf" class="hidden" @change="onPick" :disabled="uploading" />
              </label>
              <button
                type="button"
                class="rounded-md px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                @click="removePrescription"
              >Remove</button>
            </div>
          </div>
        </div>

        <p v-if="uploading" class="mt-2 text-[11px] font-semibold text-[#6E8A66]">Uploading your prescription…</p>
        <p v-if="error" class="mt-2 flex items-start gap-1.5 text-[11px] font-bold text-rose-600">
          <AlertCircle class="mt-0.5 h-3.5 w-3.5 shrink-0" /> {{ error }}
        </p>
      </section>

      <!-- Full-size prescription, for checking a photo that might be blurred -->
      <Teleport to="body">
        <div v-if="previewOpen" class="fixed inset-0 z-[220] flex items-center justify-center bg-gray-900/80 p-4" @click="previewOpen = false">
          <img :src="prescription" alt="Prescription" class="max-h-[90vh] max-w-full rounded-xl object-contain" />
        </div>
      </Teleport>

      <!-- Review step -->
      <section v-if="items.length" class="rounded-2xl bg-[#EAF6E2] p-4">
        <div class="flex items-start gap-3">
          <ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-[#2C6B1F]" />
          <div>
            <p class="text-sm font-bold text-[#12300F]">A pharmacist reviews every order</p>
            <p class="mt-1 text-[11px] text-[#3A6B2E]">
              Your payment is held until a pharmacist confirms the medicines. If something needs changing,
              you are contacted instead of being dispatched a wrong item.
            </p>
          </div>
        </div>
      </section>
    </div>

    <div class="fixed bottom-0 left-0 right-0 border-t border-[#E4EFDC] bg-white px-4 py-3">
      <div class="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-wider text-[#7C9075]">To pay</p>
          <p class="text-base font-black text-[#12300F]">₦{{ itemsTotal.toLocaleString() }}</p>
        </div>
        <button
          class="flex-1 max-w-[220px] rounded-xl bg-[#12300F] py-3 text-sm font-bold text-white disabled:opacity-50"
          :disabled="blocked || !items.length"
          @click="continueToPayment"
        >
          {{ !items.length ? 'No medicines to pay for' : blocked ? 'Upload prescription first' : 'Continue to payment' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, CheckCircle2, FileText, ImagePlus, ShieldCheck, AlertCircle } from 'lucide-vue-next';
import { useCart } from '@/composables/modules/cart';
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config';
import { useCustomToast } from '@/composables/core/useCustomToast';

const router = useRouter();
const cart = useCart();
const { showToast } = useCustomToast();

const pharmacyVendorIds = ref<string[]>([]);
const loadingItems = ref(true);

/** One line per cart item, with the ids needed to change it in place. */
const pharmacyLines = computed(() =>
  pharmacyVendorIds.value.flatMap((vendorId) => {
    const stats: any = cart.getVendorStats(vendorId);
    return (stats.packs || []).flatMap((pack: any) =>
      (pack.items || []).map((item: any, idx: number) => ({
        item,
        vendorId,
        packId: pack.id,
        idx,
        productId: `${vendorId}-${pack.id}-${idx}-${item.productId}`,
      })),
    );
  }),
);

const items = computed(() => pharmacyLines.value.map((l) => l.item));

const maxPerOrder = (item: any) => Math.max(1, Number(item?.maxQuantityPerOrder || item?.maxPortionsPerOrder || 10));

const setQuantity = (line: any, quantity: number) => {
  if (quantity < 1) {
    cart.removeItemFromPack(line.vendorId, line.packId, line.idx);
    return;
  }
  cart.updateItemQuantity(line.vendorId, line.packId, line.idx, Math.min(quantity, maxPerOrder(line.item)));
};

const removeLine = (line: any) => {
  cart.removeItemFromPack(line.vendorId, line.packId, line.idx);
};

const prescription = ref('');
const previewOpen = ref(false);

const isPdf = (url: string) => String(url || '').toLowerCase().split('?')[0].endsWith('.pdf');

const removePrescription = () => {
  prescription.value = '';
  localStorage.removeItem('errandr_prescription_image');
};
const uploading = ref(false);
const error = ref('');

const itemsTotal = computed(() => items.value.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0));
const needsPrescription = computed(() => items.value.some((i) => i.requiresPrescription));
const blocked = computed(() => needsPrescription.value && !prescription.value);

const onPick = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  uploading.value = true;
  error.value = '';
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post('/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    prescription.value = res?.data?.url || res?.data?.secure_url || '';
    if (!prescription.value) throw new Error('no url');
    // Hand it to the shared checkout, which owns payment.
    localStorage.setItem('errandr_prescription_image', prescription.value);
    showToast({ title: 'Attached', message: 'A pharmacist will review it.', toastType: 'success' } as any);
  } catch {
    error.value = 'Upload failed. Try again, or send it to the pharmacist in chat.';
  } finally {
    uploading.value = false;
  }
};

const emptyCart = () => {
  cart.allVendorIds.value.forEach((id: string) => cart.clearCart(id));
  pharmacyVendorIds.value = [];
  showToast({ title: 'Cart cleared', message: 'Your cart is empty now.', toastType: 'success' } as any);
};

const continueToPayment = () => {
  if (blocked.value || !items.value.length) return;
  router.push('/cart');
};

const { vendorsMetadata, fetchBulkMetadata } = useVendors();

onMounted(async () => {
  prescription.value = localStorage.getItem('errandr_prescription_image') || '';
  const ids = [...cart.allVendorIds.value];
  try {
    if (ids.length) await fetchBulkMetadata(ids);
  } catch {
    // Metadata is a nicety here; the filter below still works when a vendor was already loaded.
  }
  pharmacyVendorIds.value = ids.filter((id) => {
    const meta: any = (vendorsMetadata.value as any)[id];
    const type = String(meta?.vendorType || '').toLowerCase();
    const category = String(meta?.category || '').toLowerCase();
    return type === 'pharmacy' || category === 'pharmacy';
  });
  loadingItems.value = false;
});
</script>
