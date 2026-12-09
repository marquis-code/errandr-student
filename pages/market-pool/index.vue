<template>
  <div style="color-scheme: light;" class="min-h-screen bg-[#F8F9FA] pb-28 text-gray-900">
    <!-- Clean Sticky Header -->
    <header class="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div class="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back to home"
            @click="$router.push('/')"
            class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft class="w-5 h-5" aria-hidden="true" />
          </button>
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-base sm:text-lg font-extrabold text-gray-900 leading-tight truncate">
                {{ campaign?.title || 'Market Pool' }}
              </h1>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border"
                :class="poolStatusPill.classes"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="poolStatusPill.dot"></span>
                {{ poolStatusPill.label }}
              </span>
            </div>
            <p class="text-[11px] font-medium text-gray-500 truncate mt-0.5">
              Bulk campus foodstuffs at wholesale prices
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="$router.push('/market-pool/orders')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors cursor-pointer"
          >
            <ClipboardList class="w-3.5 h-3.5 text-[#FF5C1A]" aria-hidden="true" />
            <span class="hidden sm:inline">My Pool Orders</span>
            <span class="sm:hidden">Orders</span>
          </button>

          <button
            type="button"
            aria-label="Open pool cart"
            @click="$router.push('/market-pool/checkout')"
            class="relative w-9 h-9 rounded-full bg-[#FFF4EE] border border-orange-200/70 hover:bg-orange-100 text-[#FF5C1A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ShoppingCart class="w-4 h-4" aria-hidden="true" />
            <span
              v-if="marketStore.cartItemCount > 0"
              class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#FF5C1A] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-white tabular-nums"
            >
              {{ marketStore.cartItemCount }}
            </span>
          </button>
        </div>
      </div>
    </header>

    <div class="max-w-6xl mx-auto px-3.5 sm:px-4 pt-4">
      <!-- Loading State -->
      <div v-if="loading" class="space-y-4">
        <div class="h-36 rounded-2xl bg-white border border-gray-100 animate-pulse p-5"></div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div v-for="n in 4" :key="n" class="h-56 rounded-2xl bg-white border border-gray-100 animate-pulse"></div>
        </div>
      </div>

      <!-- Closed Pool State (Honest, Helpful, Actionable) -->
      <div v-else-if="!campaign || isPoolExpired" class="space-y-4">
        <section class="bg-white rounded-3xl border border-gray-200/70 p-6 sm:p-8 text-center shadow-xs">
          <div class="w-16 h-16 rounded-2xl bg-[#FFF4EE] border border-orange-100 text-[#FF5C1A] flex items-center justify-center mx-auto mb-4">
            <Lock class="w-7 h-7" aria-hidden="true" />
          </div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-[11px] font-bold uppercase tracking-wider mb-2">
            Next Pool Window: Mondays 8:00 AM
          </span>
          <h2 class="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            Market Pool Is Currently Closed
          </h2>
          <p class="text-xs sm:text-sm text-gray-500 mt-1.5 max-w-md mx-auto leading-relaxed">
            Our weekly wholesale window has closed while we procure and deliver active orders. Check back Monday morning at 8 AM to join the next batch.
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-2.5 mt-6 max-w-md mx-auto">
            <button
              type="button"
              @click="$router.push('/market-pool/orders')"
              class="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-sm font-bold shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] transition-all cursor-pointer"
            >
              <ClipboardList class="w-4 h-4" aria-hidden="true" />
              <span>View My Pool Orders</span>
            </button>
            <button
              type="button"
              @click="$router.push('/')"
              class="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold transition-colors cursor-pointer"
            >
              <span>Browse Vendors</span>
            </button>
          </div>
        </section>

        <!-- How Market Pool Works (clean 3-step explainer) -->
        <section class="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">How Market Pool Works</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="p-3.5 rounded-xl bg-[#FAFAFA] border border-gray-100 flex items-start gap-3">
              <div class="w-8 h-8 rounded-lg bg-[#FFF4EE] text-[#FF5C1A] font-extrabold text-xs flex items-center justify-center shrink-0">1</div>
              <div>
                <p class="text-sm font-bold text-gray-900">Order Wholesale</p>
                <p class="text-xs text-gray-500 mt-0.5 leading-snug">Pick staples like rice, beans &amp; eggs while the pool is open.</p>
              </div>
            </div>
            <div class="p-3.5 rounded-xl bg-[#FAFAFA] border border-gray-100 flex items-start gap-3">
              <div class="w-8 h-8 rounded-lg bg-[#FFF4EE] text-[#FF5C1A] font-extrabold text-xs flex items-center justify-center shrink-0">2</div>
              <div>
                <p class="text-sm font-bold text-gray-900">We Buy &amp; Pack</p>
                <p class="text-xs text-gray-500 mt-0.5 leading-snug">Our team buys in bulk from major markets and packs your exact measure.</p>
              </div>
            </div>
            <div class="p-3.5 rounded-xl bg-[#FAFAFA] border border-gray-100 flex items-start gap-3">
              <div class="w-8 h-8 rounded-lg bg-[#FFF4EE] text-[#FF5C1A] font-extrabold text-xs flex items-center justify-center shrink-0">3</div>
              <div>
                <p class="text-sm font-bold text-gray-900">Campus Drop-off</p>
                <p class="text-xs text-gray-500 mt-0.5 leading-snug">Choose your preferred Saturday delivery slot to you or a proxy.</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Active Campaign Storefront -->
      <div v-else class="space-y-4">
        <!-- Hero Banner with Live Countdown Tiles -->
        <section class="rounded-3xl bg-gradient-to-br from-[#FFF6F0] via-white to-white border border-orange-200/70 p-4 sm:p-5 shadow-xs">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-1.5 min-w-0">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF0E6] border border-orange-200/70 text-[10.5px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                <TrendingDown class="w-3.5 h-3.5 text-[#FF5C1A]" aria-hidden="true" />
                Save Up to 40% Wholesale
              </div>
              <h2 class="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
                Buy Bulk, Pay Less Together
              </h2>
              <p class="text-xs sm:text-sm text-gray-600 max-w-xl leading-relaxed">
                Shop this week's bulk food pool — we source wholesale and deliver straight to your hostel slot.
              </p>
            </div>

            <!-- Structured Countdown Grid -->
            <div class="bg-white rounded-2xl border border-orange-100 p-3 shrink-0 shadow-2xs">
              <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                <Clock class="w-3 h-3 text-[#FF5C1A]" aria-hidden="true" />
                Pool Closes In
              </p>
              <div class="grid grid-cols-4 gap-1.5 min-w-[208px]">
                <div
                  v-for="unit in countdownUnits"
                  :key="unit.label"
                  class="rounded-xl bg-[#FFF7F2] border border-orange-100/80 px-2 py-1.5 text-center"
                >
                  <p class="text-sm font-black text-[#FF5C1A] tabular-nums leading-tight">{{ unit.value }}</p>
                  <p class="text-[9.5px] font-bold uppercase text-gray-500 mt-0.5">{{ unit.label }}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Search & Category Filter Bar -->
        <div class="space-y-2.5">
          <div class="relative">
            <Search class="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search rice, beans, eggs, noodles..."
              class="w-full bg-white border border-gray-200/80 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 rounded-xl pl-9 pr-9 py-2.5 text-sm font-medium text-gray-900 placeholder:text-gray-400 outline-none transition-all"
            />
            <button
              v-if="searchQuery"
              type="button"
              aria-label="Clear search"
              @click="searchQuery = ''"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div class="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
            <button
              type="button"
              @click="activeCategory = 'All'"
              class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer"
              :class="activeCategory === 'All' ? 'bg-[#FF5C1A] text-white border-[#FF5C1A]' : 'bg-white text-gray-600 border-gray-200/80 hover:border-gray-300'"
            >
              All ({{ items.length }})
            </button>
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              @click="activeCategory = cat"
              class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer"
              :class="activeCategory === cat ? 'bg-[#FF5C1A] text-white border-[#FF5C1A]' : 'bg-white text-gray-600 border-gray-200/80 hover:border-gray-300'"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <!-- Product Grid -->
        <div v-if="filteredItems.length > 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
          <article
            v-for="item in filteredItems"
            :key="item._id"
            class="bg-white rounded-2xl border border-gray-100 shadow-2xs overflow-hidden flex flex-col hover:border-orange-200 hover:shadow-md transition-all cursor-pointer group"
            @click="openProductModal(item)"
          >
            <div class="h-40 bg-[#F5F6F8] relative overflow-hidden">
              <template v-if="(item.images && item.images.length > 0) || item.imageUrl">
                <div
                  class="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide w-full h-full"
                  @scroll="handleScroll($event, item._id)"
                >
                  <div
                    v-for="(img, idx) in (item.images?.length ? item.images : [item.imageUrl])"
                    :key="idx"
                    class="min-w-full h-full snap-center shrink-0"
                  >
                    <img
                      :src="typeof img === 'string' ? img : img?.url"
                      :alt="item.name"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </div>
                <div
                  v-if="(item.images?.length || 0) > 1"
                  class="absolute top-2 left-2 flex gap-1 z-10 bg-black/45 px-2 py-1 rounded-full backdrop-blur-sm items-center"
                >
                  <span
                    v-for="(img, idx) in item.images"
                    :key="'dot-' + idx"
                    class="h-1.5 rounded-full transition-all duration-300"
                    :class="(activeIndices[item._id] || 0) === idx ? 'bg-white w-3' : 'bg-white/45 w-1.5'"
                  ></span>
                </div>
              </template>
              <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                <ShoppingBag class="w-10 h-10" aria-hidden="true" />
              </div>

              <div
                v-if="item.sourceLocation"
                class="absolute top-2 right-2 bg-emerald-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
              >
                <CheckCircle2 class="w-3 h-3" aria-hidden="true" />
                {{ item.sourceLocation }}
              </div>

              <div class="absolute bottom-2 left-2 flex flex-wrap gap-1">
                <span class="bg-gray-900/75 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {{ item.studentQuantity }}
                </span>
                <span
                  v-if="item.weightEstimate"
                  class="bg-[#FF5C1A]/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md"
                >
                  {{ item.weightEstimate }}
                </span>
              </div>
            </div>

            <div class="p-3 flex-1 flex flex-col">
              <h3 class="text-sm font-bold text-gray-900 leading-tight mb-1 line-clamp-1">{{ item.name }}</h3>
              <p class="text-[11px] text-gray-500 line-clamp-2 mb-2.5 flex-1 leading-snug">{{ item.description }}</p>

              <!-- Pool Funding Bar -->
              <div v-if="item.targetQuantity > 0" class="mb-2.5">
                <div class="flex justify-between text-[9.5px] mb-1 font-bold uppercase tracking-wide">
                  <span class="text-gray-600 tabular-nums">
                    {{ Math.min(Math.round((item.currentQuantity / item.targetQuantity) * 100), 100) }}% Funded
                  </span>
                  <span v-if="item.targetQuantity - item.currentQuantity > 0" class="text-[#FF5C1A]">
                    {{ item.targetQuantity - item.currentQuantity }} left
                  </span>
                  <span v-else class="text-emerald-600">Unlocked</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    class="bg-[#FF5C1A] h-1.5 rounded-full transition-all duration-500"
                    :style="{ width: `${Math.min((item.currentQuantity / item.targetQuantity) * 100, 100)}%` }"
                  ></div>
                </div>
              </div>

              <div class="flex items-end justify-between mt-auto pt-2 border-t border-gray-100 gap-2">
                <div>
                  <p class="text-[10px] text-gray-400 line-through tabular-nums">₦{{ Math.round(item.appPrice * 1.3).toLocaleString() }}</p>
                  <p class="text-sm font-black text-[#FF5C1A] tabular-nums">₦{{ item.appPrice.toLocaleString() }}</p>
                </div>
                <button
                  type="button"
                  :aria-label="`Add ${item.name} to cart`"
                  @click.stop="openAddToCartModal(item)"
                  class="px-2.5 py-1.5 rounded-xl bg-[#FFF4EE] hover:bg-[#FF5C1A] text-[#FF5C1A] hover:text-white border border-orange-200/70 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p class="text-sm font-bold text-gray-900">No matching items found</p>
          <p class="text-xs text-gray-500 mt-1">Try another search or request a custom item below.</p>
        </div>

        <!-- Custom Request CTA -->
        <section class="mt-6 p-5 bg-white rounded-2xl border border-orange-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 class="font-extrabold text-sm sm:text-base text-gray-900">Don't see a staple you need?</h3>
            <p class="text-xs sm:text-sm text-gray-500 mt-0.5">
              Request any bulk item and we'll look into adding it to this week's pool.
            </p>
          </div>
          <button
            type="button"
            @click="showRequestModal = true"
            class="px-5 py-2.5 bg-[#FFF4EE] hover:bg-[#FF5C1A] text-[#FF5C1A] hover:text-white border border-orange-200 text-xs sm:text-sm font-bold rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            Request Custom Item
          </button>
        </section>
      </div>
    </div>

    <!-- Floating Mobile/Desktop Pool Cart Bar -->
    <div
      v-if="marketStore.cartItemCount > 0 && campaign && !isPoolExpired"
      class="fixed bottom-[max(14px,env(safe-area-inset-bottom))] left-3.5 right-3.5 z-40 max-w-xl mx-auto"
    >
      <button
        type="button"
        @click="$router.push('/market-pool/checkout')"
        class="w-full bg-[#FF5C1A] hover:bg-[#e54e12] text-white rounded-2xl px-4 py-3.5 shadow-[0_10px_28px_rgba(255,92,26,0.38)] flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer"
      >
        <div class="flex items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-lg bg-white/20 text-xs font-extrabold tabular-nums">
            {{ marketStore.cartItemCount }} {{ marketStore.cartItemCount === 1 ? 'item' : 'items' }}
          </span>
          <span class="text-sm font-bold">Proceed to Checkout</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-sm font-black tabular-nums">₦{{ marketStore.cartTotal.toLocaleString() }}</span>
          <ArrowRight class="w-4 h-4" aria-hidden="true" />
        </div>
      </button>
    </div>

    <!-- Request Custom Item Modal (Bottom Sheet on Mobile) -->
    <Teleport to="body">
      <div
        v-if="showRequestModal"
        style="color-scheme: light;"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
        @click.self="showRequestModal = false"
      >
        <div class="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-slide-up">
          <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 class="font-extrabold text-base text-gray-900">Request Custom Item</h3>
              <p class="text-xs text-gray-500 mt-0.5">Tell us what staple you'd like in the pool</p>
            </div>
            <button
              type="button"
              aria-label="Close modal"
              @click="showRequestModal = false"
              class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div class="p-5 space-y-4">
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1.5">Item Name</label>
              <input
                v-model="requestForm.itemName"
                type="text"
                placeholder="e.g. Sweet Potatoes"
                class="w-full bg-white text-gray-900 rounded-xl border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 px-3.5 py-2.5 text-sm font-medium outline-none"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1.5">Target Quantity / Measurement</label>
              <input
                v-model="requestForm.desiredQuantity"
                type="text"
                placeholder="e.g. 1 Paint Bucket"
                class="w-full bg-white text-gray-900 rounded-xl border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 px-3.5 py-2.5 text-sm font-medium outline-none"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1.5">Additional Details</label>
              <textarea
                v-model="requestForm.description"
                rows="3"
                placeholder="Any specific brand or preference?"
                class="w-full bg-white text-gray-900 rounded-xl border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 px-3.5 py-2.5 text-sm font-medium outline-none resize-none"
              ></textarea>
            </div>
          </div>
          <div class="px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-[#FAFAFA] border-t border-gray-100 flex gap-2.5">
            <button
              type="button"
              @click="showRequestModal = false"
              class="flex-1 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="submitRequest"
              :disabled="submittingRequest"
              class="flex-1 py-3 text-sm font-bold text-white bg-[#FF5C1A] hover:bg-[#e54e12] rounded-xl transition-colors disabled:opacity-60 cursor-pointer"
            >
              {{ submittingRequest ? 'Sending...' : 'Submit Request' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Add To Cart Bottom Sheet Modal -->
    <Teleport to="body">
      <div
        v-if="showAddToCartModal"
        style="color-scheme: light;"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
        @click.self="closeAddToCartModal"
      >
        <div class="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
          <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 class="font-extrabold text-base text-gray-900">Add to Pool Cart</h3>
            <button
              type="button"
              aria-label="Close modal"
              @click="closeAddToCartModal"
              class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div v-if="selectedItem" class="p-5 space-y-4">
            <div class="flex items-center gap-3.5 bg-[#FAFAFA] p-3 rounded-2xl border border-gray-100">
              <div class="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                <img v-if="getProductThumb(selectedItem)" :src="getProductThumb(selectedItem)" class="w-full h-full object-cover" />
                <ShoppingBag v-else class="w-6 h-6 text-gray-300" aria-hidden="true" />
              </div>
              <div class="min-w-0">
                <h4 class="font-bold text-sm text-gray-900 leading-tight truncate">{{ selectedItem.name }}</h4>
                <p class="text-xs text-gray-500 mt-0.5">{{ selectedItem.studentQuantity }}</p>
                <p class="text-sm font-extrabold text-[#FF5C1A] mt-1 tabular-nums">₦{{ selectedItem.appPrice.toLocaleString() }}</p>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 mb-2">Quantity</label>
              <div class="inline-flex items-center gap-3 bg-[#FAFAFA] border border-gray-200/80 rounded-xl p-1">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  @click="cartForm.quantity > 1 ? cartForm.quantity-- : null"
                  :disabled="cartForm.quantity <= 1"
                  class="w-9 h-9 rounded-lg bg-white border border-gray-200/70 flex items-center justify-center text-gray-700 hover:text-[#FF5C1A] font-bold disabled:opacity-40 cursor-pointer"
                >
                  -
                </button>
                <span class="font-extrabold text-base w-8 text-center tabular-nums text-gray-900">{{ cartForm.quantity }}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  @click="cartForm.quantity++"
                  class="w-9 h-9 rounded-lg bg-white border border-gray-200/70 flex items-center justify-center text-gray-700 hover:text-[#FF5C1A] font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label class="flex items-center justify-between text-xs font-bold text-gray-700 mb-1.5">
                <span>Brand / Size Preferences</span>
                <span class="text-[11px] text-gray-400 font-medium">Optional</span>
              </label>
              <textarea
                v-model="cartForm.preferences"
                rows="2"
                placeholder="e.g. Golden Penny brand, clean seeds only..."
                class="w-full bg-white text-gray-900 rounded-xl border border-gray-200 focus:border-[#FF5C1A] focus:ring-2 focus:ring-[#FF5C1A]/15 px-3.5 py-2.5 text-sm font-medium outline-none resize-none"
              ></textarea>
            </div>
          </div>

          <div class="px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100">
            <button
              type="button"
              @click="confirmAddToCart"
              class="w-full py-3.5 text-sm font-bold text-white bg-[#FF5C1A] hover:bg-[#e54e12] rounded-xl transition-all shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Add {{ cartForm.quantity }} to Cart</span>
              <span aria-hidden="true">·</span>
              <span class="tabular-nums">₦{{ ((selectedItem?.appPrice || 0) * cartForm.quantity).toLocaleString() }}</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Product Details Modal (Full Screen on Mobile) -->
    <Teleport to="body">
      <div
        v-if="showProductModal"
        style="color-scheme: light;"
        class="fixed inset-0 z-[130] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 overscroll-contain"
        @click.self="showProductModal = false"
      >
        <div class="bg-white w-full sm:max-w-lg h-[100dvh] sm:h-auto sm:max-h-[90dvh] rounded-none sm:rounded-3xl flex flex-col animate-slide-up overflow-hidden">
          <div class="flex items-center justify-between px-4 pb-3 pt-[max(14px,env(safe-area-inset-top))] sm:p-4 bg-white/95 backdrop-blur-md border-b border-gray-100 shrink-0">
            <button
              type="button"
              aria-label="Close item details"
              @click="showProductModal = false"
              class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
            <span class="font-bold text-sm text-gray-900 truncate max-w-[200px]">{{ selectedProduct?.name }}</span>
            <button
              type="button"
              @click="openAddToCartModal(selectedProduct); showProductModal = false"
              class="text-xs font-bold text-[#FF5C1A] bg-[#FFF4EE] border border-orange-200/70 px-3.5 py-1.5 rounded-full cursor-pointer"
            >
              Add
            </button>
          </div>

          <div class="flex-1 overflow-y-auto overscroll-contain">
            <div
              class="w-full h-72 bg-[#F5F6F8] relative group cursor-zoom-in overflow-hidden"
              @mousemove="handleZoom"
              @mouseleave="resetZoom"
              @touchstart="handleTouchZoom"
              @touchmove="handleTouchZoom"
              @touchend="resetZoom"
            >
              <img
                v-if="getProductThumb(selectedProduct)"
                :src="getProductThumb(selectedProduct)"
                :alt="selectedProduct?.name"
                class="w-full h-full object-cover transition-transform duration-200"
                :style="zoomStyle"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                <ShoppingBag class="w-12 h-12" aria-hidden="true" />
              </div>
              <div class="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/55 backdrop-blur-sm text-white text-[10.5px] font-medium px-3 py-1 rounded-full pointer-events-none">
                Touch or hover to zoom
              </div>
            </div>

            <div class="p-5 space-y-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h2 class="text-xl font-extrabold text-gray-900 leading-tight">{{ selectedProduct?.name }}</h2>
                  <p class="text-xs font-semibold text-gray-500 mt-1">{{ selectedProduct?.category || 'Market Item' }}</p>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-[11px] text-gray-400 line-through tabular-nums">₦{{ Math.round((selectedProduct?.appPrice || 0) * 1.3).toLocaleString() }}</p>
                  <p class="text-xl font-black text-[#FF5C1A] tabular-nums">₦{{ (selectedProduct?.appPrice || 0).toLocaleString() }}</p>
                </div>
              </div>

              <div class="flex flex-wrap gap-2">
                <span class="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
                  <Package class="w-3.5 h-3.5 text-[#FF5C1A]" aria-hidden="true" />
                  {{ selectedProduct?.studentQuantity }}
                </span>
                <span v-if="selectedProduct?.weightEstimate" class="bg-[#FFF4EE] text-[#C2410C] text-xs font-bold px-3 py-1.5 rounded-xl">
                  Est. {{ selectedProduct?.weightEstimate }}
                </span>
              </div>

              <div>
                <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Product Description</h3>
                <p class="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {{ selectedProduct?.description || 'Fresh wholesale staple sourced directly from the market.' }}
                </p>
              </div>

              <div v-if="selectedProduct?.targetQuantity > 0" class="p-4 bg-[#FAFAFA] rounded-2xl border border-gray-100">
                <div class="flex justify-between text-[11px] mb-2 font-bold uppercase tracking-wide">
                  <span class="text-gray-700">{{ Math.min(Math.round((selectedProduct.currentQuantity / selectedProduct.targetQuantity) * 100), 100) }}% Funded</span>
                  <span v-if="selectedProduct.targetQuantity - selectedProduct.currentQuantity > 0" class="text-[#FF5C1A]">
                    {{ selectedProduct.targetQuantity - selectedProduct.currentQuantity }} more needed
                  </span>
                  <span v-else class="text-emerald-600">Milestone Unlocked!</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    class="bg-[#FF5C1A] h-2 rounded-full transition-all duration-500"
                    :style="{ width: `${Math.min((selectedProduct.currentQuantity / selectedProduct.targetQuantity) * 100, 100)}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="p-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100 shrink-0">
            <button
              type="button"
              @click="openAddToCartModal(selectedProduct); showProductModal = false"
              class="w-full py-3.5 text-sm font-bold text-white bg-[#FF5C1A] hover:bg-[#e54e12] rounded-xl transition-all shadow-[0_6px_18px_-4px_rgba(255,92,26,0.45)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Add to Pool Cart</span>
              <span aria-hidden="true">·</span>
              <span class="tabular-nums">₦{{ (selectedProduct?.appPrice || 0).toLocaleString() }}</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  ChevronLeft,
  ShoppingCart,
  ShoppingBag,
  ClipboardList,
  Lock,
  TrendingDown,
  Clock,
  Search,
  X,
  Plus,
  CheckCircle2,
  ArrowRight,
  Package
} from 'lucide-vue-next'
import { useMarketPoolStore } from '~/stores/marketPool'
import { useCustomToast } from '@/composables/core/useCustomToast'
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config'

const { showToast } = useCustomToast()
const marketStore = useMarketPoolStore()
const loading = ref(true)
const campaign = ref(null)
const items = ref([])
const activeIndices = ref({})
const activeCategory = ref('All')
const searchQuery = ref('')

const countdown = ref({ days: '--', hours: '--', mins: '--', secs: '--' })
const isPoolExpired = ref(false)
let timerInterval = null

const countdownUnits = computed(() => [
  { label: 'Days', value: countdown.value.days },
  { label: 'Hrs', value: countdown.value.hours },
  { label: 'Min', value: countdown.value.mins },
  { label: 'Sec', value: countdown.value.secs }
])

const poolStatusPill = computed(() => {
  if (loading.value) {
    return {
      label: 'Loading',
      classes: 'bg-gray-100 text-gray-500 border-gray-200',
      dot: 'bg-gray-400 animate-pulse'
    }
  }
  if (!campaign.value || isPoolExpired.value) {
    return {
      label: 'Closed',
      classes: 'bg-gray-100 text-gray-600 border-gray-200',
      dot: 'bg-gray-400'
    }
  }
  return {
    label: 'Open',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500 animate-pulse'
  }
})

const categories = computed(() => {
  const cats = new Set(items.value.map((item) => item.category || 'Foodstuffs'))
  return Array.from(cats).sort()
})

const filteredItems = computed(() => {
  let list = items.value
  if (activeCategory.value !== 'All') {
    list = list.filter((item) => (item.category || 'Foodstuffs') === activeCategory.value)
  }
  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter((item) =>
      `${item.name || ''} ${item.description || ''} ${item.category || ''}`.toLowerCase().includes(q)
    )
  }
  return list
})

const getProductThumb = (item) => {
  if (!item) return ''
  if (item.imageUrl) return item.imageUrl
  const first = Array.isArray(item.images) && item.images[0]
  return typeof first === 'string' ? first : (first?.url || '')
}

const handleScroll = (event, itemId) => {
  const container = event.target
  if (!container?.clientWidth) return
  activeIndices.value[itemId] = Math.round(container.scrollLeft / container.clientWidth)
}

const updateTimer = () => {
  if (!campaign.value?.endDate) return
  const distance = new Date(campaign.value.endDate).getTime() - Date.now()
  if (distance <= 0) {
    isPoolExpired.value = true
    countdown.value = { days: '00', hours: '00', mins: '00', secs: '00' }
    if (timerInterval) clearInterval(timerInterval)
    return
  }
  isPoolExpired.value = false
  countdown.value = {
    days: String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0'),
    hours: String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0'),
    mins: String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0'),
    secs: String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, '0')
  }
}

onMounted(async () => {
  try {
    loading.value = true
    const route = useRoute()
    const campaignId = route.query.campaignId || null
    const data = await marketStore.fetchActiveCampaign(campaignId)
    if (data && data.campaign) {
      campaign.value = data.campaign
      items.value = Array.isArray(data.items) ? data.items : []
      updateTimer()
      timerInterval = setInterval(updateTimer, 1000)
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})

const showAddToCartModal = ref(false)
const showProductModal = ref(false)
const selectedItem = ref(null)
const selectedProduct = ref(null)
const cartForm = ref({ quantity: 1, preferences: '' })

const zoomStyle = ref({ transformOrigin: 'center center', transform: 'scale(1)' })

const openProductModal = (item) => {
  selectedProduct.value = item
  showProductModal.value = true
}

const handleZoom = (e) => {
  if (!e.target) return
  const { left, top, width, height } = e.target.getBoundingClientRect()
  const x = ((e.clientX - left) / width) * 100
  const y = ((e.clientY - top) / height) * 100
  zoomStyle.value = { transformOrigin: `${x}% ${y}%`, transform: 'scale(2.2)' }
}

const handleTouchZoom = (e) => {
  if (!e.target || !e.touches[0]) return
  const { left, top, width, height } = e.target.getBoundingClientRect()
  const x = ((e.touches[0].clientX - left) / width) * 100
  const y = ((e.touches[0].clientY - top) / height) * 100
  zoomStyle.value = { transformOrigin: `${x}% ${y}%`, transform: 'scale(2.2)' }
}

const resetZoom = () => {
  zoomStyle.value = { transformOrigin: 'center center', transform: 'scale(1)' }
}

const openAddToCartModal = (item) => {
  selectedItem.value = item
  cartForm.value = { quantity: 1, preferences: '' }
  showAddToCartModal.value = true
}

const closeAddToCartModal = () => {
  showAddToCartModal.value = false
  setTimeout(() => { selectedItem.value = null }, 200)
}

const confirmAddToCart = () => {
  if (!selectedItem.value) return
  marketStore.addToCart(selectedItem.value, cartForm.value.preferences, cartForm.value.quantity)
  showToast({ title: 'Added to Cart', message: `Added ${cartForm.value.quantity}x ${selectedItem.value.name} to pool cart.`, toastType: 'success' })
  closeAddToCartModal()
}

const showRequestModal = ref(false)
const submittingRequest = ref(false)
const requestForm = ref({ itemName: '', desiredQuantity: '', description: '' })

const submitRequest = async () => {
  if (!requestForm.value.itemName || !requestForm.value.desiredQuantity) {
    showToast({ title: 'Missing Info', message: 'Please provide the item name and desired quantity.', toastType: 'error' })
    return
  }

  try {
    submittingRequest.value = true
    await api.post(`/market-pool/campaigns/${campaign.value._id}/custom-requests`, requestForm.value)
    showToast({ title: 'Success', message: 'Request submitted! We will review it shortly.', toastType: 'success' })
    showRequestModal.value = false
    requestForm.value = { itemName: '', desiredQuantity: '', description: '' }
  } catch (error) {
    console.error('Failed to submit request', error)
    showToast({ title: 'Error', message: 'Failed to submit request. Please try again.', toastType: 'error' })
  } finally {
    submittingRequest.value = false
  }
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
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
