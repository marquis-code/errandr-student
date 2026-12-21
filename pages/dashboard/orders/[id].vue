<template>
  <div class="order-page min-h-screen w-full bg-transparent sm:bg-white pb-24 font-sans" v-if="order">
    <div class="w-full max-w-7xl mx-auto px-0 sm:px-4 pt-0 sm:pt-8">

      <!-- Status hero: one surface that says what is happening, coloured by state. -->
      <section class="hero" :class="heroTone">
        <div class="hero-top">
          <p class="hero-id">Order #{{ order._id?.slice(-8) }}</p>
          <div class="flex items-center gap-2">
            <OrderShareButton
              :order-id="order._id"
              :order-number="order.orderNumber"
              :recipient-name="order.recipientName"
            />
            <span class="hero-state">{{ heroLabel }}</span>
          </div>
        </div>

        <h1 class="hero-title">{{ heroTitle }}</h1>
        <p class="hero-sub">{{ heroSubtitle }}</p>

        <p v-if="isCancelled && refundNote" class="hero-refund">{{ refundNote }}</p>

        <div v-if="isCancelled" class="mt-4 flex flex-wrap items-center gap-2">
          <NuxtLink to="/vendors" class="inline-flex items-center gap-2 rounded-full bg-[#FF5C1A] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-all hover:bg-[#e6511a] active:scale-95">
            Browse stores
          </NuxtLink>
          <NuxtLink to="/errands/custom" class="inline-flex items-center gap-2 rounded-full border border-[#d8c7b8] bg-white/80 px-4 py-2 text-xs font-extrabold text-[#241a13] transition-all hover:border-[#FF5C1A] hover:text-[#c94a13] active:scale-95">
            Start another errand
          </NuxtLink>
        </div>

        <!-- Post-Delivery 1-Tap Modal Trigger (above the fold, no scrolling needed) -->
        <div v-if="order.status === 'delivered'" class="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-full bg-[#FF5C1A] hover:bg-[#e6511a] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-all active:scale-95"
            @click="showPostDeliveryModal = true"
          >
            <Sparkles class="h-3.5 w-3.5" />
            <span>{{ postDeliveryCtaLabel }}</span>
          </button>
        </div>

        <!-- Stepper lives inside the hero so status and progress never disagree. -->
        <ol v-if="!isCancelled" class="steps" :style="{ '--step-progress': stepProgress }">
          <li
            v-for="(step, idx) in orderSteps"
            :key="idx"
            class="step"
            :class="{ done: step._completed, current: step._current }"
            :aria-current="step._current ? 'step' : undefined"
          >
            <span class="step-dot">
              <Check v-if="step._completed" class="w-3 h-3" aria-hidden="true" />
              <Loader2 v-else-if="step._current" class="w-3 h-3 animate-spin" aria-hidden="true" />
              <span v-else class="step-num">{{ idx + 1 }}</span>
            </span>
            <span class="step-label">{{ step.label }}</span>
          </li>
        </ol>

        <!-- Phones: the dots are the map; one caption says where you are. -->
        <div v-if="!isCancelled" class="step-caption">
          <span class="step-caption-now">{{ currentStep?.label || 'Order' }}</span>
          <span class="step-caption-meta">Step {{ currentStepIndex + 1 }} of {{ orderSteps.length }}</span>
        </div>
      </section>

      <!-- Main Content -->
      <div class="space-y-5">

             <!-- PROMINENT SECURITY DELIVERY PIN (Always visible at the top of active orders) -->
             <div 
               v-if="order.deliveryPin && ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'in_transit', 'interception_in_progress'].includes(order.status) && !['awaiting_payment', 'awaiting_payment_confirmation', 'negotiating'].includes(order.status)" 
               class="relative overflow-hidden bg-gradient-to-br from-[#171310] via-gray-900 to-[#2A1810] text-white rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl border-2 border-[#FF5C1A]/50 mb-6 animate-fade-in"
             >
               <div class="absolute -right-16 -top-16 w-48 h-48 bg-[#FF5C1A]/20 rounded-full blur-3xl pointer-events-none"></div>

               <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                 <div class="space-y-1.5 flex-1">
                   <div class="inline-flex items-center gap-2 bg-[#FF5C1A] text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                     <ShieldCheck class="w-3.5 h-3.5" /> Security Verification PIN
                   </div>
                   <h3 class="keep-type text-xl md:text-2xl font-black tracking-tight text-white mt-1">
                     Give this 4-digit code to your Errand Ninja
                   </h3>
                   <p class="text-xs md:text-sm text-gray-300 font-medium max-w-lg leading-relaxed">
                     Your rider will ask for this code upon arrival with your {{ order.type === 'custom_errand' ? 'items' : 'order' }} to finalize and hand over delivery.
                   </p>
                 </div>

                 <!-- 4-Digit PIN Display -->
                 <div class="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                   <div class="flex items-center gap-2">
                     <div 
                       v-for="(digit, idx) in (order.deliveryPin || '0000').split('')" 
                       :key="idx" 
                       class="w-12 h-16 sm:w-14 sm:h-16 rounded-xl bg-black/70 border border-white/20 flex items-center justify-center text-3xl font-black text-[#FF5C1A] shadow-inner tracking-tight"
                     >
                       {{ digit }}
                     </div>
                   </div>

                   <div class="flex sm:flex-col gap-2 w-full sm:w-auto">
                     <button 
                       @click="copyVerificationCode" 
                       class="flex-1 sm:flex-initial px-4 py-2.5 bg-white/10 hover:bg-white/20 active:scale-95 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-white/10 shadow-sm"
                     >
                       <Copy class="w-3.5 h-3.5" />
                       <span>Copy Code</span>
                     </button>
                   </div>
                 </div>
               </div>
             </div>

             <!-- Status Communication Banners -->
             <div v-if="order.status !== 'pending' && order.status !== 'delivered' && order.status !== 'cancelled'" class="animate-fade-in">
                <!-- Vendor ready, no errander yet -->
                <div v-if="!order.errander && order.status === 'ready_for_pickup'" class="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm mb-4">
                  <div class="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
                    <AlertCircle class="w-5 h-5" />
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-amber-900">Food is hot and ready! 🍲</h4>
                    <p class="text-[13px] text-amber-800 mt-1 leading-relaxed">
                      The vendor is done preparing your order! We're just matching you with a rider to swing by and pick it up. It won't be long!
                    </p>
                  </div>
                </div>

                <!-- Errander assigned, vendor working or ready -->
                <div v-else-if="order.errander && (order.status === 'preparing' || order.status === 'ready_for_pickup')" class="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm mb-4">
                  <div class="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                    <Bike class="w-5 h-5" />
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-blue-900">Rider Assigned!</h4>
                    <p class="text-[13px] text-blue-800 mt-1 leading-relaxed">
                      <span v-if="order.status === 'ready_for_pickup'">Your order is ready! We're waiting for your rider, {{ order.errander.firstName || 'your errander' }}, to pick it up from the store.</span>
                      <span v-else>Your rider, {{ order.errander.firstName || 'your errander' }}, has been assigned and is heading to the store while your order is being prepared.</span>
                    </p>
                  </div>
                </div>

                <!-- Errander picked up (in transit) -->
                <div v-else-if="order.status === 'in_transit'" class="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm mb-4">
                  <div class="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                    <Check class="w-5 h-5" />
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-emerald-900">Order Picked Up!</h4>
                    <p class="text-[13px] text-emerald-800 mt-1 leading-relaxed">
                      Your Errand Ninja has successfully picked up your order and is currently on their way to deliver it to you. Keep an eye out!
                    </p>
                  </div>
                </div>

                <!-- Interception Pending (hand-off requested) -->
                <div v-else-if="order.status === 'interception_pending'" class="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm mb-4">
                  <div class="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                    🤝
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-purple-900">Package Hand-off In Progress</h4>
                    <p class="text-[13px] text-purple-800 mt-1 leading-relaxed">
                      Your Errand Ninja has arrived at a hand-off point<span v-if="order.interception?.point"> ({{ order.interception.point }})</span> and is waiting for a second rider to continue the delivery to you.
                    </p>
                  </div>
                </div>

                <!-- Interception In Progress (second errander accepted) -->
                <div v-else-if="order.status === 'interception_in_progress'" class="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm mb-4">
                  <div class="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                    <Bike class="w-5 h-5" />
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-indigo-900">New Rider On The Way!</h4>
                    <p class="text-[13px] text-indigo-800 mt-1 leading-relaxed">
                      Your package has been handed off to a new rider who is now on the way to deliver it to you. Almost there!
                    </p>
                  </div>
                </div>
             </div>



             <OrderTimeline
                v-if="order?.timeline?.length"
                :timeline="order.timeline"
                :summary="order.timelineSummary"
                class="mb-4"
             />

             <!-- RESUME NEGOTIATION -->
             <div v-if="order.status === 'negotiating'" class="p-4 rounded-2xl border border-gray-50 flex flex-col items-center text-center">
                <div class="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center mb-4">
                   <Zap class="w-6 h-6 text-[#FF5C1A]" />
                </div>
                <h3 class="text-lg font-bold text-gray-900 tracking-tight mb-1">Active Negotiation</h3>
                <p class="text-gray-400 text-sm max-w-sm mb-5">You are currently negotiating the delivery fee with a rider. Don't leave them waiting!</p>

                <button @click="router.push({ path: '/negotiation', query: { orderIds: order._id } })" class="w-full max-w-sm bg-[#FF5C1A] text-white font-bold px-5 h-12 rounded-xl hover:bg-[#e6511a] transition-colors shadow-sm flex items-center justify-center gap-2">
                   Resume Negotiation <ArrowRight class="w-4 h-4" />
                </button>
             </div>

             <!-- PENDING NEGOTIATION -->
             <div v-if="order.type === 'custom_errand' && order.status === 'pending'" class="p-4 rounded-2xl border border-gray-50 flex flex-col items-center text-center">
                <div class="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center mb-4">
                   <Bike class="w-6 h-6 text-white" />
                </div>
                <h3 class="text-lg font-bold text-gray-900 tracking-tight mb-1">Searching for a Rider</h3>
                <p class="text-gray-400 text-sm max-w-sm mb-5">Your errand is broadcasted to nearby riders. Increase the fee to make your request more attractive.</p>

                <div class="w-full max-w-sm flex gap-2">
                   <div class="relative flex-1">
                     <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₦</span>
                     <input v-model="formattedNewFee" type="text" @input="handleFeeInput" class="w-full pl-7 pr-3 py-2.5 rounded-lg border border-gray-25 outline-none font-bold text-gray-900 text-sm focus:border-[#FF5C1A] transition-colors" placeholder="New fee amount" />
                   </div>
                   <button @click="increaseFee" :disabled="isIncreasingFee || newFee <= order.deliveryFee" class="bg-[#FF5C1A] text-white font-bold px-5 py-2.5 rounded-lg hover:bg-[#e6511a] transition-colors disabled:opacity-40 shrink-0 text-sm">
                      {{ isIncreasingFee ? 'Updating...' : 'Boost Fee' }}
                   </button>
                </div>

                <!-- Who is looking at this request -->
                <div v-if="(order.viewers && order.viewers.length > 0) || viewersCount > 0" class="w-full mt-6 border-t border-gray-100 pt-5 text-left">
                   <div class="mb-3 flex items-center justify-between">
                      <div class="flex items-center gap-2">
                         <span class="relative flex h-2 w-2">
                            <span v-if="viewersCount > 0" class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                            <span class="relative inline-flex h-2 w-2 rounded-full" :class="viewersCount > 0 ? 'bg-emerald-500' : 'bg-gray-300'"></span>
                         </span>
                         <p class="text-xs font-bold tracking-tight text-gray-900">
                            {{ viewerTotal }} rider{{ viewerTotal > 1 ? 's' : '' }}
                            {{ viewersCount > 0 ? 'looking now' : 'viewed this request' }}
                         </p>
                      </div>
                      <span v-if="viewersCount > 0" class="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                         live
                      </span>
                   </div>

                   <div class="flex flex-wrap gap-2">
                      <div
                         v-for="viewer in order.viewers"
                         :key="viewer._id"
                         class="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50/60 py-1.5 pl-1.5 pr-3"
                      >
                         <div class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[10px] font-bold uppercase text-gray-500 ring-1 ring-gray-100">
                            <img v-if="viewer.errander?.avatar" :src="viewer.errander.avatar" class="h-full w-full object-cover" />
                            <span v-else>{{ (viewer.errander?.firstName?.[0] || 'R') }}{{ viewer.errander?.lastName?.[0] || '' }}</span>
                         </div>
                         <div class="min-w-0">
                            <p class="truncate text-xs font-bold leading-tight text-gray-900">
                               {{ viewer.errander?.firstName || 'Rider' }} {{ viewer.errander?.lastName || '' }}
                            </p>
                            <p class="text-[10px] leading-tight text-gray-400">
                               {{ viewerTime(viewer.timestamp) }}
                            </p>
                         </div>
                      </div>
                   </div>

                   <p v-if="!order.viewers?.length && viewersCount > 0" class="text-[11px] text-gray-400">
                      Riders are viewing your request right now.
                   </p>
                </div>

                <!-- Bids -->
                <div v-if="pendingBids.length > 0" class="w-full mt-6 pt-5 border-t border-gray-100 text-left">
                   <h4 class="text-[11px] font-bold text-gray-900 mb-3 uppercase flex items-center gap-1.5">
                     <Zap class="w-3.5 h-3.5 text-[#FF5C1A]" /> Received Offers
                   </h4>
                   <div class="space-y-2">
                      <div v-for="bid in pendingBids" :key="bid._id" class="p-3 rounded-xl border border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3">
                         <div class="flex items-center gap-3 w-full sm:w-auto">
                            <div class="w-9 h-9 rounded-full bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                               <img v-if="bid.errander?.avatar" :src="bid.errander.avatar" class="w-full h-full object-cover" />
                               <User v-else class="w-4 h-4 text-gray-400" />
                            </div>
                            <div>
                               <p class="text-sm font-bold text-gray-900">{{ bid.errander?.firstName || 'Rider' }} {{ bid.errander?.lastName || '' }}</p>
                               <p class="text-[#FF5C1A] text-sm font-bold">Offer: ₦{{ bid.amount?.toLocaleString() }}</p>
                            </div>
                         </div>
                         <button @click="promptAcceptBid(bid._id, bid)" :disabled="isAcceptingBid === bid._id" class="w-full sm:w-auto px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-bold hover:bg-black transition-colors disabled:opacity-50">
                            {{ isAcceptingBid === bid._id ? 'Accepting...' : 'Accept Offer' }}
                         </button>
                      </div>
                   </div>
                </div>
             </div>

                         <!-- Render failure -->
            <div v-if="pageError" class="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <p class="text-sm font-bold text-rose-900">This order could not be displayed</p>
              <p class="mt-1 text-xs text-rose-700">
                Something went wrong drawing this page. The order itself is safe — open the orders
                list or contact support and quote the order number.
              </p>
              <p class="mt-2 rounded-lg bg-white/70 p-2 font-mono text-[10px] text-rose-800 break-words">{{ pageError }}</p>
            </div>

<!-- AWAITING PAYMENT -->
             <div v-if="showPaymentCard" class="p-4 rounded-2xl bg-gray-900 text-white flex flex-col items-center text-center">
                <div class="w-12 h-12 rounded-xl bg-[#FF5C1A] flex items-center justify-center mb-4">
                   <Check class="w-6 h-6 text-white" />
                </div>
                <h3 class="keep-type text-lg font-bold tracking-tight mb-1 text-white">{{ order.status === 'awaiting_payment' ? 'Rider Accepted' : 'Payment still due' }}</h3>

                  <p class="text-gray-400 text-sm max-w-sm mb-5">{{ order.status === 'awaiting_payment' ? 'Secure the rider by paying the escrow fee. This covers their labor and our platform convenience fee.' : 'The errand is already in progress but unpaid. Settle the bill so the rider is paid for the work.' }}</p>
                  <div class="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
                    <button @click="payForErrand" :disabled="isInitializingPayment || isPayingWithWallet" class="w-full sm:flex-1 h-12 bg-[#FF5C1A] text-white font-bold px-4 rounded-lg hover:bg-[#e6511a] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm shrink-0">
                       <Zap v-if="!isInitializingPayment" class="w-3.5 h-3.5" />
                       {{ isInitializingPayment ? 'Processing...' : 'Pay with Paystack' }}
                    </button>
                    <button 
                      @click="payForErrandWithWallet" 
                      :disabled="isInitializingPayment || isPayingWithWallet"
                      class="w-full sm:flex-1 h-12 bg-white text-gray-900 border border-gray-25 font-bold px-4 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 flex items-center justify-between text-sm relative group shadow-sm shrink-0"
                    >
                      <div class="flex flex-col items-start text-left">
                         <span class="font-bold flex items-center gap-1.5 leading-none mt-1">Wallet</span>
                         <span class="text-[10px] font-medium text-gray-500 mt-0.5 uppercase  leading-none">₦{{ walletBalance?.toLocaleString() || balance?.toLocaleString() || '0' }}</span>
                      </div>
                      <ArrowRight class="w-4 h-4 text-gray-400 group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                  </div>
             </div>

             <!-- RECONCILIATION & SAFETY BUFFER STATUS -->
             <div v-if="order.reconciliationStatus && order.reconciliationStatus !== 'not_applicable'" class="mb-4">
                <!-- Submitted: Needs review -->
                <div v-if="order.reconciliationStatus === 'submitted'" class="p-5 rounded-2xl bg-blue-50/90 border border-blue-200 space-y-3">
                  <div class="flex items-start gap-3">
                    <div class="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 text-lg shrink-0">
                      🧾
                    </div>
                    <div class="flex-1">
                      <h4 class="text-sm font-bold text-blue-950 flex justify-between items-center">
                        Actual Receipt Review
                        <span class="text-[10px] font-bold bg-blue-200 text-blue-900 px-2 py-0.5 rounded-full">
                          Awaiting Confirmation
                        </span>
                      </h4>
                      <p class="text-sm text-blue-800 mt-1">
                        Your Ninja reported spending <strong>₦{{ order.actualItemCost?.toLocaleString() }}</strong> at the vendor.
                      </p>

                      <!-- Buffer coverage feedback -->
                      <div v-if="order.actualItemCost > ((order.customDetails?.estimatedItemCost || 0) + (order.customDetails?.itemCostBuffer || 0))" class="mt-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 font-medium">
                        <p class="font-bold">⚠️ Price is higher than estimate + buffer</p>
                        <p class="mt-0.5">Please approve to authorize the small difference so the rider can deliver immediately.</p>
                      </div>
                      <div v-else-if="order.actualItemCost > (order.customDetails?.estimatedItemCost || 0)" class="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 font-medium">
                        <p class="font-bold text-emerald-950">🛡️ Fully Covered by Safety Buffer</p>
                        <p class="mt-0.5">The item cost was slightly higher than your estimate, but is completely covered by your ₦{{ order.customDetails?.itemCostBuffer?.toLocaleString() }} buffer! No extra payment required.</p>
                      </div>
                      <div v-if="order.refundAmount > 0" class="mt-2 p-2.5 bg-emerald-100/70 border border-emerald-300 rounded-lg text-xs text-emerald-900 font-bold flex items-center justify-between">
                        <span>💵 Unused change to be refunded to your wallet:</span>
                        <span class="text-sm font-black text-emerald-700">₦{{ order.refundAmount?.toLocaleString() }}</span>
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button 
                      @click="approveReconciliation"
                      :disabled="isApprovingReconciliation"
                      class="flex-1 py-3 bg-[#FF5C1A] text-white rounded-xl text-sm font-bold hover:bg-[#E04B12] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Loader2 v-if="isApprovingReconciliation" class="w-4 h-4 animate-spin" />
                      <span v-else>👍 Confirm & Proceed</span>
                    </button>
                  </div>
                </div>

                <!-- Approved -->
                <div v-else-if="order.reconciliationStatus === 'approved'" class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 font-bold">
                      ✓
                    </div>
                    <div>
                      <p class="text-xs text-emerald-700 font-medium uppercase tracking-wider">Purchase Reconciled</p>
                      <p class="text-sm font-bold text-emerald-950">Receipt: ₦{{ order.actualItemCost?.toLocaleString() }}</p>
                    </div>
                  </div>
                  <span v-if="order.refundAmount > 0" class="text-xs font-bold bg-emerald-200 text-emerald-900 px-2.5 py-1 rounded-full">
                    Refunded ₦{{ order.refundAmount?.toLocaleString() }}
                  </span>
                </div>
             </div>

             <!--
               Bento cluster: every card below is a natural-height block inside a
               CSS multi-column flow. The browser packs each one into whichever
               column is currently shortest, so if a card is missing (e.g. no
               rider assigned yet) nothing is left hollow underneath it — the
               next card simply slots into the gap. This is what closes the
               dead space from the old fixed 7/5 split.
             -->
             <div class="columns-1 sm:columns-2 gap-4 [&>*]:mb-4 [&>*]:break-inside-avoid">

                <!-- Delivery Address -->
                <div class="p-5 rounded-2xl bg-gray-900 text-white">
                   <div class="flex items-center gap-2 mb-4">
                      <MapPin class="w-4 h-4 text-[#FF5C1A]" />
                      <h4 class="keep-type text-[11px] font-bold text-white/50 uppercase ">Delivery Address</h4>
                   </div>
                   <h3 class="keep-type text-base font-bold leading-snug mb-4 text-white" style="color:#fff">{{ order.deliveryAddress || 'Campus Residency' }}</h3>

                   <div v-if="order.deliveryStops?.length > 1" class="mb-4 space-y-1.5 border-t border-white/10 pt-3">
                      <p class="text-[9px] font-bold uppercase tracking-[0.08em] text-white/40">Drop-offs ({{ order.deliveryStops.length }})</p>
                      <div
                        v-for="stop in order.deliveryStops"
                        :key="stop.vendorId + '-' + stop.stopNumber"
                        class="flex items-center gap-2 text-[11px]"
                      >
                        <span class="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-white/10 text-[9px] font-bold text-white/70">
                          {{ stop.stopNumber }}
                        </span>
                        <span class="min-w-0 flex-1 truncate font-semibold text-white">
                          {{ stop.address || (stop.locationLabel + (stop.room ? ' · ' + stop.room : '')) }}
                        </span>
                        <span class="min-w-0 flex-1 truncate text-white/50">{{ stopVendorName(stop.vendorId) }}</span>
                        <span class="shrink-0 text-[10px] font-bold" :class="stop.deliveredAt ? 'text-emerald-300' : 'text-white/30'">
                          {{ stop.deliveredAt ? 'Delivered' : 'Pending' }}
                        </span>
                      </div>
                   </div>

                   <div v-if="riderEnRoute" class="inline-flex items-center gap-2">
                      <div class="relative flex h-1.5 w-1.5">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                      </div>
                      <span class="text-[10px] font-bold  uppercase text-emerald-400">Live Tracking Active</span>
                   </div>
                </div>

                <!-- Errandr Tracking (Live Location) -->
                <div v-if="riderEnRoute" class="bg-gray-50 rounded-2xl border border-gray-50 overflow-hidden relative group h-[300px]">
                   <MapboxMap 
                      v-if="mapboxToken" 
                      :order="order"
                      :mapbox-token="mapboxToken" 
                      :errander-location="erranderLocation" 
                   />
                   <div v-else class="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                      <Loader2 class="w-8 h-8 animate-spin text-gray-400 mb-2" />
                      <p class="text-sm font-bold text-gray-400">Loading map...</p>
                   </div>
                </div>

                <!-- Verification Code -->
                <div v-if="riderEnRoute" class="p-5 rounded-2xl border border-gray-50 flex flex-col">
                   <div class="flex items-center justify-between mb-5">
                      <div class="flex items-center gap-2">
                         <ShieldCheck class="w-4 h-4 text-emerald-600" />
                         <h4 class="text-[11px] font-bold text-gray-700 uppercase ">Verification Code</h4>
                      </div>
                      <button @click="copyVerificationCode" class="text-gray-400 hover:text-gray-900 transition-colors" title="Copy Code">
                         <Copy class="w-4 h-4" />
                      </button>
                   </div>
                   <div class="flex items-center justify-center gap-2 mb-4">
                      <div v-for="(digit, idx) in (order.deliveryPin || '0000').split('')" :key="idx" class="w-10 h-12 rounded-lg bg-gray-900 flex items-center justify-center text-lg font-bold text-white">
                        {{ digit }}
                      </div>
                   </div>
                   <p class="text-[10px] font-bold text-gray-400 text-center uppercase tracking-wide">Present code upon delivery</p>
                </div>

                <!-- Rider -->
                <div v-if="order.status !== 'pending' && order.status !== 'awaiting_payment' && order.errander" class="p-5 rounded-2xl border border-gray-50 flex flex-col justify-between">
                   <div class="flex items-center justify-between mb-4">
                      <h4 class="text-[11px] font-bold text-gray-400 uppercase ">Your Rider</h4>
                      <div class="inline-flex items-center gap-1 text-blue-600 text-[10px] font-bold">
                         <Check class="w-3 h-3" /> Verified
                      </div>
                   </div>
                   <div class="flex items-center gap-3 mb-4">
                      <div class="w-11 h-11 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center text-gray-500 font-bold text-sm shrink-0">
                         <img v-if="order.errander.avatar" :src="order.errander.avatar" class="w-full h-full object-cover" />
                         <span v-else>{{ order.errander.firstName?.[0] }}{{ order.errander.lastName?.[0] }}</span>
                      </div>
                      <h3 class="text-base font-bold text-gray-900">{{ order.errander.firstName }} {{ order.errander.lastName }}</h3>
                   </div>
                   <div class="flex flex-col gap-2">
                      <div class="flex gap-2">
                        <a :href="`tel:${order.errander.phone}`" class="flex-1 py-2.5 rounded-lg border border-gray-25 text-gray-700 text-sm font-bold text-center hover:bg-gray-50 transition-colors">
                          Call
                        </a>
                        <a v-if="order.errander.phone" :href="getWhatsAppLink(order.errander.phone, 'rider')" target="_blank" class="flex-1 py-2.5 rounded-lg bg-[#25D366]/10 text-[#25D366] text-sm font-bold text-center hover:bg-[#25D366]/20 transition-colors flex justify-center items-center gap-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413z" />
                          </svg>
                          WhatsApp
                        </a>
                      </div>
                      <button @click="openChat(String(order.errander?.user?._id || order.errander?.user || order.errander._id), (order.errander?.user?.firstName || order.errander?.firstName) + ' (Rider)', order.errander?.user?.avatar)" class="flex-1 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-bold text-center hover:bg-black transition-colors flex items-center justify-center gap-1.5">
                        <MessageSquare class="w-3.5 h-3.5" /> In-App Message
                      </button>
                   </div>
                </div>

                <!-- Second Rider (Interception) -->
                <div v-if="order.interception?.secondErrander && (order.status === 'interception_in_progress' || order.interception?.status === 'accepted' || order.interception?.status === 'completed')" class="p-5 rounded-2xl border border-purple-200 bg-purple-50/30 flex flex-col justify-between">
                   <div class="flex items-center justify-between mb-4">
                      <h4 class="text-[11px] font-bold text-purple-500 uppercase ">Second Rider (Hand-off)</h4>
                      <div class="inline-flex items-center gap-1 text-purple-600 text-[10px] font-bold">
                         🤝 Active
                      </div>
                   </div>
                   <div class="flex items-center gap-3 mb-4">
                      <div class="w-11 h-11 rounded-full bg-purple-100 overflow-hidden flex items-center justify-center text-purple-600 font-bold text-sm shrink-0">
                         <img v-if="order.interception.secondErrander.avatar" :src="order.interception.secondErrander.avatar" class="w-full h-full object-cover" />
                         <span v-else>{{ order.interception.secondErrander.firstName?.[0] }}{{ order.interception.secondErrander.lastName?.[0] }}</span>
                      </div>
                      <div>
                        <h3 class="text-base font-bold text-gray-900">{{ order.interception.secondErrander.firstName }} {{ order.interception.secondErrander.lastName }}</h3>
                        <p class="text-[10px] text-purple-600 font-medium">Completing your delivery</p>
                      </div>
                   </div>
                   <div class="flex gap-2">
                     <a :href="`tel:${order.interception.secondErrander.phone}`" class="flex-1 py-2.5 rounded-lg border border-purple-200 text-purple-700 text-sm font-bold text-center hover:bg-purple-50 transition-colors">
                       Call
                     </a>
                     <a v-if="order.interception.secondErrander.phone" :href="getWhatsAppLink(order.interception.secondErrander.phone, 'rider')" target="_blank" class="flex-1 py-2.5 rounded-lg bg-[#25D366]/10 text-[#25D366] text-sm font-bold text-center hover:bg-[#25D366]/20 transition-colors flex justify-center items-center gap-1.5">
                       <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                         <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413z" />
                       </svg>
                       WhatsApp
                     </a>
                   </div>
                </div>
                <!-- Vendor -->
                <div v-if="order.status !== 'pending' && order.status !== 'awaiting_payment' && order.type !== 'custom_errand' && order.vendor" class="p-5 rounded-2xl border border-gray-50 flex flex-col justify-between">
                   <div class="flex items-center justify-between mb-4">
                      <h4 class="text-[11px] font-bold text-gray-400 uppercase ">The Vendor</h4>
                      <div class="inline-flex items-center gap-1 text-[#FF5C1A] text-[10px] font-bold">
                         <ShieldCheck class="w-3 h-3" /> Verified Partner
                      </div>
                   </div>
                   <div class="flex items-center gap-3 mb-4">
                      <div class="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden shrink-0">
                         <video v-if="order.vendor?.logo && order.vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i)" :src="order.vendor.logo" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                         <img v-else-if="order.vendor?.logo" :src="order.vendor.logo" class="w-full h-full object-cover" />
                         <Store v-else class="w-5 h-5" />
                      </div>
                      <h3 class="text-base font-bold text-gray-900">{{ order.vendor?.storeName || 'Vendor' }}</h3>
                   </div>
                   <div class="flex flex-col gap-2">
                     <div v-if="vendorPhone" class="flex gap-2">
                       <a :href="`tel:${vendorPhone}`" class="flex-1 py-2.5 rounded-lg border border-gray-25 text-gray-700 text-sm font-bold text-center hover:bg-gray-50 transition-colors">
                         Call
                       </a>
                       <a :href="getWhatsAppLink(vendorPhone, 'vendor')" target="_blank" class="flex-1 py-2.5 rounded-lg bg-[#25D366]/10 text-[#25D366] text-sm font-bold text-center hover:bg-[#25D366]/20 transition-colors flex justify-center items-center gap-1.5">
                         <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                           <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413z" />
                         </svg>
                         WhatsApp
                       </a>
                     </div>
                     <button @click="openChat((order.vendor?.owner?._id || order.vendor?.owner || '') + ',' + (order.vendor?._id || ''), order.vendor?.storeName || 'Vendor', order.vendor?.logo)" class="w-full py-2.5 rounded-lg bg-gray-900 text-white text-sm font-bold text-center hover:bg-black transition-colors flex items-center justify-center gap-1.5">
                       <MessageSquare class="w-3.5 h-3.5" /> In-App Message Store
                     </button>
                   </div>
                </div>

                <!-- Receipt Summary -->
                <div v-if="order.type !== 'custom_errand'" class="p-5 rounded-2xl border border-gray-50">
                   <div class="flex items-center justify-between gap-2 mb-4">
                     <h4 class="text-[11px] font-bold text-gray-400 uppercase flex items-center gap-1.5">
                       <Utensils class="w-3.5 h-3.5" /> Receipt Summary
                     </h4>
                     <span v-if="order.packs?.length > 0" class="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                       {{ order.packs.length }} {{ order.packs.length === 1 ? 'Pack' : 'Packs' }}
                     </span>
                   </div>

                   <div class="space-y-4">
                     <div
                       v-for="(section, sIdx) in receiptSections"
                       :key="section.key"
                       :class="section.isPack ? 'p-3.5 rounded-xl bg-gray-50/70 border border-gray-100 space-y-3' : 'space-y-3'"
                     >
                       <div v-if="section.isPack" class="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/70">
                         <div class="flex items-center gap-2 min-w-0 flex-wrap">
                           <span class="px-2 py-0.5 rounded-md bg-gray-900 text-white text-[10px] font-bold shrink-0">
                             Pack {{ section.number }}
                           </span>
                           <span v-if="section.packLabel" class="text-xs font-semibold text-gray-700 truncate">
                             {{ section.packLabel }}
                           </span>
                           <span v-if="section.storeName" class="text-[10px] font-semibold text-[#FF5C1A] bg-orange-50 px-1.5 py-0.5 rounded truncate">
                             {{ section.storeName }}
                           </span>
                         </div>
                         <span class="text-xs font-bold text-gray-900 shrink-0">
                           ₦{{ section.total.toLocaleString() }}
                         </span>
                       </div>

                       <div v-for="(item, iIdx) in section.items" :key="item._id || `${section.key}-${item.product || iIdx}`" class="flex items-start justify-between gap-3">
                         <div class="flex items-start gap-2.5 min-w-0">
                           <div class="w-9 h-9 rounded-lg bg-white border border-gray-100 overflow-hidden shrink-0 relative">
                             <img v-if="item.image" :src="item.image" class="w-full h-full object-cover" />
                             <div v-else class="w-full h-full bg-gray-100 flex items-center justify-center"><Utensils class="w-4 h-4 text-gray-300" /></div>
                           </div>
                           <div class="min-w-0">
                              <h5 v-if="item.status === 'substituted'" class="text-sm font-bold text-gray-900 flex flex-col gap-1">
                                <div class="flex items-center gap-2 flex-wrap">
                                  <span class="text-gray-400 line-through">{{ item.substitutedWith?.originalName }}</span>
                                  <span class="text-[10px] text-gray-400">➔</span>
                                  <span class="text-blue-600 font-bold">{{ item.name }}</span>
                                  <span class="px-1.5 py-0.5 rounded text-[8px] font-bold bg-blue-100 text-blue-600">Substituted</span>
                                </div>
                              </h5>
                              <h5 v-else class="text-sm font-bold text-gray-900 line-clamp-1 flex items-center gap-2">
                                {{ item.name }}
                                <span v-if="item.status === 'pending_substitute'" class="px-1.5 py-0.5 rounded text-[8px] font-bold bg-amber-100 text-amber-600">Substitute Pending</span>
                              </h5>
                              <p class="text-[11px] text-gray-400 mt-0.5">Qty: <span class="text-gray-700 font-bold">{{ item.quantity }}</span></p>
                              <div v-if="item.customizations?.length" class="mt-1 space-y-0.5 pl-2 border-l-2 border-gray-200">
                                <p v-for="(c, cIdx) in getGroupedCustomizations(item.customizations)" :key="cIdx" class="text-[10px] font-medium text-gray-500">
                                  + {{ c.quantity > 1 ? `${c.quantity}x ` : '' }}{{ formatCustomizationLabel(c) }}
                                  <span v-if="c.price > 0" class="text-gray-400">(+₦{{ c.price.toLocaleString() }})</span>
                                </p>
                              </div>

                              <button v-if="item.status === 'pending_substitute'" @click="resumeSubstitute(item)" class="mt-2 text-[10px] font-bold bg-[#FF5C1A] text-white px-2 py-1 rounded shadow-sm hover:bg-[#E04D12] active:scale-95 transition-all w-fit block">
                                Review Substitute Option
                              </button>

                              <div v-if="item.status === 'substituted' && item.substitutedWith?.note" class="mt-1.5 bg-amber-50 rounded p-1.5 border border-amber-100">
                                <p class="text-[10px] text-amber-700">"{{ item.substitutedWith.note }}"</p>
                              </div>
                           </div>
                         </div>
                         <p class="text-sm font-bold text-gray-900 shrink-0">₦{{ getReceiptItemLineTotal(item).toLocaleString() }}</p>
                       </div>

                       <div v-if="section.isPack" class="pt-2.5 mt-1 border-t border-gray-200/70 space-y-1 text-xs">
                         <div class="flex items-center justify-between text-gray-500">
                           <span>
                             Pack Fee
                             <span v-if="section.packTypeLabel" class="text-gray-400">({{ section.packTypeLabel }})</span>
                           </span>
                           <span class="font-semibold text-gray-900">
                             {{ section.packFee > 0 ? `₦${section.packFee.toLocaleString()}` : '₦0' }}
                           </span>
                         </div>
                         <div class="flex items-center justify-between text-gray-700 font-bold">
                           <span>Pack {{ section.number }} Total</span>
                           <span>₦{{ (section.total + section.packFee).toLocaleString() }}</span>
                         </div>
                       </div>
                     </div>
                   </div>

                   <div class="mt-4 pt-4 border-t border-gray-100 space-y-2">
                     <div class="flex justify-between text-sm">
                       <span class="text-gray-400">Subtotal</span>
                       <span class="text-gray-900 font-bold">₦{{ order.subtotal?.toLocaleString() }}</span>
                     </div>
                     <!-- Items refunded after the order was placed. Without this line the listed
                          items add up to more than the subtotal and the bill looks wrong. -->
                     <div v-if="order.refundedItemsTotal > 0" class="flex justify-between text-sm">
                       <span class="flex items-center gap-1.5 text-emerald-700">
                         <Undo2 class="h-3.5 w-3.5" /> Refunded for out of stock items
                       </span>
                       <span class="font-bold text-emerald-700">−₦{{ order.refundedItemsTotal?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.deliveryFee" class="flex justify-between text-sm">
                       <span class="text-gray-400">Delivery Fee</span>
                       <span class="text-gray-900 font-bold">₦{{ order.deliveryFee?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.serviceFee" class="flex justify-between text-sm">
                       <span class="text-gray-400">Service Fee</span>
                       <span class="text-gray-900 font-bold">₦{{ order.serviceFee?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.packagingFee || expectedPacksTotal > 0" class="flex justify-between text-sm gap-2">
                       <span class="text-gray-400">
                         Packaging Fee
                         <span v-if="order.packs?.length > 1" class="text-xs text-gray-400">({{ order.packs.length }} packs)</span>
                       </span>
                       <span class="text-gray-900 font-bold text-right">
                         ₦{{ (order.packagingFee || 0).toLocaleString() }}
                         <span v-if="expectedPacksTotal > (order.packagingFee || 0)" class="block text-[10px] font-medium text-amber-600">
                           ₦{{ (order.packagingFee || 0).toLocaleString() }} billed at checkout (pack fee rate: ₦{{ expectedPacksTotal.toLocaleString() }})
                         </span>
                       </span>
                     </div>
                     <div v-if="order.platformProcessingFee" class="flex justify-between text-sm">
                       <span class="text-gray-400">Processing Fee</span>
                       <span class="text-gray-900 font-bold">₦{{ order.platformProcessingFee?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.discount && order.discount > 0" class="flex justify-between text-sm">
                       <span class="text-emerald-600">Discount</span>
                       <span class="text-emerald-600 font-bold">-₦{{ order.discount?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.promoDiscount && order.promoDiscount > 0" class="flex justify-between text-sm">
                       <span class="text-emerald-600">Promo Discount</span>
                       <span class="text-emerald-600 font-bold">-₦{{ order.promoDiscount?.toLocaleString() }}</span>
                     </div>
                   </div>

                   <div class="mt-4 p-3.5 rounded-xl bg-[#FF5C1A] text-white flex justify-between items-center">
                     <span class="text-[10px] font-bold text-white/80  uppercase">Grand Total</span>
                     <span class="text-lg font-bold">₦{{ order.total?.toLocaleString() }}</span>
                   </div>
                </div>

                <!-- Errand Details -->
                <div v-if="order.type === 'custom_errand'" class="p-5 rounded-2xl border border-gray-50">
                   <h4 class="text-[11px] font-bold text-gray-400 mb-4  uppercase flex items-center gap-1.5">
                     <ClipboardList class="w-3.5 h-3.5" /> Errand Details
                   </h4>
                   <div class="space-y-3">
                     <div class="p-3 bg-gray-50 rounded-lg text-gray-700 text-sm whitespace-pre-line">
                       {{ errandDescription }}
                     </div>
                     <div v-if="errandFrom" class="flex items-start gap-2 text-sm">
                       <span class="shrink-0 text-gray-400">From</span>
                       <span class="text-gray-900 font-semibold text-right w-full">{{ errandFrom }}</span>
                     </div>
                     <div v-if="errandTo" class="flex items-start gap-2 text-sm">
                       <span class="shrink-0 text-gray-400">To</span>
                       <span class="text-gray-900 font-semibold text-right w-full">{{ errandTo }}</span>
                     </div>

                     <div class="flex justify-between items-center pt-1">
                       <span class="text-gray-400 text-sm">Urgency</span>
                       <span class="px-2 py-0.5 rounded border border-gray-25 text-gray-700 font-bold capitalize text-[11px]">{{ errandUrgency }}</span>
                     </div>
                     <div v-if="errandItemCost" class="flex justify-between items-center">
                       <span class="text-gray-400 text-sm">Est. Item Cost</span>
                       <span class="text-gray-900 font-bold text-sm">₦{{ errandItemCost?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.customDetails?.itemCostBuffer" class="flex justify-between items-center">
                       <span class="text-gray-400 text-sm">Safety Buffer</span>
                       <span class="text-gray-900 font-bold text-sm">₦{{ order.customDetails.itemCostBuffer?.toLocaleString() }}</span>
                     </div>
                     <div class="flex justify-between items-center">
                       <span class="text-gray-400 text-sm">Rider Fee</span>
                       <span class="text-gray-900 font-bold text-sm">₦{{ order.deliveryFee?.toLocaleString() }}</span>
                     </div>
                     <div v-if="order.serviceFee && order.serviceFee > 0" class="flex justify-between items-center">
                       <span class="text-gray-400 text-sm">Service Fee</span>
                       <span class="text-gray-900 font-bold text-sm">₦{{ (order.serviceFee || 0)?.toLocaleString() }}</span>
                     </div>
                     <!-- <div class="flex justify-between items-center pb-3 border-b border-gray-100">
                       <span class="text-gray-400 text-sm">Transfer Fee</span>
                       <span class="text-gray-900 font-bold text-sm">₦{{ Math.max(0, Math.round(order.total - order.subtotal - (order.customDetails?.itemCostBuffer || 0) - order.deliveryFee - (order.serviceFee || 0)))?.toLocaleString() }}</span>
                     </div> -->
                   </div>

                   <div class="mt-4 p-3.5 rounded-xl bg-[#FF5C1A] text-white flex justify-between items-center">
                     <span class="text-[10px] font-bold text-white/80  uppercase">Total Escrow</span>
                     <span class="text-lg font-bold">₦{{ order.total?.toLocaleString() }}</span>
                   </div>
                </div>

                <!-- Rider Account Details removed -->

                <!-- Proof of Items Photo -->
                <div v-if="order.type === 'custom_errand' && order.itemsPhoto" class="p-5 rounded-2xl border border-gray-50 flex flex-col items-center">
                   <h4 class="text-[11px] font-bold text-gray-400 mb-4  uppercase flex items-center gap-1.5 w-full">
                     <Camera class="w-3.5 h-3.5" /> What was purchased
                   </h4>
                   <div class="w-full h-48 rounded-xl overflow-hidden bg-gray-50 border border-gray-50 mb-3 cursor-pointer" @click="openPhoto(order.itemsPhoto)">
                     <img :src="order.itemsPhoto" class="w-full h-full object-cover hover:scale-105 transition-transform" />
                   </div>
                   <p class="text-sm text-gray-500 text-center">Your Ninja photographed the items before pickup. Compare this with what you requested above.</p>
                </div>

                <!-- Cancel before pickup -->
                <button
                  v-if="canCancelOrder"
                  type="button"
                  class="w-full flex items-center justify-between p-4 rounded-2xl border border-rose-100 bg-rose-50/50 hover:border-rose-200 transition-colors group text-left"
                  @click="showCancelOrderModal = true"
                >
                   <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-xl bg-white border border-rose-100 flex items-center justify-center text-rose-500">
                         <X class="w-4 h-4" />
                      </div>
                      <div>
                         <h4 class="text-sm font-bold text-gray-900">Cancel order</h4>
                         <p class="text-[11px] text-gray-500 mt-0.5">Available until your Errand Ninja picks it up</p>
                      </div>
                   </div>
                   <ArrowRight class="w-4 h-4 text-rose-300 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all" />
                </button>

                <!-- Support -->
                <NuxtLink to="/support" class="flex items-center justify-between p-4 rounded-2xl border border-gray-50 hover:border-gray-200 transition-colors group">
                   <div class="flex items-center gap-3">
                      <LifeBuoy class="w-4 h-4 text-gray-400 group-hover:text-[#FF5C1A] transition-colors" />
                      <div>
                         <h4 class="text-sm font-bold text-gray-900">Need help?</h4>
                         <p class="text-[11px] text-gray-400 mt-0.5">Contact 24/7 support</p>
                      </div>
                   </div>
                   <ArrowRight class="w-4 h-4 text-gray-300 group-hover:text-[#FF5C1A] group-hover:translate-x-0.5 transition-all" />
                </NuxtLink>

             </div>

      </div>
    </div>

    <UiModal
      :is-open="showCancelOrderModal"
      title="Cancel this order?"
      description="Your Errand Ninja has not picked it up yet."
      size="sm"
      @close="closeCancelOrderModal"
    >
      <div class="py-2">
        <p class="text-sm text-gray-600 leading-relaxed">
          Once cancelled, the order cannot be restored. Any payment already made will be returned to you.
        </p>
        <p class="mt-3 text-xs text-gray-400 leading-relaxed">
          If your store has already started preparing the order, they may need to discard it. Only cancel if you no longer need it.
        </p>
      </div>
      <template #footer>
        <button
          type="button"
          class="px-5 py-2.5 rounded-xl text-gray-500 font-bold text-sm hover:bg-gray-100 transition-colors"
          :disabled="cancelling"
          @click="closeCancelOrderModal"
        >
          Keep order
        </button>
        <button
          type="button"
          class="px-6 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm hover:bg-rose-600 transition-all flex items-center gap-2 disabled:opacity-50"
          :disabled="cancelling"
          @click="confirmCancelOrder"
        >
          <Loader2 v-if="cancelling" class="w-4 h-4 animate-spin" />
          {{ cancelling ? 'Cancelling...' : 'Cancel order' }}
        </button>
      </template>
    </UiModal>

    <!-- Spring-up Post-Delivery Tip & Rating Modal -->
    <PostDeliveryModal
      v-if="order"
      :order="order"
      :is-open="showPostDeliveryModal"
      @close="dismissPostDeliveryModal"
      @updated="handlePostDeliveryUpdate"
    />
  </div>

  <!-- Loading State -->
  <div v-else class="min-h-screen bg-white flex flex-col items-center justify-center p-4">
    <div class="relative mb-6">
       <div class="w-16 h-16 border-4 border-gray-100 border-t-[#FF5C1A] rounded-full animate-spin"></div>
       <div class="absolute inset-0 m-auto w-7 h-7 flex items-center justify-center">
          <Zap class="w-4 h-4 text-[#FF5C1A]" />
       </div>
    </div>
    <h3 class="font-bold text-gray-900 text-base mb-1">Loading your order</h3>
    <p class="text-sm text-gray-400">Syncing live logistics data...</p>
  </div>

  <!-- OrderChat Drawer -->
  <OrderChat
    v-if="order"
    :key="`${order._id}:${chatReceiverId}`"
    :is-open="isChatOpen"
    :receiver-id="chatReceiverId"
    :receiver-name="chatReceiverName"
    :receiver-avatar="chatReceiverAvatar"
    :show-delayed-prompt="isDelayed"
    @close="isChatOpen = false"
    :current-user-id="user?._id || ''"
    :order-id="order._id"
  />

  <!-- Fund Wallet Modal (Direct in-page topup without redirecting away) -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="isFundModalOpen" class="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm" @click="isFundModalOpen = false"></div>
    </Transition>
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="translate-y-full md:translate-y-0 md:scale-95 md:opacity-0"
      enter-to-class="translate-y-0 md:scale-100 md:opacity-100"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="translate-y-0 md:scale-100 md:opacity-100"
      leave-to-class="translate-y-full md:translate-y-0 md:scale-95 md:opacity-0"
    >
      <div v-if="isFundModalOpen" class="fixed inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center md:p-4 z-[121]">
        <div class="bg-white w-full md:max-w-md rounded-t-[2rem] md:rounded-2xl overflow-hidden shadow-2xl border border-gray-100 animate-zoom-in">
          <!-- Header with dark brand gradient accent -->
          <div class="relative bg-gray-900 px-5 py-5 text-center overflow-hidden">
            <div class="absolute top-0 right-0 w-36 h-36 bg-[#FF5C1A]/20 rounded-full blur-[50px] -mr-12 -mt-12"></div>
            <div class="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/15 rounded-full blur-[40px] -ml-12 -mb-12"></div>
            
            <!-- Mobile handle bar -->
            <div class="w-10 h-1 bg-white/20 rounded-full mx-auto mb-3 md:hidden"></div>
            
            <button @click="isFundModalOpen = false" class="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-xl transition-colors">
              <X class="w-4 h-4 text-white/60" />
            </button>
            
            <div class="relative z-10">
              <div class="w-12 h-12 bg-[#FF5C1A]/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-2 border border-[#FF5C1A]/30">
                <CreditCard class="w-6 h-6 text-[#FF5C1A]" />
              </div>
              <h3 class="keep-type text-lg font-bold text-white tracking-tight mb-0.5">Fund Your Wallet</h3>
              <p class="text-xs text-white/60">Top up directly to secure your errand escrow</p>
            </div>
          </div>

          <!-- Body -->
          <div class="p-5 space-y-4">
            <!-- Amount Input -->
            <div>
              <div class="flex items-center justify-between mb-1.5 pl-1">
                <label class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount to Fund</label>
                <span class="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                  Deficit: ₦{{ (fundAmountNeeded || 0).toLocaleString() }}
                </span>
              </div>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400">₦</span>
                <input 
                  v-model="formattedTopupAmount"
                  type="text"
                  placeholder="0"
                  class="w-full bg-gray-50 border border-gray-200 focus:border-[#FF5C1A] focus:bg-white rounded-xl py-3.5 pl-10 pr-4 text-2xl font-bold text-gray-900 transition-all outline-none"
                />
              </div>
            </div>

            <!-- Quick Amounts -->
            <div class="grid grid-cols-4 gap-2">
              <button 
                type="button"
                @click="customTopupAmount = fundAmountNeeded"
                :class="customTopupAmount === fundAmountNeeded ? 'bg-[#FF5C1A] text-white border-[#FF5C1A] shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#FF5C1A]/40'"
                class="py-2 px-1 rounded-xl text-xs font-bold transition-all border text-center truncate"
              >
                Exact
              </button>
              <button 
                v-for="amt in [500, 1000, 2000]" 
                :key="amt"
                type="button"
                @click="customTopupAmount = amt"
                :class="customTopupAmount === amt ? 'bg-[#FF5C1A] text-white border-[#FF5C1A] shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#FF5C1A]/40'"
                class="py-2 px-1 rounded-xl text-xs font-bold transition-all border text-center"
              >
                ₦{{ amt >= 1000 ? (amt / 1000) + 'k' : amt }}
              </button>
            </div>

            <!-- Balances Breakdown -->
            <div class="bg-gray-50 rounded-xl p-3.5 space-y-2 border border-gray-100 text-xs font-medium">
              <div class="flex items-center justify-between text-gray-500">
                <span>Current Balance</span>
                <span class="font-bold text-gray-800">₦{{ (balance || 0).toLocaleString() }}</span>
              </div>
              <div class="flex items-center justify-between text-gray-500">
                <span>Total Escrow Required</span>
                <span class="font-bold text-gray-800">₦{{ (order?.total || 0).toLocaleString() }}</span>
              </div>
              <div v-if="customTopupAmount > 0" class="pt-2 border-t border-gray-200 flex items-center justify-between text-emerald-600 font-bold">
                <span>Balance After Funding</span>
                <span>₦{{ ((balance || 0) + Number(customTopupAmount || 0)).toLocaleString() }}</span>
              </div>
            </div>

            <!-- Action Button -->
            <button 
              @click="initiateDirectWalletTopup"
              :disabled="isInitializingTopup || customTopupAmount < 50"
              class="w-full py-3.5 bg-[#FF5C1A] text-white font-bold rounded-xl text-sm hover:bg-[#e6511a] disabled:opacity-40 transition-all shadow-md shadow-[#FF5C1A]/20 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Loader2 v-if="isInitializingTopup" class="w-4 h-4 animate-spin" />
              <span v-else>Fund ₦{{ (customTopupAmount || 0).toLocaleString() }} & Pay</span>
              <ArrowRight v-if="!isInitializingTopup" class="w-4 h-4" />
            </button>

            <!-- Reassurance Note -->
            <p class="text-[10px] text-gray-400 text-center font-medium">
              🔒 Powered by Paystack. Funds will credit instantly and complete this order.
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- P2P Payment Confirmation Modal removed -->

    <!-- Accept Bid Confirmation Modal -->
    <UiModal
      :is-open="isAcceptBidModalOpen"
      title="Accept Offer"
      description="Confirm your selected rider"
      size="sm"
      @close="isAcceptBidModalOpen = false"
    >
      <div class="flex flex-col items-center text-center py-4">
        <div class="w-16 h-16 rounded-full bg-[#FF5C1A]/10 border border-[#FF5C1A]/20 flex items-center justify-center mb-4">
          <Zap class="w-8 h-8 text-[#FF5C1A]" />
        </div>
        <h4 class="text-lg font-bold text-gray-900 mb-2">Ready to proceed?</h4>
        <p class="text-sm text-gray-500 leading-relaxed max-w-[260px]">
          You are about to accept an offer of 
          <strong class="text-gray-900">₦{{ selectedBid?.amount?.toLocaleString() }}</strong> 
          from <strong class="text-gray-900">{{ selectedBid?.errander?.firstName || 'this rider' }}</strong>.
        </p>
      </div>

      <template #footer>
        <button 
          @click="isAcceptBidModalOpen = false" 
          class="px-5 py-2.5 rounded-xl text-gray-500 font-bold text-sm hover:bg-gray-100 transition-colors"
        >
          Cancel
        </button>
        <button 
          @click="executeAcceptBid" 
          :disabled="isAcceptingBid !== null"
          class="px-6 py-2.5 rounded-xl bg-[#FF5C1A] text-white font-bold text-sm hover:bg-[#e6511a] transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Loader2 v-if="isAcceptingBid !== null" class="w-4 h-4 animate-spin" />
          <span>Accept & Pay</span>
        </button>
      </template>
    </UiModal>

  <!-- Substitute Review Modal -->
  <div v-if="showSubstituteReviewModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showSubstituteReviewModal = false"></div>
    <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col p-6">
      <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <RefreshCw class="w-8 h-8 text-[#FF5C1A]" />
      </div>
      
      <h3 class="text-xl font-black text-gray-900 mb-2 tracking-tight text-center">Review Substitutes</h3>
      <p class="text-sm font-medium text-gray-500 mb-6 leading-relaxed text-center">
        Your Errander noticed that <strong class="text-gray-900">{{ substituteData?.originalItemName }}</strong> is out of stock. Please select a substitute option below:
      </p>
      
      <div class="space-y-3 mb-6 max-h-[40vh] overflow-y-auto pr-2">
        <button 
          v-for="opt in substituteData?.substituteOptions || []" 
          :key="opt._id"
          @click="selectedSubstituteOptionId = opt._id"
          class="w-full flex flex-col p-4 bg-white border rounded-xl transition-all text-left"
          :class="selectedSubstituteOptionId === opt._id ? 'border-[#FF5C1A] bg-orange-50 ring-2 ring-orange-200' : 'border-gray-200 hover:border-gray-300'"
        >
          <div class="flex items-center justify-between w-full">
            <p class="text-sm font-bold text-gray-900">{{ opt.name }}</p>
            <div class="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full border"
                 :class="selectedSubstituteOptionId === opt._id ? 'bg-[#FF5C1A] border-[#FF5C1A] text-white' : 'border-gray-300 text-transparent'">
              <Check class="w-3 h-3" />
            </div>
          </div>
          <div class="mt-2 flex items-center gap-2">
            <span v-if="getSubstitutePriceDiff(opt.price) > 0" class="text-sm font-bold text-red-600 bg-red-100 px-2 py-1 rounded">
              Pay ₦{{ getSubstitutePriceDiff(opt.price).toLocaleString() }} Extra
            </span>
            <span v-else-if="getSubstitutePriceDiff(opt.price) < 0" class="text-sm font-bold text-green-600 bg-green-100 px-2 py-1 rounded">
              Refund ₦{{ Math.abs(getSubstitutePriceDiff(opt.price)).toLocaleString() }}
            </span>
            <span v-else class="text-sm font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded">
              Same Price
            </span>
          </div>
        </button>
      </div>
      
      <div class="mb-6">
        <label class="block text-sm font-bold text-gray-700 mb-2">Optional Note for Errander</label>
        <textarea 
          v-model="substituteNote" 
          rows="2" 
          placeholder="E.g. Please ask the vendor to slice it" 
          class="w-full bg-gray-50 text-sm py-3 px-4 rounded-xl border border-gray-25 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
        ></textarea>
      </div>

      <div class="flex gap-3 mt-2">
        <button 
          @click="resolveSubstitute(false)" 
          :disabled="isResolvingSubstitute"
          class="flex-1 py-3.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 transition-all disabled:opacity-50"
        >
          Decline All & Refund
        </button>
        <button 
          @click="resolveSubstitute(true)" 
          :disabled="isResolvingSubstitute || !selectedSubstituteOptionId"
          class="flex-1 py-3.5 bg-[#FF5C1A] text-white rounded-xl text-sm font-bold hover:bg-[#FF5C1A]/90 transition-all disabled:opacity-50 shadow-lg shadow-[#FF5C1A]/20"
        >
          {{ getSubstituteSubmitText() }}
        </button>
      </div>
    </div>
  </div>

  <!-- Custom Errand Topup Modal -->
  <div v-if="showTopupModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showTopupModal = false"></div>
    <div class="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center">
      <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CreditCard class="w-8 h-8 text-blue-600" />
      </div>
      <h3 class="text-xl font-black text-gray-900 mb-2">Extra Funds Required</h3>
      <p class="text-sm font-medium text-gray-500 mb-6 leading-relaxed">
        Your Errander needs an extra <strong class="text-blue-600">₦{{ (topupAmount || 0).toLocaleString() }}</strong> to complete your custom errand.
      </p>
      
      <div class="flex gap-3">
        <button 
          @click="showTopupModal = false"
          class="flex-1 py-3.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 transition-all"
        >
          Cancel
        </button>
        <button 
          @click="payTopup"
          :disabled="isPayingTopup"
          class="flex-1 py-3.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
        >
          {{ isPayingTopup ? 'Paying...' : 'Pay from Wallet' }}
        </button>
      </div>
    </div>
  </div>

  <!-- Ping Alert Banner -->
  <Transition name="fade">
  <div v-if="showPingBanner" class="fixed top-0 left-0 right-0 z-[200] animate-slide-down">
    <div class="mx-4 mt-4 p-4 bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 rounded-2xl shadow-2xl shadow-red-500/30 border border-white/20 backdrop-blur-sm">
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse shrink-0">
          <Phone class="w-6 h-6 text-white" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-black text-white">🔔 {{ pingBannerData.senderName || 'Someone' }} is pinging you!</p>
          <p class="text-sm text-white/80 font-medium mt-0.5 truncate">{{ pingBannerData.body || 'Please check your order now' }}</p>
        </div>
        <button @click="showPingBanner = false" class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center shrink-0 hover:bg-white/30 transition-colors">
          <X class="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  </div>
  </Transition>

  <!-- Arrival Modal -->
  <div v-if="showArrivalModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <div class="bg-white rounded-3xl p-6 w-full max-w-sm relative animate-fade-in shadow-2xl flex flex-col items-center text-center">
      <button @click="closeArrivalModal" class="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors">
        <X class="w-4 h-4" />
      </button>
      
      <div class="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
        <Sparkles class="w-8 h-8 text-emerald-600" />
      </div>
      
      <h3 class="text-xl font-black text-gray-900 mb-2">Yepeeee! 🎉</h3>
      <p class="text-sm text-gray-500 mb-6 font-medium">Your Errand ninja is almost here. Below is your verification code.</p>
      
      <div class="flex items-center justify-center gap-2 mb-6 w-full">
        <div v-for="(digit, idx) in (order?.deliveryPin || '0000').split('')" :key="idx" class="w-12 h-14 rounded-xl bg-gray-900 flex items-center justify-center text-2xl font-black text-white shadow-inner">
          {{ digit }}
        </div>
      </div>
      
      <button @click="copyVerificationCodeAndClose" class="w-full h-12 rounded-xl bg-[#FF5C1A] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#e6511a] transition-colors shadow-lg shadow-[#FF5C1A]/20">
        <Copy class="w-4 h-4" /> Copy Code
      </button>
    </div>
  </div>

  <!-- Mobile Sticky PIN Bar (Pinned at bottom of viewport for instant access on phone) -->
  <div 
    v-if="order?.deliveryPin && ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'in_transit', 'interception_in_progress'].includes(order.status)" 
    class="fixed bottom-4 left-4 right-4 z-40 md:hidden bg-gray-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border-2 border-[#FF5C1A]/60 flex items-center justify-between animate-slide-up"
  >
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-xl bg-[#FF5C1A] flex items-center justify-center text-white font-black text-base shadow-sm shrink-0">
        🔑
      </div>
      <div>
        <p class="text-[9px] font-black text-gray-300 uppercase tracking-wider leading-none mb-1">Delivery PIN for Rider</p>
        <div class="flex items-center gap-1">
          <span 
            v-for="(digit, idx) in (order.deliveryPin || '').split('')" 
            :key="idx" 
            class="px-2 py-0.5 rounded-lg bg-black/70 text-[#FF5C1A] font-black text-lg tracking-wider border border-white/10"
          >
            {{ digit }}
          </span>
        </div>
      </div>
    </div>
    <div class="flex items-center gap-1.5">
      <button 
        @click="copyVerificationCode" 
        class="px-3 py-2 bg-white/15 hover:bg-white/25 active:scale-95 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1"
      >
        <Copy class="w-3.5 h-3.5" />
        <span>Copy</span>
      </button>
    </div>
  </div>

</template>
<script setup lang="ts">
import {
  ShieldCheck,
  Star,
  Sparkles,
  Utensils,
  Clock,
  MapPin,
  Bike,
  Navigation,
  Check,
  Zap,
  Eye,
  User,
  MessageSquare,
  Copy,
  Store,
  CreditCard,
  LifeBuoy,
  ArrowRight,
  Loader2,
  ClipboardList,
  X,
  ImagePlus,
  Camera,
  RefreshCw,
  AlertCircle,
  Phone,
  Undo2,
} from 'lucide-vue-next';
import { ref, onMounted, onUnmounted, reactive, computed, watch, onErrorCaptured } from 'vue';
import { useRoute, useRouter, useHead, useRuntimeConfig } from '#imports';
import OrderChat from '@/components/core/OrderChat.vue';
import OrderTimeline from '@/components/orders/OrderTimeline.vue';
import { orders_api } from '@/api_factory/modules/orders';
import { upload_api } from '@/api_factory/modules/upload';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { usePayments } from '@/composables/modules/payments';
import { payments_api } from '@/api_factory/modules/payments';
import { useUser } from '@/composables/modules/auth/user';
import { useWallet } from '@/composables/modules/wallets';
import { useRealtimeSocket } from '@/composables/core/useRealtimeSocket';
import { useSocket } from '@/composables/useSocket';
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config';
import OrderShareButton from '@/components/orders/OrderShareButton.vue';
import MapboxMap from '@/components/ui/MapboxMap.vue';

definePageMeta({
  layout: 'student',
  // Order pages must remount for a different order. Without this the dashboard
  // reused the old component and kept the previous order and chat on screen.
  key: route => route.path
})

const route = useRoute();
const router = useRouter();
const order = ref<any>(null);

const stopVendorName = (vendorId: string) => {
  const list = order.value?.vendors || [];
  const match = list.find(
    (vendor: any) => String(vendor?.vendor?._id || vendor?.vendor || vendor?._id) === String(vendorId),
  );
  return match?.storeName || 'Store';
};

const getReceiptItemLineTotal = (item: any) => {
  const explicit = Number(item?.subtotal);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  return (Number(item?.price) || 0) * (Number(item?.quantity) || 1);
};

const formatCustomizationLabel = (custom: any): string => {
  if (!custom) return '';
  const name = String(custom.name || '').trim();
  const selected = String(custom.selected || '').trim();
  if (/^\d+$/.test(name) && Number(name) >= 50) {
    return selected ? `${selected}: ₦${Number(name).toLocaleString()}` : `Size: ₦${Number(name).toLocaleString()}`;
  }
  if (selected && !/^(add-on|add-ons|extra|extras|customization|customizations)$/i.test(selected) && selected.toLowerCase() !== name.toLowerCase()) {
    return `${selected}: ${name}`;
  }
  return name;
};

const getGroupedCustomizations = (customizations: any[]) => {
  if (!Array.isArray(customizations)) return [];
  const grouped: Record<string, any> = {};
  for (const c of customizations) {
    const key = `${c.selected || ''}_${c.name}`;
    if (grouped[key]) {
      grouped[key].quantity += 1;
      grouped[key].price += Number(c.price) || 0;
    } else {
      grouped[key] = { ...c, price: Number(c.price) || 0, quantity: 1 };
    }
  }
  return Object.values(grouped);
};

const resolvePackFee = (o: any, pack: any, totalPacks: number) => {
  if (typeof pack?.packType?.price === 'number' && Number.isFinite(pack.packType.price)) {
    return Math.max(0, Number(pack.packType.price));
  }
  const orderPkg = Number(o?.packagingFee) || 0;
  if (totalPacks <= 1) return Math.max(0, orderPkg);
  if (orderPkg <= 0) return 0;

  const packVendorId = String(pack?.vendor || '');
  const groupEntry = Array.isArray(o?.vendors)
    ? o.vendors.find((v: any) => String(v?.vendor?._id || v?.vendor || '') === packVendorId)
    : null;
  const vendorObj = groupEntry?.vendor || o?.vendor || {};
  const vendorPacks = Array.isArray(vendorObj?.packs)
    ? vendorObj.packs.filter((p: any) => p && p.isActive !== false)
    : [];
  const targetName = String(pack?.packType?.name || pack?.name || groupEntry?.selectedPack?.name || o?.selectedPack?.name || '').trim().toLowerCase();
  const matched = targetName
    ? vendorPacks.find((p: any) => String(p?.name || '').trim().toLowerCase() === targetName)
    : null;
  if (matched && typeof matched.price === 'number') {
    return Math.max(0, Number(matched.price));
  }
  if (typeof groupEntry?.selectedPack?.price === 'number') return Math.max(0, Number(groupEntry.selectedPack.price));
  if (typeof o?.selectedPack?.price === 'number') return Math.max(0, Number(o.selectedPack.price));
  if (vendorPacks[0] && typeof vendorPacks[0].price === 'number') return Math.max(0, Number(vendorPacks[0].price));
  return Math.max(0, Number(vendorObj?.packagingFee) || 0);
};

const receiptSections = computed(() => {
  const o = order.value;
  if (!o) return [];
  const packs = Array.isArray(o.packs) ? o.packs.filter((p: any) => Array.isArray(p?.items) && p.items.length > 0) : [];
  if (packs.length > 0) {
    const isMultiStore = (o.vendors?.length || 0) > 1;
    return packs.map((pack: any, idx: number) => {
      const rawName = String(pack?.name || '').trim();
      const packLabel = rawName && !/^pack\s*\d+$/i.test(rawName) ? rawName : '';
      const packTypeLabel = String(pack?.packType?.name || packLabel || '').trim();
      const total = pack.items.reduce((sum: number, item: any) => sum + getReceiptItemLineTotal(item), 0);
      const packFee = resolvePackFee(o, pack, packs.length);
      return {
        key: pack._id || pack.packId || `pack-${idx}`,
        isPack: true,
        number: idx + 1,
        packLabel,
        packTypeLabel,
        packFee,
        storeName: isMultiStore && pack.vendor ? stopVendorName(pack.vendor) : '',
        items: pack.items,
        total,
      };
    });
  }
  return [
    {
      key: 'flat-items',
      isPack: false,
      number: 1,
      packLabel: '',
      packTypeLabel: '',
      packFee: 0,
      storeName: '',
      items: Array.isArray(o.items) ? o.items : [],
      total: Number(o.subtotal) || 0,
    },
  ];
});

const expectedPacksTotal = computed(() =>
  receiptSections.value
    .filter((s: any) => s.isPack)
    .reduce((sum: number, s: any) => sum + (Number(s.packFee) || 0), 0),
);
const openPhoto = (url: string) => window.open(url, '_blank');

// Chat state
const isChatOpen = ref(false);
const chatReceiverId = ref<string>('');
const chatReceiverName = ref('');
const chatReceiverAvatar = ref('');
const isDelayed = ref(false);
const DELAY_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
const activeStatuses = ['pending', 'accepted', 'confirmed', 'preparing', 'ready_for_pickup'];

let supportTimer: any;
const setupSupportTimer = () => {
 clearTimeout(supportTimer);
 if (!order.value) return;
 
 const status = order.value.status;
 if (!activeStatuses.includes(status)) {
   isDelayed.value = false;
   return;
 }
 
 const timeSinceCreation = Date.now() - new Date(order.value.createdAt).getTime();
 
 if (timeSinceCreation >= DELAY_THRESHOLD_MS) {
   isDelayed.value = true;
   if (!isChatOpen.value) {
     openChat('admin_support_channel', 'Errandr Support', '');
   }
   return;
 }
 
 const waitTime = DELAY_THRESHOLD_MS - timeSinceCreation;
 supportTimer = setTimeout(() => {
   if (order.value && activeStatuses.includes(order.value.status)) {
     isDelayed.value = true;
     if (!isChatOpen.value) {
       openChat('admin_support_channel', 'Errandr Support', '');
     }
   }
 }, waitTime);
};

watch(() => order.value?.status, (newStatus) => {
 if (newStatus && activeStatuses.includes(newStatus)) {
   setupSupportTimer();
 } else {
   clearTimeout(supportTimer);
   isDelayed.value = false;
 }
});

const openChat = (receiverId: string | undefined, name: string, avatar?: string) => {
   if (!receiverId) return;
   chatReceiverId.value = receiverId;
   chatReceiverName.value = name;
   chatReceiverAvatar.value = avatar || '';
   isChatOpen.value = true;
};

const mapboxToken = ref(useRuntimeConfig().public.mapboxToken);
const erranderLocation = ref<[number, number] | undefined>(undefined);
const { connect: connectTracking, on: onTracking, emit: emitTracking, disconnect: disconnectTracking } = useSocket('/tracking');

const startTracking = () => {
  connectTracking();
  emitTracking('trackOrder', { orderId: route.params.id });
  onTracking('locationUpdate', (data: any) => {
    if (data.orderId === route.params.id && data.coordinates) {
      erranderLocation.value = data.coordinates;
    }
  });
};

const getWhatsAppLink = (phone: string, type: 'vendor' | 'rider') => {
  if (!phone || !order.value) return '#';
  const cleanPhone = phone.replace(/[^0-9]/g, '').replace(/^0/, '234');
  const o = order.value;
  let message = '';
  
  if (type === 'vendor') {
    const total = o.totalAmount || 0;
    message = `Hello, I am the customer for order #${o.orderNumber}.

My order includes ${o.items?.length || 0} item(s) for a total of ₦${total.toLocaleString('en-US')}.

I just wanted to check on the status or provide some additional instructions:`;
  } else if (type === 'rider') {
    const deliveryAddress = o.type === 'custom_errand' ? (o.customDetails?.deliveryAddress || 'my address') : (o.customerAddress?.address || 'my address');
    message = `Hello ${o.errander?.firstName || 'Rider'}, I am the customer for order #${o.orderNumber}.

My delivery address is: *${deliveryAddress}*.

Please let me know if you need any directions or when you are close!`;
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};

const checkAutoOpenChat = () => {
  if (route.query.openChat && order.value) {
    const targetId = route.query.openChat as string;

    // Check if it's the vendor
    if (order.value.vendor && (targetId === order.value.vendor.owner || targetId === order.value.vendor._id || targetId === 'vendor')) {
      openChat((order.value.vendor?.owner?._id || order.value.vendor?.owner || '') + ',' + (order.value.vendor?._id || ''), order.value.vendor.storeName || 'Vendor', order.value.vendor.logo);
    }
    // Check if it's the rider
    else if (order.value.errander && (targetId === order.value.errander._id || targetId === order.value.errander.user?._id || targetId === 'errander')) {
      openChat(order.value.errander?.user?._id || order.value.errander?.user || order.value.errander._id, order.value.errander.firstName + ' (Rider)', order.value.errander.avatar || order.value.errander.user?.avatar);
    }

    // Clean up query param so it doesn't reopen if they refresh
    router.replace({ query: { ...route.query, openChat: undefined } });
  }
};

const { showToast } = useCustomToast();

const notifyPaymentHelp = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('errandr:payment-help'));
  }
};
const { user } = useUser();
const { balance, fetchWallet } = useWallet();
const { initializePayment, verifyPayment, payWithWallet } = usePayments();
const isSubmittingRating = ref(false);
const isApprovingReconciliation = ref(false);
const newFee = ref(0);
const formattedNewFee = ref('');

const handleFeeInput = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const rawValue = target.value.replace(/[^\d]/g, '');
  const numericValue = parseInt(rawValue, 10);

  if (isNaN(numericValue)) {
    newFee.value = 0;
    formattedNewFee.value = '';
  } else {
    newFee.value = numericValue;
    formattedNewFee.value = (numericValue || 0).toLocaleString('en-US');
  }
};
const isIncreasingFee = ref(false);
const isInitializingPayment = ref(false);
const viewersCount = ref(0);

/*
 * A custom errand stays payable while it is unpaid and alive.
 *
 * The rider can collect the item before the payment (the backend now also refuses that), and an
 * order already in that state used to have no button here at all — the customer could not settle
 * the bill the rider was already working on.
 */
const customPaymentDue = computed(() => {
  const o: any = order.value;
  return (
    o?.type === 'custom_errand' &&
    o?.paymentStatus !== 'paid' &&
    !['cancelled', 'refunded', 'delivered'].includes(String(o?.status))
  );
});
const showPaymentCard = computed(
  () => order.value?.status === 'awaiting_payment' || customPaymentDue.value,
);

const pendingBids = computed(() => {
  if (!order.value?.bids) return [];
  return order.value.bids.filter((b: any) => b.status === 'pending');
});

// Resolve vendor phone: try vendor.phone → vendor.owner.phone → whatsappLinks
const vendorPhone = computed(() => {
  if (!order.value?.vendor) return null;
  return order.value.vendor.phone || order.value.vendor.owner?.phone || null;
});

const { socket } = useRealtimeSocket();

const ratingForm = reactive({
  vendorRating: 0,
  vendorReview: '',
  erranderRating: 0,
  erranderReview: ''
});

const fetchOrder = async () => {
    const res = await orders_api.getOrder(route.params.id as string);
    order.value = res.data;
    if (order.value.type === 'custom_errand') {
        if (order.value.deliveryFee) {
            newFee.value = order.value.deliveryFee + 100;
            formattedNewFee.value = (newFee.value || 0).toLocaleString('en-US');
        }
    }
}

const pageError = ref<string | null>(null);

onErrorCaptured((err: any) => {
  // Blank pages are undiagnosable. This keeps the error on screen and in the console so the
  // next report names the cause instead of showing white.
  console.error('[order page] render failed:', err);
  pageError.value = err?.message || String(err);
  return false;
});

onMounted(async () => {
  startPolling();
  fetchWallet();
  try {
    await fetchOrder();
    
    setupSupportTimer();
    
    if (order.value?.erranderLocation?.coordinates) {
      erranderLocation.value = order.value.erranderLocation.coordinates;
    }
    
    startTracking();
    
    checkAutoOpenChat();

    const refStr = (route.query.reference || route.query.trxref) as string | undefined;
    if (refStr) {
       const hadPendingTip =
         typeof window !== 'undefined' &&
         localStorage.getItem('pending_tip_order') === String(order.value?._id || route.params.id);
       const isWalletReturn = route.query.wallet_topup === 'true' || 
         (typeof window !== 'undefined' && localStorage.getItem('pending_order_autopay') === (order.value?._id || route.params.id));

       if (route.query.tip_order === 'true' || hadPendingTip) {
         try {
           const vRes: any = await payments_api.verify(refStr);
           const vData = vRes?.data;
           if (!vRes || vRes.type === 'ERROR' || vData?.status !== 'success') {
             showToast({
               title: 'Tip verification pending',
               message: vData?.message || 'Could not confirm your tip payment yet.',
               toastType: 'error',
             });
           } else {
             showToast({ title: 'Tip Sent! 🎉', message: '100% of your tip went straight to your Errand Ninja!', toastType: 'success' });
             await fetchWallet();
             showPostDeliveryModal.value = true;
           }
         } catch (e: any) {
           showToast({
             title: 'Tip verification pending',
             message: e?.response?.data?.message || 'Could not confirm your tip payment yet.',
             toastType: 'error',
           });
         } finally {
           if (typeof window !== 'undefined') localStorage.removeItem('pending_tip_order');
         }
       } else if (isWalletReturn) {
         try {
           await verifyPayment(route.query.reference as string);
           showToast({ title: 'Wallet Funded! 💳', message: 'Funds credited successfully. Completing escrow payment...', toastType: 'success' });
           await fetchWallet();
           if (typeof window !== 'undefined') {
             localStorage.removeItem('pending_order_autopay');
           }
           if (order.value?.status === 'awaiting_payment') {
             await payForErrandWithWallet();
           }
         } catch (e: any) {
           console.error('Wallet return verification error:', e);
         }
       } else {
         try {
           /*
            * A custom errand can be paid from any status now (the rider may already have it).
            * Sending the reference straight to the custom settle endpoint is idempotent and
            * also works when the order had progressed out of awaiting_payment.
            */
           if (order.value?.type === 'custom_errand' && order.value?.paymentStatus !== 'paid') {
             await api.post(`/orders/${order.value?._id}/custom/pay`, { paymentReference: refStr });
             showToast({ title: 'Payment Successful', message: 'Payment confirmed! Your order is being processed.', toastType: 'success' });
           } else {
             const vRes: any = await payments_api.verify(refStr);
             const vData = vRes?.data;
             const metaType = vData?.data?.metadata?.type || vData?.metadata?.type;
             if (metaType === 'ninja_tip' && vData?.status === 'success') {
               showToast({ title: 'Tip Sent! 🎉', message: '100% of your tip went straight to your Errand Ninja!', toastType: 'success' });
               await fetchWallet();
               showPostDeliveryModal.value = true;
             } else if (!vRes || vRes.type === 'ERROR') {
               showToast({ title: 'Payment not confirmed', message: vData?.message || 'Could not confirm payment.', toastType: 'error' });
               notifyPaymentHelp();
             } else {
               showToast({ title: 'Payment Successful', message: 'Payment confirmed! Your order is being processed.', toastType: 'success' });
             }
           }
         } catch (e: any) {
           console.error('Payment verification error:', e);
           notifyPaymentHelp();
           // The server says why — 'Payment amount mismatch' is the useful one, and a generic
           // 'could not confirm' hides it from the person who just paid.
           const reason =
             e?.response?.data?.message ||
             (Array.isArray(e?.response?.data?.message) ? e.response.data.message[0] : '') ||
             '';
           if (reason) {
             showToast({
               title: 'Payment not confirmed',
               message: String(reason),
               toastType: 'error',
             });
           }
           // Try the other method as fallback
           try {
             await verifyPayment(route.query.reference as string);
             showToast({ title: 'Payment Successful', message: 'Payment confirmed!', toastType: 'success' });
           } catch (e2) {
             console.error('Fallback verification also failed:', e2);
           }
         }
       }
       // Reload order to get updated status. Guarded: if this throws, the page has already
       // navigated back from payment and the user is left staring at nothing.
       try {
         const res2 = await orders_api.getOrder(route.params.id as string);
         if (res2?.data) order.value = res2.data;
       } catch (reloadError) {
         console.error('Could not reload order after payment:', reloadError);
       }
       const url = new URL(window.location.href);
       url.searchParams.delete('reference');
       url.searchParams.delete('trxref');
       url.searchParams.delete('wallet_topup');
       url.searchParams.delete('tip_order');
       url.searchParams.delete('order_id');
       window.history.replaceState({}, '', url.toString());
    }
  } catch (e) {
    console.error(e);
  }
});

let currentSocket: any = null;
let pollingInterval: ReturnType<typeof setInterval> | null = null;

// Polling fallback: re-fetch order every 15 seconds to catch any missed events
const startPolling = () => {
  if (pollingInterval) return;
  pollingInterval = setInterval(async () => {
    try {
      const res = await orders_api.getOrder(route.params.id as string);
      const newOrder = res.data;
      // Only update if status changed
      if (newOrder && newOrder.status !== order.value?.status) {
        order.value = newOrder;
        showToast({ title: 'Order Updated', message: `Status: ${newOrder.status?.replace(/_/g, ' ')}`, toastType: 'info' });
      }
    } catch (e) {
      // Silently fail
    }
  }, 15000);
};

watch(() => socket.value, (newSocket) => {
  if (currentSocket) {
    currentSocket.off('errand:viewers_update');
    currentSocket.off('notification:new');
    currentSocket.off('notification:order-status-update');
    currentSocket.off('notification:order-accepted');
  }

  if (newSocket) {
    currentSocket = newSocket;

    newSocket.on('errand:viewers_update', (data: any) => {
      if (data.orderId === route.params.id) {
        viewersCount.value = data.viewersCount;
      }
    });

    // Listen for ALL notification types that could affect this order
    newSocket.on('notification:new', async (payload: any) => {
      // Handle wrapped notifications
      const notifData = payload.notification || payload;
      const { type, data, title, body } = notifData;
      
      const orderIdMatch = data?.orderId === route.params.id || data?.order?._id === route.params.id || payload.orderId === route.params.id;
      
      if (!orderIdMatch) return;
      
      if (type === 'SUBSTITUTE_REQUEST') {
          substituteData.value = data;
          showSubstituteReviewModal.value = true;
          return;
      }
      
      if (type === 'ERRAND_VIEWER_ADDED' && data?.viewers) {
          if (order.value) {
            order.value.viewers = data.viewers;
          }
      }

      if (type !== 'ERRAND_VIEWER_ADDED') {
        showToast({ title: title || 'Order Updated', message: body || 'Your order has been updated.', toastType: 'info' });
      }
      const res = await orders_api.getOrder(route.params.id as string);
      order.value = res.data;
    });

    const refreshOrder = async (payload: any) => {
      const orderId = payload?.orderId || payload?.order?._id || payload?.data?.orderId;
      if (orderId === route.params.id) {
         const res = await orders_api.getOrder(route.params.id as string);
         order.value = res.data;
      }
    };

    newSocket.on('notification:order-status-update', refreshOrder);
    newSocket.on('notification:order-accepted', refreshOrder);
  }

  // Start polling as a fallback regardless of socket state
  startPolling();
}, { immediate: true });

// startPolling already called in main onMounted

onUnmounted(() => {
  disconnectTracking();
  if (currentSocket) {
    currentSocket.off('errand:viewers_update');
    currentSocket.off('notification:new');
    currentSocket.off('notification:order-status-update');
    currentSocket.off('notification:order-accepted');
  }
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
});

const increaseFee = async () => {
  if (newFee.value <= order.value.deliveryFee) return;
  isIncreasingFee.value = true;
  try {
     await api.put(`/orders/${order.value._id}/custom/fee`, { newFee: newFee.value });
     showToast({ title: 'Success', message: 'Fee updated successfully', toastType: 'success' });
     const res = await orders_api.getOrder(route.params.id as string);
     order.value = res.data;
  } catch (e: any) {
     showToast({ title: 'Error', message: e.response?.data?.message || 'Could not update fee', toastType: 'error' });
  } finally {
     isIncreasingFee.value = false;
  }
};

const isAcceptingBid = ref<string | null>(null);

const showPostDeliveryModal = ref(false);
const showCancelOrderModal = ref(false);
const cancelling = ref(false);

const hasPendingPostDeliveryAction = (o: any) => {
  if (!o || o.status !== 'delivered') return false;
  const hasRider = Boolean(o.errander || o.interception?.secondErrander);
  const needsRiderRating = hasRider && !o.hasRatedErrander && !o.erranderRating;
  const needsVendorRating = o.type !== 'custom_errand' && !o.hasRatedVendor && !o.vendorRating;
  const needsTip = hasRider && !Number(o.tipAmount || 0);
  return needsRiderRating || needsVendorRating || needsTip;
};

const postDeliveryCtaLabel = computed(() => {
  const o = order.value;
  if (!o) return 'Rate & Tip';
  const tipped = Number(o.tipAmount || 0);
  const hasRider = Boolean(o.errander || o.interception?.secondErrander);
  const rated = (!hasRider || o.hasRatedErrander) && (o.type === 'custom_errand' || o.hasRatedVendor);
  if (tipped > 0 && rated) return `Tipped ₦${tipped.toLocaleString()} · View Summary`;
  if (tipped > 0) return `Tipped ₦${tipped.toLocaleString()} · Rate Order`;
  if (rated && hasRider) return 'Tip Your Ninja 🙌';
  return hasRider ? 'Rate & Tip Your Ninja ⭐' : 'Rate Your Order ⭐';
});

const dismissPostDeliveryModal = () => {
  showPostDeliveryModal.value = false;
  if (typeof window !== 'undefined' && order.value?._id) {
    sessionStorage.setItem(`post_delivery_dismissed_${order.value._id}`, '1');
  }
};

const handlePostDeliveryUpdate = (updated: any) => {
  if (updated?._id) order.value = updated;
  else fetchOrder();
};

watch(
  () => [order.value?._id, order.value?.status],
  ([id, newStatus], oldVal) => {
    if (!id || newStatus !== 'delivered') return;
    const prevStatus = oldVal?.[1];
    const justDelivered = prevStatus && prevStatus !== 'delivered';
    const dismissed =
      typeof window !== 'undefined' &&
      sessionStorage.getItem(`post_delivery_dismissed_${id}`) === '1';

    if (justDelivered || (!dismissed && hasPendingPostDeliveryAction(order.value))) {
      showPostDeliveryModal.value = true;
    }
  },
  { immediate: true },
);
const isAcceptBidModalOpen = ref(false);
const selectedBidId = ref<string | null>(null);
const selectedBid = ref<any>(null);

const promptAcceptBid = (bidId: string, bidObj: any) => {
  selectedBidId.value = bidId;
  selectedBid.value = bidObj;
  isAcceptBidModalOpen.value = true;
};

const executeAcceptBid = async () => {
  if (!selectedBidId.value) return;
  isAcceptingBid.value = selectedBidId.value;
  try {
    const res = await api.put(`/orders/${order.value._id}/custom/bid/${selectedBidId.value}/accept`);
    showToast({ title: 'Success', message: 'Counter-offer accepted! Please complete payment.', toastType: 'success' });
    const freshOrder = await orders_api.getOrder(route.params.id as string);
    order.value = freshOrder.data;
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not accept bid', toastType: 'error' });
  } finally {
    isAcceptingBid.value = null;
    isAcceptBidModalOpen.value = false;
  }
};



const payForErrand = async () => {
  isInitializingPayment.value = true;
  try {
     // Use order.total which was already correctly set by acceptBid
     const amount = order.value.total;
     const data = await initializePayment({
        amount,
        customer: { name: user.value?.firstName || 'Student', email: user.value?.email || 'student@erranders.com' },
        callback_url: `${window.location.origin}/dashboard/orders/${order.value._id}`,
        metadata: { isCustomErrand: order.value.type === 'custom_errand', orderId: order.value._id, orderIds: [order.value._id] }
     });
     const authUrl = data?.data?.authorization_url || data?.authorization_url;
     if (authUrl) window.location.href = authUrl;
     else {
       showToast({ title: 'Error', message: 'Payment gateway unavailable', toastType: 'error' });
       notifyPaymentHelp();
     }
  } catch(e) {
     showToast({ title: 'Error', message: 'Could not initialize payment', toastType: 'error' });
     notifyPaymentHelp();
  } finally {
     isInitializingPayment.value = false;
  }
};

const isPayingWithWallet = ref(false);


const cd = computed(() => (order.value?.customDetails || {}) as any);

const errandDescription = computed(
  () => cd.value.description || order.value?.description || order.value?.notes || 'No description provided.',
);
const errandUrgency = computed(() => cd.value.urgency || order.value?.urgency || 'standard');
const errandFrom = computed(() => cd.value.pickupLocation || '');
const errandTo = computed(() => cd.value.dropoffLocation || '');
const errandItemCost = computed(() => cd.value.estimatedItemCost || order.value?.estimatedItemCost || 0);

const viewerTotal = computed(() => Math.max(order.value?.viewers?.length || 0, viewersCount.value || 0));

// "just now" is more useful than a date — a viewer from yesterday tells you nothing today.
const viewerTime = (stamp?: string) => {
  if (!stamp) return 'just now';
  const diff = Date.now() - new Date(stamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const showSubstituteReviewModal = ref(false);
const substituteData = ref<any>(null);

const resumeSubstitute = (item: any) => {
  if (!item || !item.substituteOptions || item.substituteOptions.length === 0) return;
  substituteData.value = {
    orderId: order.value._id,
    itemId: item._id,
    substituteItemId: item.substituteOptions[0]._id,
    substituteItemIds: item.substituteOptions.map((opt: any) => opt._id),
    substituteOptions: item.substituteOptions,
    originalItemName: item.name,
    substituteName: item.substituteOptions[0].name
  };
  showSubstituteReviewModal.value = true;
};
const isResolvingSubstitute = ref(false);
const selectedSubstituteOptionId = ref<string | null>(null);
const substituteNote = ref('');

const originalSubstituteItem = computed(() => {
  if (!substituteData.value || !order.value) return null;
  const id = substituteData.value.itemId;
  const matches = (i: any) => i._id === id || i.menuItem === id || i.product === id;
  let found = order.value.menuItems?.find(matches) || order.value.items?.find(matches);
  if (!found) {
    for (const pack of (order.value.packs || [])) {
      found = pack.items?.find(matches);
      if (found) break;
    }
  }
  return found;
});

const originalSubstituteItemPrice = computed(() => originalSubstituteItem.value?.price || 0);
const originalSubstituteItemQty = computed(() => originalSubstituteItem.value?.quantity || 1);

const getSubstitutePriceDiff = (optPrice: number) => {
  const originalSubtotal = originalSubstituteItemPrice.value * originalSubstituteItemQty.value;
  const newSubtotal = optPrice * originalSubstituteItemQty.value;
  return newSubtotal - originalSubtotal;
};

const getSubstituteSubmitText = () => {
  if (!selectedSubstituteOptionId.value) return 'Select an Option';
  const opt = substituteData.value?.substituteOptions?.find((o: any) => o._id === selectedSubstituteOptionId.value);
  if (!opt) return 'Accept Swap';
  const diff = getSubstitutePriceDiff(opt.price);
  if (diff > 0) {
    if (balance.value < diff) return 'Fund Wallet & Accept';
    return `Accept (Pay ₦${diff.toLocaleString()})`;
  }
  return 'Accept Swap';
};

const resolveSubstitute = async (accept: boolean) => {
  if (!substituteData.value) return;
  
  if (accept && !selectedSubstituteOptionId.value) {
    showToast({ title: 'Select an Option', message: 'Please select a substitute option to accept.', toastType: 'error' });
    return;
  }

  if (accept) {
    const opt = substituteData.value?.substituteOptions?.find((o: any) => o._id === selectedSubstituteOptionId.value);
    if (opt) {
      const diff = getSubstitutePriceDiff(opt.price);
      if (diff > 0 && balance.value < diff) {
        fundAmountNeeded.value = diff - balance.value;
        customTopupAmount.value = fundAmountNeeded.value;
        showSubstituteReviewModal.value = false;
        isFundModalOpen.value = true;
        return;
      }
    }
  }

  isResolvingSubstitute.value = true;
  try {
    await api.post(`/orders/${order.value._id}/substitute/resolve`, {
      itemId: substituteData.value.itemId,
      accept,
      substituteItemId: accept ? selectedSubstituteOptionId.value : '',
      note: accept ? substituteNote.value : undefined,
      itemName: substituteData.value.originalItemName
    });
    showToast({ 
      title: accept ? 'Substitute Accepted' : 'Substitute Declined', 
      message: accept ? 'The rider will pick up the new item.' : 'You will be refunded for this item.', 
      toastType: 'success' 
    });
    showSubstituteReviewModal.value = false;
    substituteData.value = null;
    selectedSubstituteOptionId.value = null;
    substituteNote.value = '';
    const res = await orders_api.getOrder(route.params.id as string);
    order.value = res.data;
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Action failed', toastType: 'error' });
  } finally {
    isResolvingSubstitute.value = false;
  }
};

const showTopupModal = ref(false);
const topupAmount = ref(0);
const isPayingTopup = ref(false);

const payTopup = async () => {
  if (balance.value < topupAmount.value) {
     fundAmountNeeded.value = topupAmount.value - balance.value;
     customTopupAmount.value = fundAmountNeeded.value;
     showTopupModal.value = false;
     isFundModalOpen.value = true;
     return;
  }
  isPayingTopup.value = true;
  try {
     // call topup endpoint, guessing the path based on backend
     await api.post(`/orders/${order.value._id}/custom/topup/pay`);
     showToast({ title: 'Success', message: 'Extra funds paid from wallet', toastType: 'success' });
     showTopupModal.value = false;
     const res = await orders_api.getOrder(route.params.id as string);
     order.value = res.data;
  } catch(e: any) {
     showToast({ title: 'Error', message: e.response?.data?.message || 'Topup failed', toastType: 'error' });
  } finally {
     isPayingTopup.value = false;
  }
};

const isFundModalOpen = ref(false);
const fundAmountNeeded = ref(0);
const customTopupAmount = ref(0);
const isInitializingTopup = ref(false);

const formattedTopupAmount = computed({
  get: () => customTopupAmount.value ? customTopupAmount.value.toLocaleString() : '',
  set: (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    customTopupAmount.value = raw ? parseInt(raw, 10) : 0;
  }
});

const initiateDirectWalletTopup = async () => {
  if (customTopupAmount.value < 50) {
    showToast({ title: 'Invalid Amount', message: 'Minimum funding amount is ₦50', toastType: 'error' });
    return;
  }
  isInitializingTopup.value = true;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_order_autopay', order.value?._id || (route.params.id as string));
    }
    const currentOrigin = window.location.origin;
    const currentPath = window.location.pathname;
    const data = await initializePayment({
      amount: customTopupAmount.value,
      email: user.value?.email,
      callback_url: `${currentOrigin}${currentPath}?wallet_topup=true&order_id=${order.value?._id || route.params.id}`,
      metadata: {
        type: 'wallet_topup',
        userId: user.value?._id,
        orderId: order.value?._id || route.params.id,
        autoPay: true
      }
    });

    const authUrl = data?.data?.authorization_url || data?.authorization_url;
    if (authUrl) {
      window.location.href = authUrl;
    } else {
      throw new Error('Could not get payment authorization URL');
    }
  } catch (e: any) {
    showToast({ title: 'Top-up Error', message: e.message || 'Failed to initialize payment', toastType: 'error' });
  } finally {
    isInitializingTopup.value = false;
  }
};

const payForErrandWithWallet = async () => {
  const orderTotal = Number(order.value?.total || 0);
  const currentBalance = Number(balance.value || 0);
  if (currentBalance < orderTotal) {
    fundAmountNeeded.value = orderTotal - currentBalance;
    customTopupAmount.value = fundAmountNeeded.value;
    isFundModalOpen.value = true;
    return;
  }

  isPayingWithWallet.value = true;
  try {
    const res = await payWithWallet(order.value._id);
    showToast({ title: 'Payment Successful', message: 'Errand escrow paid via wallet successfully!', toastType: 'success' });
    order.value = res?.data || res;
    
    // Auto-refresh user balance
    try {
      await fetchWallet();
    } catch(e) {}
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not pay with wallet', toastType: 'error' });
  } finally {
    isPayingWithWallet.value = false;
  }
};

const submitRatings = async () => {
  isSubmittingRating.value = true;
  try {
    await orders_api.rateOrder(order.value._id, ratingForm);
    showToast({
      title: "Feedback Saved! 🎉",
      message: "You've earned 20 points! Thank you for helping us improve campus deliveries.",
      toastType: "success"
    });
    const res = await orders_api.getOrder(route.params.id as string);
    order.value = res.data;
  } catch (e) {
    showToast({
      title: "Rating Failed",
      message: "We couldn't save your feedback. Please try again later.",
      toastType: "error"
    });
  } finally {
    isSubmittingRating.value = false;
  }
};

const approveReconciliation = async () => {
  isApprovingReconciliation.value = true;
  try {
    await orders_api.approveReconciliation(order.value._id);
    showToast({ title: 'Approved!', message: 'Reconciliation approved successfully.', toastType: 'success' });
    const res = await orders_api.getOrder(route.params.id as string);
    order.value = res.data;
    try {
      await fetchWallet();
    } catch(e) {}
  } catch (e: any) {
    showToast({ title: 'Error', message: e.response?.data?.message || 'Could not approve reconciliation', toastType: 'error' });
  } finally {
    isApprovingReconciliation.value = false;
  }
};

const copyAccountDetails = () => {
  if (!order.value?.erranderDetails) return;
  const { bankName, accountNumber, accountName } = order.value.erranderDetails;
  const text = `${bankName}\n${accountNumber}\n${accountName}`;
  navigator.clipboard.writeText(text);
  showToast({ title: 'Copied!', message: 'Account details copied to clipboard.', toastType: 'success' });
};

const copyVerificationCode = async () => {
  if (!order.value?.deliveryPin) return;
  try {
    await navigator.clipboard.writeText(order.value.deliveryPin);
    showToast({ title: 'Copied!', message: 'Verification code copied to clipboard.', toastType: 'success' });
  } catch (err) {
    showToast({ title: 'Failed', message: 'Could not copy code.', toastType: 'error' });
  }
};

;

const showArrivalModal = ref(false);
const hasSeenArrivalModal = ref(false);

const closeArrivalModal = () => {
  showArrivalModal.value = false;
  hasSeenArrivalModal.value = true;
};

const copyVerificationCodeAndClose = async () => {
  await copyVerificationCode();
  closeArrivalModal();
};

watch(() => order.value?.status, (newStatus) => {
  if (['in_transit', 'picked_up'].includes(newStatus) && !hasSeenArrivalModal.value) {
    showArrivalModal.value = true;
  }
}, { immediate: true });

// ── Ping Alert Banner ──
const showPingBanner = ref(false);
const pingBannerData = ref<{ senderName?: string; body?: string }>({});
let pingBannerTimeout: any;

const handlePingReceived = (event: Event) => {
  const detail = (event as CustomEvent).detail;
  if (!detail) return;
  if (detail.orderId && detail.orderId !== route.params.id) return;
  
  pingBannerData.value = {
    senderName: detail.senderName || 'Someone',
    body: detail.body || 'Please check your order now'
  };
  showPingBanner.value = true;
  
  clearTimeout(pingBannerTimeout);
  pingBannerTimeout = setTimeout(() => {
    showPingBanner.value = false;
  }, 12000);
};

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('errandr:ping-received', handlePingReceived);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('errandr:ping-received', handlePingReceived);
  }
  clearTimeout(pingBannerTimeout);
});

/*
 * Navigating between two dashboard orders may reuse this page component.
 * Clear the previous order and its chat immediately, then load the new one.
 * The page key above is the primary fix; this guard keeps the data layer safe
 * even if a router transition does not remount the page.
 */
watch(
  () => route.params.id,
  async (newId, oldId) => {
    if (!newId || newId === oldId) return;
    isChatOpen.value = false;
    chatReceiverId.value = '';
    chatReceiverName.value = '';
    chatReceiverAvatar.value = '';
    isDelayed.value = false;
    showSupportModal.value = false;
    showPostDeliveryModal.value = false;
    showCancelOrderModal.value = false;
    order.value = null;
    clearTimeout(supportTimer);
    try {
      await fetchOrder();
      setupSupportTimer();
      if (order.value?.erranderLocation?.coordinates) {
        erranderLocation.value = order.value.erranderLocation.coordinates;
      }
      checkAutoOpenChat();
    } catch (e) {
      console.error('Failed to load the new order after route change', e);
    }
  },
);

// Order Tracking Stepper Logic
const CUSTOM_ERRAND_STEPS = [
  { status: 'pending', label: 'Broadcast', description: 'Waiting for riders to respond' },
  { status: 'awaiting_payment', label: 'Negotiated', description: 'Waiting for payment' },
  { status: 'confirmed', label: 'In Progress', description: 'Rider is currently running your errand' },
  { status: 'picked_up', label: 'Picked Up', description: 'Rider has picked up the items' },
  { status: 'in_transit', label: 'On the Way', description: 'Rider is on their way with the items' },
  { status: 'delivered', label: 'Delivered', description: 'Errand completed successfully' }
];

const getStatusIndex = (status: string, stepsArray: any[]) => {
  const mappedStatus = status === 'awaiting_payment_confirmation' ? 'awaiting_payment' : status;
  return stepsArray.findIndex(s => s.status === mappedStatus);
};

const isStepCompletedCustom = (stepStatus: string, stepsArray: any[]) => {
  if (!order.value?.status) return false;
  if (stepStatus === 'delivered' && order.value.status === 'delivered') return true;
  const currentIdx = getStatusIndex(order.value.status, stepsArray);
  const stepIdx = getStatusIndex(stepStatus, stepsArray);
  return stepIdx < currentIdx;
};

const isStepCurrentCustom = (stepStatus: string) => {
  if (!order.value?.status) return false;
  const currentMappedStatus = order.value.status === 'awaiting_payment_confirmation' ? 'awaiting_payment' : order.value.status;
  return stepStatus === currentMappedStatus;
};


// ─── Hero state ───
// One source of truth for the hero copy, so the title, subtitle and colour can never disagree.
const STATUS_COPY: Record<string, { title: string; sub: string }> = {
  pending: { title: 'Order received', sub: 'We are passing it to the store now.' },
  negotiating: { title: 'Finding you a rider', sub: 'A rider is reviewing the fee you proposed.' },
  awaiting_payment: { title: 'Waiting for payment', sub: 'A rider can only be sent once this is paid.' },
  awaiting_payment_confirmation: { title: 'Checking your payment', sub: 'This usually takes a minute.' },
  confirmed: { title: 'Order confirmed', sub: 'The store has accepted your order.' },
  preparing: { title: 'Being prepared', sub: 'The store is putting your order together.' },
  scheduled: { title: 'Order scheduled', sub: 'This order is paid. We will start preparing it at your chosen time.' },
  ready_for_pickup: { title: 'Ready for pickup', sub: 'A rider is on the way to collect it.' },
  picked_up: { title: 'On the way to you', sub: 'Your rider has it and is heading over.' },
  in_transit: { title: 'On the way to you', sub: 'Your rider has it and is heading over.' },
  interception_in_progress: { title: 'Handing over', sub: 'Another rider is taking it the rest of the way.' },
  delivered: { title: 'Delivered', sub: 'That is done. Thanks for ordering.' },
  cancelled: { title: 'Order cancelled', sub: 'This order was cancelled and will not be delivered.' },
  refunded: { title: 'Refunded', sub: 'The money has been returned to your wallet.' },
};

const isCancelled = computed(() => ['cancelled', 'refunded'].includes(String(order.value?.status || '').toLowerCase()));

/** Failures at the store are not the student's fault, so say so warmly and give them a next step. */
const wasStoreUnavailable = computed(() => {
  if (!isCancelled.value) return false;
  const reason = String(order.value?.cancelReason || '').toLowerCase();
  return /(store|item|unavailable|closed|could not fulfil|vendor)/.test(reason);
});

const heroCopy = computed(() => {
  if (wasStoreUnavailable.value) {
    return {
      title: 'That store could not fulfil this one.',
      sub: 'Your money is back, and nothing else is due. Start a fresh order whenever you are ready.',
    };
  }
  return STATUS_COPY[String(order.value?.status || '').toLowerCase()] || {
    title: String(order.value?.status || 'Order').replace(/_/g, ' '),
    sub: 'We are updating this as it moves.',
  };
});

const heroTitle = computed(() => heroCopy.value.title);
const heroSubtitle = computed(() => heroCopy.value.sub);
const heroLabel = computed(() => String(order.value?.status || '').replace(/_/g, ' '));

/** Colour follows the state: live is orange, done is green, cancelled is red, waiting is amber. */
const heroTone = computed(() => {
  const st = String(order.value?.status || '').toLowerCase();
  if (['cancelled', 'refunded', 'failed', 'disputed'].includes(st)) return 'tone-cancel';
  if (st === 'delivered') return 'tone-done';
  if (['awaiting_payment', 'awaiting_payment_confirmation', 'pending', 'negotiating', 'scheduled'].includes(st)) return 'tone-wait';
  return 'tone-live';
});

const CUSTOMER_CANCELABLE_STATUSES = [
  'pending',
  'awaiting_payment',
  'awaiting_payment_confirmation',
  'negotiating',
  'scheduled',
  'confirmed',
  'preparing',
  'ready_for_pickup',
];

const canCancelOrder = computed(() => {
  const o: any = order.value;
  if (!o) return false;
  if (!CUSTOMER_CANCELABLE_STATUSES.includes(String(o.status || '').toLowerCase())) return false;
  const stores = Array.isArray(o.vendors) ? o.vendors : [];
  return !stores.some((group: any) => {
    const status = String(group?.status || '').toLowerCase();
    return (
      Boolean(group?.pickedUpAt) ||
      ['picked_up', 'in_transit', 'delivered'].includes(status) ||
      String(group?.payoutStatus || '').toLowerCase() === 'paid'
    );
  });
});

const closeCancelOrderModal = () => {
  if (cancelling.value) return;
  showCancelOrderModal.value = false;
};

const confirmCancelOrder = async () => {
  if (!order.value?._id) return;
  cancelling.value = true;
  try {
    await orders_api.cancelOrder(String(order.value._id), 'Cancelled by customer before pickup');
    showCancelOrderModal.value = false;
    showToast({
      title: 'Order cancelled',
      message: 'Your order has been cancelled. Any payment made will be returned.',
      toastType: 'success',
    });
    await fetchOrder();
  } catch (e: any) {
    showToast({
      title: 'Could not cancel order',
      message: e?.response?.data?.message || e?.data?.message || e?.message || 'Please try again.',
      toastType: 'error',
    });
  } finally {
    cancelling.value = false;
  }
};

/** A refund note only when there is something real to say. */
const refundNote = computed(() => {
  const amount = Number((order.value as any)?.refundAmount || 0);
  if (amount > 0) return `₦${amount.toLocaleString()} has been returned to your wallet.`;
  const st = String(order.value?.status || '').toLowerCase();
  if (st === 'refunded') return 'The money has been returned to your wallet.';
  return '';
});

/** Map and delivery code are only useful while someone is actually carrying the order. */
const riderEnRoute = computed(() => {
  const st = String(order.value?.status || '').toLowerCase();
  return ['picked_up', 'in_transit', 'interception_in_progress'].includes(st);
});

const orderSteps = computed(() => {
  if (order.value?.type === 'custom_errand') {
    return CUSTOM_ERRAND_STEPS.map(s => ({
      ...s,
      _completed: isStepCompletedCustom(s.status, CUSTOM_ERRAND_STEPS),
      _current: isStepCurrentCustom(s.status)
    }));
  }
  
  const status = order.value?.status;
  const isNegotiated = order.value?.locationType === 'campus_environs' || order.value?.proposedDeliveryFee;
  const hasErrander = !!order.value?.errander;
  
  // For negotiated marketplace orders, the flow includes awaiting_payment
  const completedStatuses = ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'in_transit', 'delivered'];
  const isCompleted = (s: string) => {
    const statusOrder = ['pending', 'negotiating', 'awaiting_payment', 'confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'in_transit', 'delivered'];
    const currentIdx = statusOrder.indexOf(status);
    const stepIdx = statusOrder.indexOf(s);
    return stepIdx < currentIdx;
  };
  
  return [
    { 
      label: order.value?.isPreOrder ? 'Scheduled' : 'Order Placed', 
      _completed: status !== 'scheduled', 
      _current: status === 'scheduled' 
    },
    { 
      label: 'Preparing', 
      _completed: ['ready_for_pickup', 'picked_up', 'in_transit', 'delivered'].includes(status),
      _current: ['confirmed', 'preparing'].includes(status)
    },
    {
      label: hasErrander ? 'Rider Assigned' : (isNegotiated && ['negotiating', 'awaiting_payment'].includes(status) ? 'Finding Rider...' : 'Rider Assigned'),
      _completed: hasErrander && completedStatuses.includes(status),
      _current: (hasErrander && ['confirmed', 'preparing'].includes(status)) || ['negotiating', 'awaiting_payment'].includes(status)
    },
    { 
      label: 'On Way', 
      _completed: ['delivered'].includes(status),
      _current: ['picked_up', 'in_transit'].includes(status)
    },
    { 
      label: 'Delivered', 
      _completed: status === 'delivered',
      _current: status === 'delivered'
    }
  ];
});

/*
 * Where the journey currently stands.
 *
 * `_current` drives the dot; the caption and the progress fill use the same index, so the
 * three can never disagree.
 */
const currentStepIndex = computed(() => {
  const steps = orderSteps.value;
  const current = steps.findIndex((step: any) => step._current);
  if (current >= 0) return current;
  const lastDone = steps.reduce((acc: number, step: any, index: number) => (step._completed ? index : acc), 0);
  return Math.min(lastDone, steps.length - 1);
});

const currentStep = computed(() => orderSteps.value[currentStepIndex.value] || orderSteps.value[0]);

const stepProgress = computed(() => {
  const total = Math.max(1, orderSteps.value.length - 1);
  return Math.min(1, Math.max(0, currentStepIndex.value / total));
});

useHead({ title: 'Order Details - Errandr' });
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>

<style scoped>
/* TRACKER — one hero that carries status, colour and progress. */

.hero {
  border-radius: var(--dash-radius);
  padding: 22px;
  margin-bottom: 18px;
  border: 1px solid var(--dash-line);
  background: var(--dash-surface);
  --hero-accent: var(--dash-accent);
  --hero-ink: var(--dash-ink);
}

.hero.tone-live {
  background: var(--dash-ink);
  border-color: var(--dash-ink);
  --hero-ink: #fff;
  --hero-accent: #f26a2e;
}

.hero.tone-done {
  background: rgba(22, 163, 74, 0.08);
  border-color: rgba(22, 163, 74, 0.32);
  --hero-accent: #16a34a;
}

.hero.tone-cancel {
  background: rgba(220, 38, 38, 0.07);
  border-color: rgba(220, 38, 38, 0.3);
  --hero-accent: #dc2626;
}

.hero.tone-wait {
  background: rgba(217, 119, 6, 0.08);
  border-color: rgba(217, 119, 6, 0.3);
  --hero-accent: #d97706;
}

.hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hero-id {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--hero-ink);
  opacity: 0.65;
}

.hero-state {
  font-size: 13px;
  font-weight: 750;
  text-transform: capitalize;
  padding: 4px 10px;
  border-radius: 999px;
  color: #fff;
  background: var(--hero-accent);
}

.hero-title {
  margin: 10px 0 0;
  font-size: clamp(24px, 5vw, 34px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--hero-ink);
}

.hero-sub {
  margin: 6px 0 0;
  font-size: 15px;
  color: var(--hero-ink);
  opacity: 0.72;
  max-width: 60ch;
}

.hero-refund {
  margin: 12px 0 0;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 15px;
  font-weight: 700;
  color: var(--hero-ink);
}

.steps {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
  display: flex;
  gap: 4px;
  align-items: flex-start;
}

.step {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  padding-top: 22px;
  font-size: 12.5px;
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--hero-ink);
  opacity: 0.42;
}

.step::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 0;
  right: 0;
  height: 2px;
  background: currentColor;
  opacity: 0.28;
}

.step:first-child::before {
  border-radius: 999px 0 0 999px;
}

.step:last-child::before {
  /* A line after the final dot points at nothing. */
  display: none;
}

.step.done,
.step.current {
  opacity: 1;
}

.step.done::before {
  /* Only the segment behind the current dot is complete; the one after it is not. */
  background: var(--hero-accent);
  opacity: 1;
}

.step-dot {
  position: absolute;
  top: 0;
  left: 0;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: currentColor;
  opacity: 0.3;
  color: inherit;
}

.step.done .step-dot {
  background: var(--hero-accent);
  color: #fff;
  opacity: 1;
}

.step.current .step-dot {
  background: var(--hero-accent);
  color: #fff;
  opacity: 1;
  box-shadow: 0 0 0 4px rgba(242, 106, 46, 0.22);
}

.step-num {
  font-size: 9px;
  font-weight: 800;
  line-height: 1;
}

/* The caption is the phone's version of the labels, so desktop keeps the row of labels. */
.step-caption {
  display: none;
}

/*
 * PHONES — the tracker is part of the page, not a card inside a card.
 *
 * The hero bleeds to both edges (the layout already insets the page by 16px), the labels are
 * replaced by a single caption under a six-node track, and no label can ever wrap mid-word.
 */
@media (max-width: 639px) {
  .hero {
    margin-left: -16px;
    margin-right: -16px;
    margin-bottom: 14px;
    padding: 18px 16px 16px;
    border: 0;
    border-radius: 0;
  }

  .hero-title {
    font-size: 26px;
  }

  .hero-sub {
    font-size: 14px;
  }

  .steps {
    position: relative;
    justify-content: space-between;
    align-items: center;
    gap: 0;
    margin-top: 18px;
  }

  .steps::before,
  .steps::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 7px;
    height: 2px;
    transform: translateY(-50%);
    border-radius: 999px;
  }

  .steps::before {
    right: 7px;
    background: var(--hero-ink);
    opacity: 0.18;
  }

  .steps::after {
    width: calc((100% - 14px) * var(--step-progress, 0));
    background: var(--hero-accent);
  }

  .step {
    flex: 0 0 auto;
    width: 14px;
    padding-top: 0;
    opacity: 1;
  }

  .step::before {
    display: none;
  }

  .step-label {
    display: none;
  }

  .step-dot {
    position: static;
    width: 14px;
    height: 14px;
    background: var(--hero-ink);
    opacity: 0.22;
  }

  .step.done .step-dot,
  .step.current .step-dot {
    background: var(--hero-accent);
    opacity: 1;
  }

  .step.current .step-dot {
    box-shadow: 0 0 0 4px rgba(242, 106, 46, 0.18);
    animation: stepPulse 2.4s ease-in-out infinite;
  }

  .step-caption {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-top: 12px;
  }

  .step-caption-now {
    font-size: 13px;
    font-weight: 750;
    color: var(--hero-ink);
  }

  .step-caption-meta {
    font-size: 11.5px;
    font-weight: 650;
    color: var(--hero-ink);
    opacity: 0.55;
  }
}

@keyframes stepPulse {
  0%, 100% { box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16); }
  50% { box-shadow: 0 0 0 6px rgba(242, 106, 46, 0.06); }
}

</style>
