<template>
  <div class="ce-page">
    <aside class="ce-rail">
      <div class="ce-rail-glow" aria-hidden="true" />
      <div class="ce-rail-pattern" aria-hidden="true" />

      <div class="ce-rail-top">
        <NuxtLink to="/" class="ce-brand"><img src="@/assets/img/logo-light-white.png" alt="Erranders" /><span class="ce-brand-tag">CUSTOM ERRAND</span></NuxtLink>
        <button type="button" class="ce-close-mobile" aria-label="Go back" @click="$router.back()"><X class="h-4 w-4" /></button>
      </div>

      <div class="ce-rail-copy">
        <p class="ce-stamp"><Stamp class="h-3.5 w-3.5" aria-hidden="true" /> You set the price</p>
        <h1>Write the job.<br /><span>Name your fee.</span><br />Broadcast it.</h1>
        <p class="ce-rail-lead">A market run, a print job, a package picked up. Fill the slip and it goes out to every rider on your campus at once. First to accept, runs.</p>

        <div class="ce-network" aria-hidden="true">
          <svg viewBox="0 0 420 170" fill="none">
            <path d="M48 124C94 58 154 152 210 88C265 24 318 118 374 54" stroke="#F26A2E" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 7" />
            <path d="M62 38C132 88 190 18 246 72C302 126 348 42 390 92" stroke="#F26A2E" stroke-opacity=".2" stroke-width="1" stroke-dasharray="2 8" />
            <g fill="#F26A2E"><circle cx="48" cy="124" r="3"/><circle cx="94" cy="74" r="2"/><circle cx="134" cy="106" r="4"/><circle cx="210" cy="88" r="3"/><circle cx="270" cy="58" r="2"/><circle cx="320" cy="112" r="3"/><circle cx="374" cy="54" r="4"/><circle cx="62" cy="38" r="2"/><circle cx="246" cy="72" r="2"/><circle cx="390" cy="92" r="2"/></g>
            <circle cx="134" cy="106" r="10" stroke="#F26A2E" stroke-opacity=".35"/><circle cx="374" cy="54" r="13" stroke="#F26A2E" stroke-opacity=".3"/>
          </svg>
        </div>

        <div class="ce-slips">
          <div class="ce-slip is-white">
            <p>Faculty of Medicine <span>→</span> Block hostel</p>
            <strong>Print 40pg thesis draft — ₦800</strong>
          </div>
          <div class="ce-slip is-pink">
            <p>Yaba Market <span>→</span> OPH hostel</p>
            <strong>3 yards black velvet — ₦2,000</strong>
          </div>
        </div>
      </div>

      <div class="ce-escrow">
        <ShieldCheck class="h-4 w-4" aria-hidden="true" />
        <div><strong>Escrow held, not spent</strong><p>Your runner fee sits in escrow until you tap confirm. No confirm, no payout.</p></div>
      </div>
    </aside>

    <main class="ce-main">
      <button type="button" class="ce-close" aria-label="Go back" @click="$router.back()"><X class="h-4 w-4" /></button>

      <div class="ce-sheet-wrap">
        <div class="ce-sheet">
          <header class="ce-waybill">
            <div>
              <p class="ce-eyebrow">ERRANDERS DISPATCH</p>
              <h2>Errand Waybill</h2>
            </div>
            <div class="ce-waybill-side">
              <span>SLIP NO.</span>
              <b>{{ waybillNumber || '——————' }}</b>
              <i class="ce-barcode" aria-hidden="true" />
            </div>
          </header>

          <nav class="ce-progress" aria-label="Errand progress">
            <button v-for="n in 3" :key="n" type="button" class="ce-progress-step" :class="{ 'is-active': step === n, 'is-done': step > n }" :disabled="n > step" @click="n < step && (step = n)">
              <span class="ce-progress-num">{{ step > n ? '✓' : n }}</span>
              <span class="ce-progress-label">{{ n === 1 ? 'Details' : n === 2 ? 'Pricing' : 'Review' }}</span>
            </button>
          </nav>

          <section v-if="step === 1" class="ce-step">
            <p class="ce-intro">Fill in exactly what you need done, <em>and where.</em></p>
            <p class="ce-mobile-trust"><ShieldCheck class="h-4 w-4" aria-hidden="true" /> Runner fee is held in escrow until you confirm.</p>

            <div class="ce-mode">
              <button type="button" :class="{ 'is-on': errandType === 'custom' }" @click="errandType = 'custom'"><Zap class="h-4 w-4" aria-hidden="true" /> Any work?</button>
              <button type="button" :class="{ 'is-on': errandType === 'market' }" @click="errandType = 'market'"><Store class="h-4 w-4" aria-hidden="true" /> Market Run</button>
            </div>

            <template v-if="errandType === 'custom'">
              <div class="ce-quick-head"><span>Quick add</span><button v-if="errandTemplates.length > 5" type="button" @click="showAllTemplates = !showAllTemplates">{{ showAllTemplates ? 'Less' : `+ ${errandTemplates.length - 5} more ideas` }}</button></div>
              <div class="ce-quick">
                <button v-for="tmpl in (showAllTemplates ? errandTemplates.slice(0, 8) : errandTemplates.slice(0, 5))" :key="tmpl" type="button" @click="applyTemplate(tmpl)"><component :is="templateIcon(tmpl)" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>{{ tmpl }}</span></button>
              </div>

              <label class="ce-label">What do you need</label>
              <div class="ce-tasks">
                <div v-for="(item, idx) in checklistItems" :key="idx" class="ce-task">
                  <span class="ce-task-num">{{ idx + 1 }}</span>
                  <input v-model="checklistItems[idx]" class="checklist-input" type="text" :placeholder="idx === checklistItems.length - 1 ? 'e.g. Print my 40pg thesis draft' : ''" @keydown="handleItemKeydown($event, idx)" />
                  <button v-if="checklistItems.length > 1" type="button" class="ce-task-remove" aria-label="Remove task" @click="removeItem(idx)"><X class="h-3 w-3" /></button>
                </div>
                <button type="button" class="ce-add" @click="addItem(checklistItems.length - 1)">＋ Add another task</button>
              </div>

              <div class="ce-attach">
                <span>Attach evidence (optional)</span>
                <div>
                  <button type="button" class="ce-icon-btn" :class="{ 'is-recording': isRecording }" title="Record voice note" @click="toggleRecording"><Mic class="h-4 w-4" /></button>
                  <label class="ce-icon-btn inline-flex" title="Attach photo"><input type="file" accept="image/*" multiple class="hidden" @change="handleImageUpload" /><ImageIcon class="h-4 w-4" /></label>
                </div>
              </div>
              <div v-if="attachedVoiceNoteBase64" class="ce-audio"><audio :src="attachedVoiceNoteBase64" controls /><button type="button" @click="removeVoiceNote"><X class="h-3 w-3" /></button></div>
              <div v-if="attachedImagesBase64.length" class="ce-attached-images"><div v-for="(img, idx) in attachedImagesBase64" :key="idx"><img :src="img" alt="" /><button type="button" @click="removeImage(idx)"><X class="h-2.5 w-2.5" /></button></div></div>

            </template>
            <template v-else>
              <label class="ce-label">Which market?</label>
              <div class="ce-input-wrap"><MapPin class="h-4 w-4" /><input v-model="marketForm.marketName" type="text" placeholder="e.g. Yaba Market, Tejuosho" /></div>
              <label class="ce-label">Shopping list</label>
              <div class="ce-tasks">
                <div v-for="(item, idx) in marketChecklistItems" :key="idx" class="ce-task">
                  <span class="ce-task-num">{{ idx + 1 }}</span>
                  <input v-model="marketChecklistItems[idx]" class="market-checklist-input" type="text" :placeholder="idx === 0 ? 'e.g. 3 yards of black velvet material' : ''" @keydown="handleMarketItemKeydown($event, idx)" />
                  <button v-if="marketChecklistItems.length > 1" type="button" class="ce-task-remove" aria-label="Remove item" @click="removeMarketItem(idx)"><X class="h-3 w-3" /></button>
                </div>
                <button type="button" class="ce-add" @click="addMarketItem(marketChecklistItems.length - 1)">＋ Add another item</button>
              </div>
            </template>

            <div class="ce-location-panel">
              <div class="ce-location-line">
                <span class="ce-location-dot" />
                <div><label class="ce-label">Task location <span>(optional)</span></label><input v-model="form.pickupLocation" type="text" placeholder="e.g. Faculty of Medicine" /></div>
              </div>
              <div class="ce-location-connector" />
              <div class="ce-location-line">
                <span class="ce-location-dot is-open" />
                <div><label class="ce-label">Drop-off location</label><input v-model="form.dropoffLocation" type="text" list="locations-list" placeholder="e.g. Block hostel" /><datalist id="locations-list"><option v-for="loc in predefinedLocations" :key="loc" :value="loc"></option></datalist>
                  <div class="ce-dropoff-chips">
                    <button v-for="loc in predefinedLocations.slice(0, 5)" :key="loc" type="button" :class="{ 'is-on': form.dropoffLocation === loc }" @click="form.dropoffLocation = loc">{{ loc.replace(' hostel', '') }}</button>
                    <button type="button" class="is-more" @click="form.dropoffLocation = ''">More</button>
                  </div>
                </div>
              </div>
            </div>

            <button type="button" class="ce-primary" :disabled="!isStep1Valid" @click="step = 2">Continue to pricing <ArrowRight class="h-4 w-4" /></button>
          </section>

          <section v-else-if="step === 2" class="ce-step">
            <p class="ce-intro">You're in control. <em>A fair fee gets picked up faster.</em></p>

            <div class="ce-fee-cards is-explain">
              <div><span>▣ Item cost</span><small>Set it if the rider is buying something for you.</small></div>
              <div><span>◌ Runner fee</span><small>Pays for their trouble. It sits in escrow until the job is done.</small></div>
            </div>

            <label class="ce-label">Estimated item cost</label>
            <div class="ce-money"><span>₦</span><input v-model="formattedItemCost" type="text" inputmode="numeric" placeholder="0" /><small>0 if it's only a pickup</small></div>

            <div class="ce-switch-row">
              <div><strong>No purchase needed</strong><small>Pickup or delivery only, or the items are already paid for.</small></div>
              <button type="button" class="ce-toggle" :class="{ 'is-on': noPurchaseNeeded }" role="switch" :aria-checked="noPurchaseNeeded" @click="noPurchaseNeeded = !noPurchaseNeeded"><i /></button>
            </div>

            <div class="ce-fee-head"><label class="ce-label">Runner fee</label><span>min ₦{{ minRunnerFee.toLocaleString() }}</span></div>
            <div class="ce-money is-runner"><span>₦</span><input v-model="formattedRunnerFee" type="text" inputmode="numeric" placeholder="1,000" /></div>
            <div class="ce-slider"><input v-model.number="form.runnerFee" type="range" min="0" max="5000" step="50" /><div class="ce-slider-scale"><span>₦0</span><span>₦5,000</span></div></div>
            <div class="ce-presets"><button v-for="amt in [500, 1000, 2000, 3500]" :key="amt" type="button" :class="{ 'is-on': form.runnerFee === amt }" @click="form.runnerFee = amt">₦{{ amt.toLocaleString() }}</button></div>
            <div class="ce-interest"><span>RIDER INTEREST</span><i v-for="n in 5" :key="n" :class="{ 'is-on': form.runnerFee >= n * 500 }" /><b>{{ form.runnerFee >= 2000 ? 'High' : form.runnerFee >= 1000 ? 'Fair' : 'Low' }}</b></div>
            <p v-if="form.runnerFee > 0 && form.runnerFee < minRunnerFee" class="ce-error">Minimum runner fee is ₦{{ minRunnerFee.toLocaleString() }}</p>

            <div v-if="!selectedPoolId" class="ce-switch-row ce-pool-switch">
              <div><strong>Turn this into an Errand Pool</strong><small>Let others join and split the runner fee. You get refunded their share.</small></div>
              <button type="button" class="ce-toggle" :class="{ 'is-on': allowPoolJoin }" role="switch" :aria-checked="allowPoolJoin" @click="allowPoolJoin = !allowPoolJoin"><i /></button>
            </div>

            <div class="ce-actions">
              <button type="button" class="ce-back" @click="step = 1">Back</button>
              <button type="button" class="ce-primary" :disabled="!isStep2Valid" @click="step = 3">Review slip <ArrowRight class="h-4 w-4" /></button>
            </div>
          </section>

          <section v-else class="ce-step">
            <p class="ce-intro">Card charges once. <em>Item cost lands straight in the runner’s bank.</em></p>

            <div class="ce-review-card">
              <div class="ce-review-job">
                <div><span>THE JOB</span><button type="button" @click="step = 1">Edit</button></div>
                <b>{{ form.description.split('\n').filter(Boolean)[0] || 'Custom errand' }}</b>
                <p><i class="is-open" /> {{ form.pickupLocation || 'Pickup location' }} <em>··········</em> <i /> {{ form.dropoffLocation || 'Drop-off' }}</p>
              </div>
              <div class="ce-review-line"><span>Item cost</span><b>₦{{ formatMoney(form.estimatedItemCost) }}</b></div>
              <div class="ce-review-line"><span>Runner fee</span><b>₦{{ formatMoney(form.runnerFee) }}</b></div>
              <div class="ce-review-line"><span>Service charge</span><b>₦{{ formatMoney(serviceCharge) }}</b></div>
              <div v-if="safetyBuffer > 0" class="ce-review-line"><span>Safety buffer <em>refundable</em></span><b>₦{{ formatMoney(safetyBuffer) }}</b></div>
              <div class="ce-review-total"><div><span>Amount due</span><small>Held securely in escrow</small></div><b>₦{{ formatMoney(grandTotal) }}</b></div>
            </div>

            <div class="ce-ready"><span>READY TO BROADCAST</span><p>You'll be redirected to Paystack. The moment it clears, riders can accept this slip.</p></div>

            <button type="button" class="ce-primary ce-pay" :disabled="isSubmitting" @click="submitErrand">
              <Loader2 v-if="isSubmitting" class="h-4 w-4 animate-spin" /><CreditCard v-else class="h-4 w-4" />
              {{ isSubmitting ? 'Processing…' : `Pay ₦${formatMoney(grandTotal)} & Broadcast` }}
            </button>
            <button type="button" class="ce-back ce-edit" :disabled="isSubmitting" @click="step = 2">← Go back and edit</button>
          </section>
        </div>
      </div>
    </main>

    <CoreAuthModal :is-open="isAuthModalOpen" @update:is-open="isAuthModalOpen = $event" @success="handleAuthSuccess" />
  </div>
</template>


<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useCustomToast } from '@/composables/core/useCustomToast'
import { useRouter, useRoute } from '#imports'
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config'
import { useUser } from '@/composables/modules/auth/user'
import { usePayments } from '@/composables/modules/payments'
import {
  ShieldCheck, MapPin, Navigation, CreditCard,
  ArrowRight, X, CircleDollarSign, Package, Target, Layers, Loader2,
  Mic, ImageIcon, Stamp, ListChecks, Zap, Store, Pill, CupSoda, ShoppingBasket, Printer, UtensilsCrossed, ReceiptText, Truck, BookOpen
} from 'lucide-vue-next'

definePageMeta({ layout: false })
useSeoMeta({
  title: 'Request Custom Errand | Erranders',
  description: 'Need something specific? Request a custom errand and let us get it delivered right to your hostel.',
  ogTitle: 'Request Custom Errand | Erranders',
  ogDescription: 'Need something specific? Request a custom errand and let us get it delivered right to your hostel.',
  ogImage: 'https://res.cloudinary.com/marquis/image/upload/v1784062203/logo-light_pyjwmn-removebg-preview_y3jvvg.png',
  ogUrl: 'https://www.erranders.org/errands/custom',
  twitterTitle: 'Request Custom Errand | Erranders',
  twitterDescription: 'Need something specific? Request a custom errand and let us get it delivered right to your hostel.',
  twitterImage: 'https://res.cloudinary.com/marquis/image/upload/v1784062203/logo-light_pyjwmn-removebg-preview_y3jvvg.png',
  twitterCard: 'summary_large_image'
})

const router = useRouter()
const route = useRoute()
const { showToast } = useCustomToast()
const { isLoggedIn, user } = useUser()
const { initializePayment, verifyPayment } = usePayments()

const step = ref(1)
const isSubmitting = ref(false)
const isAuthModalOpen = ref(false)
const justAuthenticated = ref(false)
const failedPaymentReference = ref('')
const minRunnerFee = ref(300)
const customCommissionPercentage = ref(20)
const customCustomerFee = ref(100)
const safetyBufferPercentage = ref(0)
const minSafetyBuffer = ref(0)
const enableTransferFee = ref(false)

// Customer pays a fixed platform service fee specially for custom errands
const serviceCharge = computed(() => {
  return Number(customCustomerFee.value ?? 0)
})

const errandType = ref<'custom' | 'market'>('custom')
const isRecording = ref(false)
const recentDropoffs = ref<string[]>([])
const attachedImagesBase64 = ref<string[]>([])
const waybillNumber = ref('')

// Pooling feature state
import { orders_api } from '@/api_factory/modules/orders'
const openPools = ref<any[]>([])
const selectedPoolId = ref<string | null>(null)
const allowPoolJoin = ref(false)
const fetchingPools = ref(true)

const showAllTemplates = ref(false)

const fetchPools = async () => {
  fetchingPools.value = true
  try {
    const res = await orders_api.getOpenPools()
    openPools.value = res.data || []
  } catch (error) {
    console.error('Failed to fetch open pools:', error)
  } finally {
    fetchingPools.value = false
  }
}

const selectPool = (pool: any) => {
  if (selectedPoolId.value === pool._id) {
    selectedPoolId.value = null
    form.value.runnerFee = 0 // reset so user can enter a fee again
  } else {
    selectedPoolId.value = pool._id
    allowPoolJoin.value = false
    // Lock the runner fee to the split fee calculated
    const newCount = (pool.orders?.length || 1) + 1
    form.value.runnerFee = Math.floor(pool.baseDeliveryFee / newCount)
  }
}

const fetchInitialData = async () => {
  fetchPools()
  // Fetch admin-configurable minimum runner fee and custom errand fees
  try {
    const settingsRes = await orders_api.getCustomErrandSettings()
    const settings = settingsRes?.data || settingsRes
    if (settings?.minCustomErrandFee) {
      minRunnerFee.value = Number(settings.minCustomErrandFee)
    }
    if (settings?.customErrandCommissionPercentage != null && !isNaN(Number(settings.customErrandCommissionPercentage))) {
      customCommissionPercentage.value = Number(settings.customErrandCommissionPercentage)
    }
    if (settings?.customErrandCustomerFee != null && !isNaN(Number(settings.customErrandCustomerFee))) {
      customCustomerFee.value = Number(settings.customErrandCustomerFee)
    } else if (settings?.convenienceFee != null && !isNaN(Number(settings.convenienceFee))) {
      customCustomerFee.value = Number(settings.convenienceFee)
    }
    safetyBufferPercentage.value = settings?.customErrandSafetyBufferPercentage != null && !isNaN(Number(settings.customErrandSafetyBufferPercentage))
      ? Math.max(0, Number(settings.customErrandSafetyBufferPercentage))
      : 0
    minSafetyBuffer.value = settings?.customErrandMinSafetyBuffer != null && !isNaN(Number(settings.customErrandMinSafetyBuffer))
      ? Math.max(0, Number(settings.customErrandMinSafetyBuffer))
      : 0
    enableTransferFee.value = false
  } catch (e) {
    console.error('Failed to fetch custom errand settings:', e)
  }
}

watch(isLoggedIn, (newVal) => {
  if (newVal) {
    fetchInitialData()
  }
})

onMounted(() => {
  fetchInitialData()
  // Browsing and building an errand does not need an account. The gate belongs at submit, where the
  // order is actually created, so a visitor can see what they are being asked to sign up for.
})

const form = ref({
  description: '',
  pickupLocation: '',
  dropoffLocation: '',
  estimatedItemCost: 0,
  runnerFee: 0,
})
const noPurchaseNeeded = ref(false)

const formattedItemCost = computed({
  get: () => {
    if (!form.value.estimatedItemCost) return ''
    return form.value.estimatedItemCost.toLocaleString('en-NG')
  },
  set: (val) => {
    if (!val) {
      form.value.estimatedItemCost = 0
      return
    }
    const numStr = val.toString().replace(/[^0-9]/g, '')
    form.value.estimatedItemCost = numStr ? parseInt(numStr, 10) : 0
  }
})

watch(form, (value) => {
  if (value.estimatedItemCost > 0) noPurchaseNeeded.value = false
}, { deep: true })

const formattedRunnerFee = computed({
  get: () => {
    if (!form.value.runnerFee) return ''
    return form.value.runnerFee.toLocaleString('en-NG')
  },
  set: (val) => {
    if (!val) {
      form.value.runnerFee = 0
      return
    }
    const numStr = val.toString().replace(/[^0-9]/g, '')
    form.value.runnerFee = numStr ? parseInt(numStr, 10) : 0
  }
})

const marketForm = ref({
  marketName: '',
  itemsList: ''
})

const checklistItems = ref<string[]>([''])
const marketChecklistItems = ref<string[]>([''])

const predefinedLocations = [
  'Block hostel', 'OPH hostel', 'Coorporative hostel', 'Faculty of Medicine',
  'College Library', 'Senate Building', 'Amphitheatre'
]

// Restore draft state from sessionStorage
const restoreDraft = () => {
  try {
    const draftStr = sessionStorage.getItem('customErrandDraft')
    if (draftStr) {
      const draft = JSON.parse(draftStr)
      if (draft.errandType) errandType.value = draft.errandType
      if (draft.form) {
        form.value.description = draft.form.description || ''
        form.value.pickupLocation = draft.form.pickupLocation || ''
        form.value.dropoffLocation = draft.form.dropoffLocation || ''
        form.value.estimatedItemCost = draft.form.estimatedItemCost || 0
        form.value.runnerFee = draft.form.runnerFee || 0
      }
      if (draft.marketForm) {
        marketForm.value.marketName = draft.marketForm.marketName || ''
        marketForm.value.itemsList = draft.marketForm.itemsList || ''
      }
      if (draft.checklistItems) checklistItems.value = draft.checklistItems
      if (draft.marketChecklistItems) marketChecklistItems.value = draft.marketChecklistItems
      if (draft.step) step.value = draft.step
    }
  } catch (e) {
    console.error('Failed to restore custom errand draft', e)
  }
}

// Watch for changes and save draft
watch([errandType, form, marketForm, checklistItems, marketChecklistItems, step], () => {
  sessionStorage.setItem('customErrandDraft', JSON.stringify({
    errandType: errandType.value,
    form: form.value,
    marketForm: marketForm.value,
    checklistItems: checklistItems.value,
    marketChecklistItems: marketChecklistItems.value,
    step: step.value
  }))
}, { deep: true })


const errandTemplates = [
  "Get drugs from the pharmacy",
  "Buy energy drinks/snacks",
  "Buy groceries from",
  "Print documents at",
  "Pick up a package from",
  "Get food from",
  "Pay a bill at",
  "Drop off a parcel at",
  "Buy textbooks from"
]

const TEMPLATE_ICONS: Record<string, any> = {
  'Get drugs from the pharmacy': Pill,
  'Buy energy drinks/snacks': CupSoda,
  'Buy groceries from': ShoppingBasket,
  'Print documents at': Printer,
  'Pick up a package from': Package,
  'Get food from': UtensilsCrossed,
  'Pay a bill at': ReceiptText,
  'Drop off a parcel at': Truck,
  'Buy textbooks from': BookOpen,
}

const templateIcon = (template: string) => TEMPLATE_ICONS[template] || Package

onMounted(() => {
  // Client-only slip number, generated after mount to avoid SSR hydration mismatch
  waybillNumber.value = 'ND-' + Math.floor(100000 + Math.random() * 900000)
})

onMounted(async () => {
  restoreDraft()
  // Settings fetch moved to fetchInitialData

  const saved = localStorage.getItem('recentDropoffs')
  if (saved) {
    try {
      recentDropoffs.value = JSON.parse(saved)
    } catch(e){}
  }

  // A pharmacy with no stock sends students here; start them off with the request already written.
  const presetRequest = route.query.custom
  if (typeof presetRequest === 'string' && presetRequest.trim() && !form.value.description) {
    form.value.description = presetRequest.trim()
  }

  // Handle Paystack callback: verify payment and redirect to order
  if (route.query.reference) {
    isSubmitting.value = true
    step.value = 3
    const refStr = route.query.reference as string

    try {
      const verification = await verifyPayment(refStr)
      const vData = verification?.data || verification
      if (vData?.status === 'success') {
        // Extract orderId from the metadata that was passed during initialization
        const orderId = vData?.metadata?.orderId || vData?.data?.metadata?.orderId;
        
        if (orderId) {
          showToast({ title: 'Success!', message: 'Your errand is now live!', toastType: 'success' })
          sessionStorage.removeItem('customErrandDraft')
          router.push(`/dashboard/orders/${orderId}`)
          return
        } else {
          showToast({ title: 'Error', message: 'Could not find order reference. Please contact support.', toastType: 'error' })
        }
      } else {
        showToast({ title: 'Payment Failed', message: 'Your payment could not be verified. Please try again.', toastType: 'error' })
      }
    } catch (e: any) {
      console.error('Payment verification or order creation failed:', e)
      showToast({ title: 'Error', message: e.response?.data?.message || 'Failed to complete errand request.', toastType: 'error' })
    } finally {
      isSubmitting.value = false
      // Clean URL
      const url = new URL(window.location.href)
      url.searchParams.delete('reference')
      url.searchParams.delete('trxref')
      window.history.replaceState({}, '', url.toString())
    }
  }
})
// Removed duplicate checklistItems declaration
const addItem = (index: number) => {
  checklistItems.value.splice(index + 1, 0, '')
  nextTick(() => {
    const inputs = document.querySelectorAll('.checklist-input')
    if (inputs[index + 1]) (inputs[index + 1] as HTMLInputElement).focus()
  })
}

const removeItem = (index: number) => {
  if (checklistItems.value.length > 1) {
    checklistItems.value.splice(index, 1)
    nextTick(() => {
      const inputs = document.querySelectorAll('.checklist-input')
      if (inputs[Math.max(0, index - 1)]) (inputs[Math.max(0, index - 1)] as HTMLInputElement).focus()
    })
  } else {
    checklistItems.value[0] = ''
  }
}

const handleItemKeydown = (e: KeyboardEvent, index: number) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    addItem(index)
  } else if (e.key === 'Backspace' && checklistItems.value[index] === '') {
    e.preventDefault()
    removeItem(index)
  }
}

watch(checklistItems, (newItems) => {
  form.value.description = newItems.filter(i => i.trim() !== '').join('\n')
}, { deep: true })
// Removed duplicate marketChecklistItems declaration
const addMarketItem = (index: number) => {
  marketChecklistItems.value.splice(index + 1, 0, '')
  nextTick(() => {
    const inputs = document.querySelectorAll('.market-checklist-input')
    if (inputs[index + 1]) (inputs[index + 1] as HTMLInputElement).focus()
  })
}

const removeMarketItem = (index: number) => {
  if (marketChecklistItems.value.length > 1) {
    marketChecklistItems.value.splice(index, 1)
    nextTick(() => {
      const inputs = document.querySelectorAll('.market-checklist-input')
      if (inputs[Math.max(0, index - 1)]) (inputs[Math.max(0, index - 1)] as HTMLInputElement).focus()
    })
  } else {
    marketChecklistItems.value[0] = ''
  }
}

const handleMarketItemKeydown = (e: KeyboardEvent, index: number) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    addMarketItem(index)
  } else if (e.key === 'Backspace' && marketChecklistItems.value[index] === '') {
    e.preventDefault()
    removeMarketItem(index)
  }
}

watch(marketChecklistItems, (newItems) => {
  marketForm.value.itemsList = newItems.filter(i => i.trim() !== '').join('\n')
}, { deep: true })

const applyTemplate = (tmpl: string) => {
  if (checklistItems.value.length === 1 && !checklistItems.value[0]) {
    checklistItems.value[0] = `${tmpl} `
  } else {
    checklistItems.value.push(`${tmpl} `)
  }
  nextTick(() => {
    const inputs = document.querySelectorAll('.checklist-input')
    if (inputs[inputs.length - 1]) (inputs[inputs.length - 1] as HTMLInputElement).focus()
  })
}

const attachedVoiceNoteBase64 = ref('')
const recordingTime = ref(0)
let mediaRecorder: MediaRecorder | null = null
let audioChunks: Blob[] = []
let timerInterval: any = null
let recordedAudioBlob: Blob | null = null
let selectedImageFiles: File[] = []

const startRecording = async () => {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast({ title: 'Not Supported', message: 'Microphone requires a secure connection (HTTPS/localhost).', toastType: 'error' })
      return
    }
    
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    mediaRecorder = new MediaRecorder(stream)
    audioChunks = []

    mediaRecorder.addEventListener('dataavailable', event => {
      audioChunks.push(event.data)
    })

    mediaRecorder.addEventListener('stop', () => {
      let mimeType = mediaRecorder?.mimeType;
      if (!mimeType) {
        mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      }
      recordedAudioBlob = new Blob(audioChunks, { type: mimeType })
      const reader = new FileReader()
      reader.readAsDataURL(recordedAudioBlob)
      reader.onloadend = () => {
        attachedVoiceNoteBase64.value = reader.result as string
      }
      stream.getTracks().forEach(track => track.stop())
    })

    mediaRecorder.start()
    isRecording.value = true
    recordingTime.value = 0

    timerInterval = setInterval(() => {
      recordingTime.value += 1
      if (recordingTime.value >= 120) {
        stopRecording()
      }
    }, 1000)
  } catch (error: any) {
    console.error('Mic error:', error)
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
      showToast({ title: 'Error', message: 'Microphone access denied by browser.', toastType: 'error' })
    } else {
      showToast({ title: 'Error', message: 'Could not access microphone.', toastType: 'error' })
    }
  }
}

const stopRecording = () => {
  if (mediaRecorder && isRecording.value) {
    mediaRecorder.stop()
    isRecording.value = false
    if (timerInterval) clearInterval(timerInterval)
  }
}

const toggleRecording = () => {
  if (isRecording.value) {
    stopRecording()
  } else {
    startRecording()
  }
}

const removeVoiceNote = () => {
  attachedVoiceNoteBase64.value = ''
  recordedAudioBlob = null
}

const handleImageUpload = (event: Event) => {
  const files = Array.from((event.target as HTMLInputElement).files || [])
  if (!files.length) return
  
  files.forEach(file => {
    selectedImageFiles.push(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      attachedImagesBase64.value.push(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  })
  // reset input value so the same file can be selected again if removed
  ;(event.target as HTMLInputElement).value = ''
}

const removeImage = (index: number) => {
  attachedImagesBase64.value.splice(index, 1)
  selectedImageFiles.splice(index, 1)
}

const isStep1Valid = computed(() => {
  if (errandType.value === 'custom') {
    return (form.value.description.trim().length > 5 || attachedVoiceNoteBase64.value) &&
           form.value.dropoffLocation.trim().length > 2
  } else {
    return marketForm.value.marketName.trim().length > 2 &&
           marketForm.value.itemsList.trim().length > 2 &&
           form.value.dropoffLocation.trim().length > 2
  }
})

const isStep2Valid = computed(() => {
  return form.value.runnerFee >= minRunnerFee.value && (form.value.estimatedItemCost > 0 || noPurchaseNeeded.value)
})

// Transfer fee commented out / disabled for custom errands
const transferFee = computed(() => 0)

// Dynamic safety buffer configured from admin settings (0 when disabled)
const safetyBuffer = computed(() => {
  const cost = form.value.estimatedItemCost || 0
  if (cost <= 0 || safetyBufferPercentage.value <= 0) return 0
  return Math.max(minSafetyBuffer.value, Math.round(cost * (safetyBufferPercentage.value / 100)))
})

// Service charge is dynamically rendered as customErrandCommissionPercentage / 100 of the negotiated runner fee
const grandTotal = computed(() => {
  return (form.value.estimatedItemCost || 0) + safetyBuffer.value + (form.value.runnerFee || 0) + serviceCharge.value
})

const formatMoney = (amount: number) => {
  return (amount || 0).toLocaleString('en-NG')
}

// Helper: upload files and build payload
const buildErrandPayload = async () => {
  let finalDescription = form.value.description
  let finalPickup = form.value.pickupLocation

  if (errandType.value === 'market') {
    finalDescription = `Market Run items:\n${marketForm.value.itemsList}`
    finalPickup = marketForm.value.marketName
  }

  if (form.value.dropoffLocation && !recentDropoffs.value.includes(form.value.dropoffLocation)) {
    const updated = [form.value.dropoffLocation, ...recentDropoffs.value].slice(0, 3)
    recentDropoffs.value = updated
    localStorage.setItem('recentDropoffs', JSON.stringify(updated))
  }

  let uploadedImageUrls: string[] = []
  let uploadedVoiceNoteUrl = ''

  if (selectedImageFiles.length > 0) {
    for (const file of selectedImageFiles) {
      const formData = new FormData()
      formData.append('file', file)
      const uploadRes = await api.post('/upload?resourceType=image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      uploadedImageUrls.push(uploadRes.data.url)
    }
  }

  if (recordedAudioBlob) {
    const formData = new FormData()
    const ext = recordedAudioBlob.type.includes('mp4') ? 'mp4' : (recordedAudioBlob.type.includes('ogg') ? 'ogg' : 'webm')
    formData.append('file', recordedAudioBlob, `voicenote.${ext}`)
    const uploadRes = await api.post('/upload?resourceType=video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    let finalUrl = uploadRes.data.url
    if (finalUrl.endsWith('.webm')) {
      finalUrl = finalUrl.replace(/\.webm$/i, '.mp4')
    }
    uploadedVoiceNoteUrl = finalUrl
  }

  return {
    type: 'custom_errand',
    pickupLocation: finalPickup,
    dropoffLocation: form.value.dropoffLocation,
    description: finalDescription,
    attachedImage: uploadedImageUrls.length > 0 ? uploadedImageUrls[0] : undefined,
    attachedImages: uploadedImageUrls.length > 0 ? uploadedImageUrls : undefined,
    attachedVoiceNote: uploadedVoiceNoteUrl || undefined,
    estimatedItemCost: form.value.estimatedItemCost || 0,
    itemCostBuffer: safetyBuffer.value,
    noPurchaseNeeded: noPurchaseNeeded.value,
    runnerFee: form.value.runnerFee,
    urgency: 'standard',
    intendedPoolId: selectedPoolId.value || undefined,
    intendsToCreatePool: allowPoolJoin.value || false
  }
}

const submitErrand = async () => {
  if (!isLoggedIn.value) {
    // The form is already saved as a draft, so signing in does not lose it.
    isAuthModalOpen.value = true
    return
  }

  isSubmitting.value = true

  try {
    const payload = await buildErrandPayload()

    // 1. Create the order FIRST (will be created as PENDING since no payment reference is provided yet)
    const response = await api.post('/orders', payload)
    const orderId = response.data._id || response.data.id


    // Clear draft state after successfully creating order
    sessionStorage.removeItem('customErrandDraft')

    // 2. Redirect to Negotiation Gateway to allow erranders to submit counter-bids
    navigateTo(`/negotiation?orderIds=${orderId}`)
  } catch (error: any) {
    console.error(error)
    showToast({ title: 'Error', message: error.response?.data?.message || 'Failed to process errand.', toastType: 'error' })
  } finally {
    isSubmitting.value = false
  }
}

const handleAuthSuccess = () => {
  justAuthenticated.value = true
  fetchInitialData()
}
</script>

<style scoped>
/* Remove custom font to let standard Tailwind sans handle text */

.animate-fade-in {
  animation: slideFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideFadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type=number] {
  -moz-appearance: textfield;
}

@media (prefers-reduced-motion: reduce) {
  .animate-fade-in, .animate-pulse, .animate-ping { animation: none !important; }
}

/* ===== Custom errand editorial waybill ===== */
.ce-page { min-height: 100vh; overflow-x: hidden; background: #f3efe6; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; color: #17110c; }
.ce-rail { position: fixed; inset: 0 auto 0 0; z-index: 20; display: flex; width: 37%; max-width: 530px; flex-direction: column; justify-content: space-between; overflow: hidden; background: #0d0805; padding: 30px 38px 26px; color: #fbf7f1; }
.ce-rail-glow { position: absolute; top: -15%; right: -30%; width: 80%; aspect-ratio: 1; border-radius: 999px; background: #f26a2e; opacity: .13; filter: blur(90px); }
.ce-rail-pattern { position: absolute; inset: 0; opacity: .16; background-image: radial-gradient(rgba(255,255,255,.5) .6px, transparent .6px); background-size: 20px 20px; mask-image: linear-gradient(180deg, #000, transparent 80%); }
.ce-rail-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.ce-brand img { display: block; width: 128px; height: auto; object-fit: contain; }
.ce-brand-tag { border-left: 1px solid rgba(255,255,255,.2); padding-left: 10px; color: #d7c7b9; font-size: 8px; font-weight: 800; letter-spacing: .08em; }
.ce-rail-label { color: #f26a2e; font-size: 8px; font-weight: 900; letter-spacing: .16em; }
.ce-rail-copy { position: relative; z-index: 1; margin-top: auto; margin-bottom: auto; padding: 34px 0 24px; }
.ce-stamp { display: inline-flex; align-items: center; gap: 6px; margin: 0 0 25px; border: 1px solid rgba(242,106,46,.8); border-radius: 999px; padding: 7px 12px; color: #f26a2e; font-size: 8px; font-weight: 900; letter-spacing: .14em; text-transform: uppercase; transform: rotate(-4deg); }
.ce-rail h1 { margin: 0; font-size: clamp(42px, 4.8vw, 68px); font-weight: 900; line-height: .94; letter-spacing: -.065em; }
.ce-rail h1 span { color: #f26a2e; font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; letter-spacing: -.055em; }
.ce-rail-lead { max-width: 35ch; margin: 24px 0 0; color: rgba(251,247,241,.55); font-size: 12px; line-height: 1.65; }
.ce-network { width: 90%; margin: 24px 0 4px; opacity: .85; }
.ce-network svg { display: block; width: 100%; height: auto; }
.ce-slips { display: grid; gap: 9px; margin-top: 13px; }
.ce-slip { width: 86%; padding: 11px 13px; border-radius: 5px; box-shadow: 0 5px 12px rgba(0,0,0,.18); }
.ce-slip.is-white { background: #fbf7f1; color: #17110c; transform: rotate(-2deg); }
.ce-slip.is-pink { margin-left: 11%; background: #f3c8d1; color: #17110c; transform: rotate(1.5deg); }
.ce-slip p { margin: 0; color: #746a60; font-size: 9px; font-weight: 600; }
.ce-slip p span { color: #b0a69b; }
.ce-slip strong { display: block; margin-top: 3px; font-size: 10px; font-weight: 800; }
.ce-escrow { position: relative; z-index: 1; display: flex; gap: 10px; border: 1px dashed rgba(251,247,241,.2); border-radius: 6px; padding: 12px; color: #f26a2e; }
.ce-escrow strong { display: block; color: #fbf7f1; font-size: 9px; letter-spacing: .08em; text-transform: uppercase; }
.ce-escrow p { margin: 3px 0 0; color: rgba(251,247,241,.45); font-size: 9px; line-height: 1.5; }
.ce-main { position: relative; display: flex; min-height: 100vh; margin-left: 37%; max-width: calc(63% + 1px); justify-content: center; background: #fbf8f2; padding: 30px 28px 50px; }
.ce-close { position: fixed; z-index: 30; top: 17px; right: 24px; display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid rgba(23,17,12,.16); border-radius: 9px; background: #fbf8f2; color: #786e64; }
.ce-close:hover { border-color: #f26a2e; color: #f26a2e; }
.ce-sheet-wrap { width: 100%; max-width: 650px; margin: auto; }
.ce-sheet { position: relative; padding: 30px 34px 34px; border: 1px solid #e2d9cc; border-radius: 12px; background: #fffdf9; box-shadow: 0 18px 45px rgba(67,44,23,.06); }
.ce-waybill { display: flex; justify-content: space-between; gap: 20px; padding-bottom: 18px; border-bottom: 1px dashed #d8cfc2; }
.ce-eyebrow { margin: 0 0 4px; color: #8a7e72; font-size: 8px; font-weight: 800; letter-spacing: .16em; }
.ce-waybill h2 { margin: 0; font-size: 22px; font-weight: 900; letter-spacing: -.035em; }
.ce-waybill-side { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
.ce-waybill-side span { color: #9b8f82; font-size: 7px; font-weight: 800; letter-spacing: .12em; }
.ce-waybill-side b { color: #f26a2e; font-size: 10px; }
.ce-barcode { display: block; width: 70px; height: 19px; margin-top: 5px; opacity: .7; background: repeating-linear-gradient(90deg, #221b14 0 1px, transparent 1px 3px, #221b14 3px 5px, transparent 5px 7px); }
.ce-progress { position: relative; display: flex; justify-content: space-between; margin: 25px 0 31px; }
.ce-progress::before { content: ''; position: absolute; top: 12px; right: 11%; left: 11%; height: 1px; background: #ddd2c4; }
.ce-progress-step { position: relative; z-index: 1; display: flex; flex: 1; flex-direction: column; align-items: center; gap: 6px; border: 0; background: transparent; color: #a79a8c; font: inherit; cursor: pointer; }
.ce-progress-step:disabled { cursor: default; }
.ce-progress-num { display: grid; place-items: center; width: 25px; height: 25px; border: 1px solid #d5c9ba; border-radius: 999px; background: #fffdf9; font-size: 9px; font-weight: 800; }
.ce-progress-label { font-size: 8px; font-weight: 800; letter-spacing: .04em; }
.ce-progress-step.is-active { color: #17110c; }
.ce-progress-step.is-active .ce-progress-num { border-color: #f26a2e; background: #f26a2e; color: #fff; }
.ce-progress-step.is-done .ce-progress-num { border-color: #f26a2e; color: #f26a2e; }
.ce-step { animation: ceIn .25s ease both; }
@keyframes ceIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
.ce-intro { margin: 0 0 19px; color: #776d63; font-size: 11px; line-height: 1.5; }
.ce-mode { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 22px; }
.ce-mode button { border: 1px solid #dfd4c7; border-radius: 5px; background: transparent; padding: 10px; color: #7b7065; font: inherit; font-size: 10px; font-weight: 800; }
.ce-mode button.is-on { border-color: #17110c; background: #17110c; color: #fff; }
.ce-quick-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; color: #887b6e; font-size: 8px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.ce-quick-head button { border: 0; background: none; color: #e46432; font: inherit; font-size: 8px; font-weight: 800; cursor: pointer; }
.ce-quick { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 22px; }
.ce-quick button { border: 1px solid #e0d6ca; border-radius: 999px; background: #fffdf9; padding: 6px 9px; color: #6f645a; font: inherit; font-size: 8px; font-weight: 700; cursor: pointer; }
.ce-quick button:hover { border-color: #f26a2e; color: #b34c21; }
.ce-label { display: block; margin: 18px 0 8px; color: #6e6359; font-size: 8px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.ce-label > span { font-weight: 500; letter-spacing: 0; text-transform: none; }
.ce-tasks { display: grid; gap: 8px; }
.ce-task { display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #e5dbce; padding: 0 0 5px; }
.ce-task-num { display: grid; place-items: center; flex: none; width: 18px; height: 18px; border-radius: 999px; background: #17110c; color: #fff; font-size: 7px; font-weight: 800; }
.ce-task input { flex: 1; min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; padding: 5px 0; color: #17110c; font: inherit; font-size: 12px; font-weight: 600; }
.ce-task input::placeholder { color: #aa9e91; font-weight: 400; }
.ce-task-remove { border: 0; background: none; color: #a6988b; cursor: pointer; }
.ce-add { justify-self: start; border: 0; background: none; padding: 2px 0; color: #e46432; font: inherit; font-size: 9px; font-weight: 800; cursor: pointer; }
.ce-attach { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 17px; color: #8d8074; font-size: 8px; }
.ce-attach > div { display: flex; gap: 5px; }
.ce-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 27px; height: 27px; padding: 0; border: 1px solid #dfd4c7; border-radius: 999px; background: transparent; color: #786d62; font: inherit; line-height: 0; cursor: pointer; }
.ce-icon-btn svg { display: block; flex: none; }
.ce-icon-btn:hover, .ce-icon-btn.is-recording { border-color: #f26a2e; color: #f26a2e; }
.ce-audio { display: flex; align-items: center; gap: 8px; margin-top: 8px; border-radius: 5px; background: #f3eee6; padding: 5px 7px; }
.ce-audio audio { height: 25px; max-width: 200px; }
.ce-audio button { border: 0; background: none; color: #e46432; }
.ce-attached-images { display: flex; gap: 6px; margin-top: 8px; }
.ce-attached-images > div { position: relative; }
.ce-attached-images img { display: block; width: 42px; height: 42px; border-radius: 4px; object-fit: cover; }
.ce-attached-images button { position: absolute; top: -4px; right: -4px; display: grid; place-items: center; width: 14px; height: 14px; border: 0; border-radius: 999px; background: #f26a2e; color: #fff; }
.ce-input-wrap { display: flex; align-items: center; gap: 7px; border-bottom: 1px solid #ded3c5; padding: 7px 0; color: #9d9083; }
.ce-input-wrap input { flex: 1; min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: #17110c; font: inherit; font-size: 11px; font-weight: 600; }
.ce-input-wrap input::placeholder { color: #a99e92; font-weight: 400; }
.ce-dropoff-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 5px; }
.ce-dropoff-chips button { border: 1px solid #dfd4c7; border-radius: 999px; background: transparent; padding: 5px 8px; color: #756a5f; font: inherit; font-size: 7.5px; font-weight: 700; cursor: pointer; }
.ce-dropoff-chips button.is-on { border-color: #f26a2e; background: #fff0e6; color: #b34c21; }
.ce-dropoff-chips button.is-more { border-style: dashed; }
.ce-primary { display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%; margin-top: 25px; border: 0; border-radius: 5px; background: #17110c; padding: 14px 16px; color: #fff; font: inherit; font-size: 10px; font-weight: 800; cursor: pointer; }
.ce-primary:hover:not(:disabled) { background: #f26a2e; }
.ce-primary:disabled { opacity: .3; cursor: default; }
.ce-fee-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 18px; }
.ce-fee-cards > div { border: 1px solid #e2d8cc; border-radius: 6px; padding: 11px; }
.ce-fee-cards span { display: block; color: #8b7d70; font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; }
.ce-fee-cards b { display: block; margin-top: 5px; font-size: 18px; letter-spacing: -.04em; }
.ce-fee-cards small { display: block; margin-top: 6px; color: #9a8d80; font-size: 7.5px; line-height: 1.4; }
.ce-money { display: flex; align-items: baseline; gap: 4px; border-bottom: 1px solid #dcd1c3; padding: 4px 0 5px; }
.ce-money > span { color: #756a5f; font-size: 15px; font-weight: 800; }
.ce-money input { flex: 1; min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: #17110c; font: inherit; font-size: 20px; font-weight: 800; }
.ce-money input::placeholder { color: #b6aa9e; }
.ce-money small { flex: none; color: #9b8e80; font-size: 7.5px; }
.ce-switch-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-top: 15px; }
.ce-switch-row strong { display: block; color: #4d453d; font-size: 9px; }
.ce-switch-row small { display: block; margin-top: 2px; color: #9a8d80; font-size: 8px; line-height: 1.4; }
.ce-toggle { flex: none; position: relative; width: 27px; height: 15px; margin-top: 1px; border: 0; border-radius: 999px; background: #ddd2c5; transition: background .15s; cursor: pointer; }
.ce-toggle i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 999px; background: #fff; transition: transform .15s; }
.ce-toggle.is-on { background: #f26a2e; }
.ce-toggle.is-on i { transform: translateX(12px); }
.ce-switch input { position: absolute; opacity: 0; pointer-events: none; }
.ce-switch-track { position: relative; order: 2; flex: none; margin-left: auto; width: 27px; height: 15px; margin-top: 1px; border-radius: 999px; background: #ddd2c5; transition: background .15s; }
.ce-switch-track i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 999px; background: #fff; transition: transform .15s; }
.ce-switch input:checked + .ce-switch-track { background: #f26a2e; }
.ce-switch input:checked + .ce-switch-track i { transform: translateX(12px); }
.ce-switch > span:last-child { order: 1; flex: 1; min-width: 0; }
.ce-switch strong { display: block; color: #4d453d; font-size: 9px; }
.ce-switch small { display: block; margin-top: 2px; color: #9a8d80; font-size: 8px; line-height: 1.4; }
.ce-fee-head { display: flex; align-items: baseline; justify-content: space-between; }
.ce-fee-head > span { color: #a09385; font-size: 7.5px; }
.ce-fee-head .ce-label { margin-bottom: 0; }
.ce-slider { margin-top: 8px; }
.ce-slider input { width: 100%; height: 4px; accent-color: #f26a2e; cursor: pointer; }
.ce-slider-scale { display: flex; justify-content: space-between; margin-top: 3px; color: #a29689; font-size: 7px; }
.ce-presets { display: flex; gap: 4px; margin-top: 10px; }
.ce-presets button { flex: 1; border: 1px solid #dfd4c7; border-radius: 4px; background: #fffdf9; padding: 6px 2px; color: #776b60; font: inherit; font-size: 7.5px; font-weight: 800; cursor: pointer; }
.ce-presets button.is-on { border-color: #17110c; background: #17110c; color: #fff; }
.ce-pool-switch { margin-top: 20px; border-top: 1px dashed #ddd2c4; padding-top: 13px; }
.ce-actions { display: flex; gap: 7px; margin-top: 22px; }
.ce-back { border: 1px solid #ded3c5; border-radius: 5px; background: transparent; padding: 12px 16px; color: #71665b; font: inherit; font-size: 9px; font-weight: 800; cursor: pointer; }
.ce-actions .ce-primary { margin-top: 0; }
.ce-review-card { overflow: hidden; border: 1px solid #e0d5c7; border-radius: 7px; }
.ce-review-job { padding: 13px 15px; background: #f7f1e9; }
.ce-review-job > span { color: #b34c21; font-size: 7px; font-weight: 900; letter-spacing: .1em; }
.ce-review-job b { display: block; margin-top: 3px; color: #17110c; font-size: 12px; }
.ce-review-job p { margin: 3px 0 0; color: #83766a; font-size: 8px; }
.ce-review-line { display: flex; justify-content: space-between; gap: 10px; padding: 9px 15px; border-top: 1px solid #eee5da; color: #7d7166; font-size: 9px; }
.ce-review-line b { color: #17110c; }
.ce-review-line em { border-radius: 999px; background: #e8f3e9; padding: 2px 5px; color: #397044; font-size: 6px; font-style: normal; font-weight: 800; }
.ce-review-total { display: flex; align-items: center; justify-content: space-between; gap: 10px; border-top: 2px solid #f26a2e; padding: 12px 15px; background: #fff8f0; }
.ce-review-total span { display: block; color: #b34c21; font-size: 9px; font-weight: 900; }
.ce-review-total small { display: block; margin-top: 2px; color: #97897b; font-size: 7px; }
.ce-review-total b { color: #f26a2e; font-size: 20px; letter-spacing: -.04em; }
.ce-ready { display: flex; align-items: center; flex-direction: column; justify-content: center; gap: 8px; margin-top: 17px; text-align: center; }
.ce-ready > span { border-radius: 999px; background: #f26a2e; padding: 6px 9px; color: #fff; font-size: 7px; font-weight: 900; letter-spacing: .1em; }
.ce-ready p { max-width: 390px; margin: 0; color: #988b7e; font-size: 8px; line-height: 1.45; }
.ce-pay { margin-top: 15px; background: #f26a2e; }
.ce-pay:hover:not(:disabled) { background: #17110c; }
.ce-edit { display: block; width: 100%; margin-top: 6px; border: 0; text-align: center; }
.ce-error { margin: 6px 0 0; color: #d14e20; font-size: 8px; font-weight: 700; }

@media (max-width: 900px) {
  .ce-page { display: block; }
  .ce-rail { position: relative; inset: auto; width: 100%; max-width: none; min-height: 0; padding: 24px 24px 20px; }
  .ce-rail-top { align-items: flex-start; }
  .ce-brand img { width: 110px; }
  .ce-brand-tag { font-size: 7px; }
  .ce-rail-label { margin-top: 4px; font-size: 7px; }
  .ce-rail-copy { padding: 28px 0 4px; }
  .ce-rail h1 { font-size: clamp(38px, 9vw, 56px); }
  .ce-rail-lead { max-width: 46ch; margin-top: 17px; font-size: 11px; }
  .ce-network { display: none; }
  .ce-slips { margin-top: 17px; }
  .ce-slip { width: 88%; }
  .ce-escrow { display: none; }
  .ce-main { display: block; min-height: 0; max-width: none; margin-left: 0; padding: 18px 14px 35px; }
  .ce-close { position: absolute; top: 14px; right: 14px; width: 30px; height: 30px; background: #fffdf9; }
  .ce-waybill-side { padding-right: 34px; }
  .ce-sheet-wrap { max-width: none; margin: 0; }
  .ce-sheet { padding: 22px 19px 25px; border-radius: 9px; }
  .ce-waybill h2 { font-size: 20px; }
  .ce-progress { margin: 22px 0 25px; }
  .ce-progress::before { left: 9%; right: 9%; }
  .ce-fee-cards b { font-size: 16px; }
  .ce-review-total b { font-size: 18px; }
}
@media (max-width: 420px) {
  .ce-rail { padding: 20px 18px 15px; }
  .ce-rail h1 { font-size: 37px; }
  .ce-rail-lead { font-size: 10px; }
  .ce-slip.is-pink { margin-left: 5%; }
  .ce-main { padding: 12px 8px 26px; }
  .ce-sheet { padding: 18px 15px 22px; }
  .ce-progress-label { font-size: 7px; }
  .ce-review-line { padding: 8px 11px; }
  .ce-review-job { padding: 11px; }
}


/* ===== Final custom-errand visual pass ===== */
.ce-brand { display: inline-flex; align-items: center; gap: 11px; text-decoration: none; }
.ce-brand-icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: #f26a2e; color: #fff; }
.ce-brand b { color: #d7c7b9; font-size: 8px; font-weight: 800; letter-spacing: .08em; }
.ce-rail-top { align-items: center; }
.ce-stamp { border-style: dashed; transform: rotate(-3deg); background: rgba(242,106,46,.03); }
.ce-rail h1 { font-size: clamp(42px, 4.2vw, 55px); line-height: .97; letter-spacing: -.06em; }
.ce-rail h1 span { color: #f26a2e; font-family: inherit; font-style: normal; font-weight: 900; letter-spacing: -.06em; }
.ce-rail-copy { padding-top: 25px; }
.ce-network { width: 76%; margin: 30px auto 10px; opacity: .75; }
.ce-escrow { background: rgba(255,255,255,.01); }

.ce-sheet-wrap { position: relative; }
.ce-sheet-wrap::before, .ce-sheet-wrap::after { content: ''; position: absolute; inset: 0; z-index: 0; border-radius: 11px; }
.ce-sheet-wrap::before { background: #f7dc84; transform: translate(10px, 8px) rotate(1.2deg); }
.ce-sheet-wrap::after { background: #f3c9d2; transform: translate(19px, 1px) rotate(.7deg); }
.ce-sheet { z-index: 2; }
.ce-sheet::before, .ce-sheet::after { content: ''; position: absolute; z-index: 3; width: 14px; height: 22px; border-radius: 999px; background: #fbf8f2; top: 130px; }
.ce-sheet::before { left: -7px; }
.ce-sheet::after { right: -7px; }
.ce-progress::before { height: 0; border-top: 2px dashed #d8cdc0; background: transparent; }
.ce-progress-step { gap: 5px; }
.ce-progress-label { font-size: 8px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
.ce-progress-num { width: 26px; height: 26px; font-size: 10px; }
.ce-progress-step.is-active .ce-progress-num { border-color: #15100c; background: #15100c; }
.ce-progress-step.is-done .ce-progress-num { border-color: #f26a2e; background: #f26a2e; color: #fff; }

.ce-mobile-trust { display: none; }
.ce-step .ce-intro em { color: #e46432; font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; font-size: 1.12em; }
.ce-mode button { display: flex; align-items: center; justify-content: center; gap: 6px; border-radius: 9px; min-height: 44px; font-size: 11px; }
.ce-mode button.is-on { background: #15100c; }
.ce-quick button { display: inline-flex; align-items: center; gap: 5px; border-radius: 999px; background: #fffdf9; padding: 7px 10px; font-size: 9px; }
.ce-task input { font-size: 16px; font-weight: 800; }
.ce-task { border-bottom: 2px dashed #d8cdc0; padding-bottom: 7px; }
.ce-task-num { width: 24px; height: 24px; font-size: 9px; }
.ce-location-panel { position: relative; margin: 19px 0 0; border: 1px solid #eadfd2; border-radius: 12px; background: #fff7ef; padding: 17px 18px 15px; }
.ce-location-line { position: relative; display: grid; grid-template-columns: 18px 1fr; gap: 10px; }
.ce-location-dot { display: block; width: 14px; height: 14px; margin-top: 3px; border: 2px solid #2c241e; border-radius: 999px; background: #fff; }
.ce-location-dot.is-open { border-color: #f26a2e; background: #f26a2e; box-shadow: 0 0 0 4px rgba(242,106,46,.15); }
.ce-location-line:first-child::after { content: ''; position: absolute; left: 6.5px; top: 19px; bottom: -20px; border-left: 2px dotted #bbaa99; pointer-events: none; }
.ce-location-connector { height: 20px; margin-left: 0; border-left: 0; }
.ce-location-line .ce-label { margin: 0 0 4px; font-size: 7px; letter-spacing: .13em; }
.ce-location-line input { width: 100%; border: 0; border-bottom: 1px dashed #d8c9ba; background: transparent; padding: 5px 0; color: #17110c; font: inherit; font-size: 13px; font-weight: 800; outline: 0; }
.ce-location-line .ce-dropoff-chips { margin-top: 9px; }
.ce-location-line .ce-dropoff-chips button { background: #fffdf9; padding: 5px 9px; font-size: 8px; }
.ce-location-panel .ce-label > span { text-transform: none; letter-spacing: 0; }
.ce-fee-cards.is-explain > div { border-style: dashed; background: #fff7ef; }
.ce-fee-cards.is-explain span { color: #5b4b3f; font-size: 11px; text-transform: none; letter-spacing: 0; }
.ce-fee-cards.is-explain small { color: #8d7e71; font-size: 8px; }
.ce-money input { font-size: 34px; letter-spacing: -.05em; }
.ce-money > span { font-size: 25px; }
.ce-money.is-runner { margin-top: 7px; margin-bottom: 3px; }
.ce-switch-row { border: 1px solid #f4d59a; border-radius: 10px; background: #fff7de; padding: 13px 14px; margin-top: 14px; }
.ce-switch-row strong { color: #4f3a18; font-size: 11px; }
.ce-switch-row small { color: #8b7553; font-size: 8px; }
.ce-toggle { width: 34px; height: 19px; }
.ce-toggle i { width: 15px; height: 15px; }
.ce-toggle.is-on i { transform: translateX(15px); }
.ce-slider input { height: 7px; }
.ce-presets button { padding: 10px 3px; border-radius: 7px; font-size: 9px; }
.ce-interest { display: flex; align-items: center; gap: 5px; margin-top: 11px; color: #8f8175; font-size: 7px; font-weight: 800; letter-spacing: .08em; }
.ce-interest i { display: block; flex: 1; height: 4px; border-radius: 999px; background: #e7ddd1; }
.ce-interest i.is-on { background: #f26a2e; }
.ce-interest b { margin-left: 8px; color: #e1612a; font-size: 8px; }
.ce-pool-switch { background: transparent; border: 0; border-top: 1px dashed #ddd2c4; border-radius: 0; padding: 15px 0 0; }
.ce-review-job > div { display: flex; justify-content: space-between; }
.ce-review-job > div button { border: 0; background: none; color: #b34c21; font: inherit; font-size: 8px; font-weight: 800; cursor: pointer; }
.ce-review-job p { display: flex; align-items: center; gap: 5px; }
.ce-review-job p i { display: block; width: 8px; height: 8px; border-radius: 999px; background: #f26a2e; }
.ce-review-job p i.is-open { border: 1px solid #15100c; background: #fff; }
.ce-review-job p em { flex: 1; overflow: hidden; color: #c0b3a5; font-style: normal; letter-spacing: .08em; }
.ce-review-total { border: 2px solid #f26a2e; border-radius: 9px; background: #fffdf9; }
.ce-ready > span { border: 2px solid #f26a2e; border-radius: 3px; background: transparent; color: #e06028; letter-spacing: .12em; transform: rotate(-2deg); }

@media (max-width: 900px) {
  .ce-rail { position: relative; padding: 17px 16px 14px; border-radius: 0 0 22px 22px; min-height: 0; }
  .ce-rail-top { align-items: flex-start; }
  .ce-brand-icon { width: 31px; height: 31px; }
  .ce-brand b { margin-top: 9px; font-size: 7px; }
  .ce-rail-copy { padding: 13px 0 0; }
  .ce-stamp, .ce-rail-lead, .ce-network, .ce-slips { display: none; }
  .ce-rail h1 { max-width: 330px; font-size: 34px; line-height: 1.02; letter-spacing: -.055em; }
  .ce-rail h1 br { display: none; }
  .ce-rail h1 span { display: inline; margin: 0 3px; }
  .ce-escrow { display: flex; margin-top: 11px; border: 0; padding: 0; gap: 7px; align-items: flex-start; }
  .ce-escrow svg { width: 15px; color: #f26a2e; }
  .ce-escrow strong { display: inline; font-size: 8px; letter-spacing: 0; text-transform: none; }
  .ce-escrow p { display: inline; margin: 0 0 0 3px; font-size: 8px; color: #bfb1a4; }
  .ce-close-mobile { display: grid; place-items: center; width: 30px; height: 30px; border: 1px solid rgba(255,255,255,.3); border-radius: 8px; background: transparent; color: #fff; }
  .ce-close { display: none; }
  .ce-main { padding: 0 8px 26px; background: #f3efe6; }
  .ce-sheet-wrap { margin-top: -1px; }
  .ce-sheet { border-radius: 0 0 10px 10px; padding: 22px 15px 22px; }
  .ce-sheet-wrap::before { transform: translate(6px, 7px) rotate(1.5deg); }
  .ce-sheet-wrap::after { transform: translate(12px, 1px) rotate(.7deg); }
  .ce-sheet::before, .ce-sheet::after { top: 115px; }
  .ce-waybill { padding-bottom: 17px; }
  .ce-progress { margin: 20px 0 22px; overflow: hidden; }
  .ce-progress-label { font-size: 7px; }
  .ce-progress-num { width: 23px; height: 23px; font-size: 9px; }
  .ce-mode button { font-size: 11px; }
  .ce-quick { flex-wrap: wrap; overflow-x: visible; padding-bottom: 0; }
  .ce-quick button { flex: none; white-space: nowrap; }
  .ce-location-panel { padding: 14px 13px; }
  .ce-money input { font-size: 40px; }
  .ce-fee-cards.is-explain { grid-template-columns: 1fr; }
  .ce-fee-cards.is-explain > div { padding: 12px 13px; }
  .ce-review-total b { font-size: 27px; }
  .ce-ready > span { font-size: 7px; }
}


/* Clearer, larger type on phones. The waybill was legible on a desktop but too small on a phone. */
@media (max-width: 900px) {
  .ce-sheet { font-size: 15px; padding-left: 18px; padding-right: 18px; }
  .ce-eyebrow { font-size: 9px; }
  .ce-waybill h2 { font-size: 25px; }
  .ce-waybill-side span { font-size: 8px; }
  .ce-waybill-side b { font-size: 12px; }
  .ce-barcode { width: 94px; height: 24px; }
  .ce-progress { overflow: visible; margin: 24px 0 25px; }
  .ce-progress-num { width: 29px; height: 29px; font-size: 11px; }
  .ce-progress-label { font-size: 9.5px; letter-spacing: .04em; }
  .ce-intro { margin-bottom: 18px; font-size: 15.5px; line-height: 1.5; }
  .ce-mode button { min-height: 52px; font-size: 14px; }
  .ce-quick-head { font-size: 10px; }
  .ce-quick-head button { font-size: 10px; }
  .ce-quick button { padding: 9px 12px; font-size: 12px; }
  .ce-label { margin-top: 20px; font-size: 10px; }
  .ce-task { gap: 10px; padding-bottom: 9px; }
  .ce-task-num { width: 28px; height: 28px; font-size: 11px; }
  .ce-task input { padding: 7px 0; font-size: 18px; }
  .ce-add { font-size: 13px; }
  .ce-attach { margin-top: 20px; font-size: 12px; }
  .ce-attach > div { gap: 7px; }
  .ce-icon-btn { width: 38px; height: 38px; border-radius: 999px; }
  .ce-icon-btn svg { width: 18px; height: 18px; }
  .ce-location-panel { padding: 18px 16px 16px; border-radius: 13px; }
  .ce-location-line { grid-template-columns: 20px 1fr; gap: 12px; }
  .ce-location-line:first-child::after { left: 7px; top: 20px; bottom: -20px; }
  .ce-location-dot { width: 16px; height: 16px; }
  .ce-location-line .ce-label { margin-bottom: 6px; font-size: 9px; letter-spacing: .08em; }
  .ce-location-line input { padding: 7px 0; font-size: 18px; }
  .ce-location-line .ce-dropoff-chips { margin-top: 11px; gap: 6px; }
  .ce-location-line .ce-dropoff-chips button { padding: 8px 11px; font-size: 12px; }
  .ce-fee-cards.is-explain > div { padding: 14px; }
  .ce-fee-cards.is-explain span { font-size: 15px; }
  .ce-fee-cards.is-explain small { margin-top: 5px; font-size: 12px; line-height: 1.45; }
  .ce-money { padding: 8px 0 9px; }
  .ce-money > span { font-size: 29px; }
  .ce-money input { font-size: 46px; }
  .ce-money small { font-size: 10px; }
  .ce-switch-row { padding: 15px; border-radius: 11px; }
  .ce-switch-row strong { font-size: 14px; }
  .ce-switch-row small { margin-top: 3px; font-size: 12px; line-height: 1.45; }
  .ce-toggle { width: 38px; height: 22px; }
  .ce-toggle i { width: 18px; height: 18px; }
  .ce-toggle.is-on i { transform: translateX(16px); }
  .ce-fee-head > span { font-size: 10px; }
  .ce-slider-scale { margin-top: 5px; font-size: 10px; }
  .ce-presets { gap: 6px; }
  .ce-presets button { padding: 13px 2px; font-size: 13px; }
  .ce-interest { gap: 5px; margin-top: 13px; font-size: 9px; }
  .ce-interest b { font-size: 10px; }
  .ce-actions { gap: 9px; margin-top: 24px; }
  .ce-back { padding: 14px 17px; font-size: 14px; }
  .ce-primary { padding: 16px; font-size: 15px; border-radius: 8px; }
  .ce-review-job { padding: 16px; }
  .ce-review-job > span { font-size: 9px; }
  .ce-review-job > div button { font-size: 11px; }
  .ce-review-job b { font-size: 18px; }
  .ce-review-job p { margin-top: 7px; font-size: 12px; }
  .ce-review-line { padding: 13px 15px; font-size: 14px; }
  .ce-review-line em { font-size: 8px; }
  .ce-review-total { padding: 15px; }
  .ce-review-total span { font-size: 14px; }
  .ce-review-total small { font-size: 10px; }
  .ce-review-total b { font-size: 31px; }
  .ce-ready { margin-top: 19px; gap: 9px; }
  .ce-ready > span { padding: 8px 12px; font-size: 9px; }
  .ce-ready p { font-size: 12px; line-height: 1.45; }
  .ce-pay { margin-top: 15px; }
  .ce-edit { padding: 13px; font-size: 13px; }
  .ce-error { font-size: 12px; }
  .ce-rail h1 { max-width: 100%; font-size: 30px; line-height: 1.08; letter-spacing: -.05em; }
  .ce-escrow strong, .ce-escrow p { font-size: 10px; line-height: 1.4; }
  /* Mobile: the marketing hero was pushing the form too far down. Keep only the slim brand bar. */
  .ce-rail-copy, .ce-escrow { display: none; }
  .ce-rail { padding: 14px 16px; border-radius: 0 0 18px 18px; }
  .ce-rail-top { align-items: center; }
  .ce-mobile-trust { display: flex; align-items: center; gap: 6px; margin: -8px 0 18px; color: #8a5a3d; font-size: 11px; font-weight: 700; line-height: 1.4; }
  .ce-mobile-trust svg { flex: none; color: #e46432; }
}
</style>