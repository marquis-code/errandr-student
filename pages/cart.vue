<template>
  <div class="cart-root min-h-screen bg-white selection:bg-parentPrimary/10 selection:text-parentPrimary font-sans">

    <!-- ===== EMPTY STATE ===== -->
    <div v-if="cartStore.isEmpty.value && (!groupOrder || totalGroupItemsCount === 0)" class="cart-empty-shell min-h-screen flex flex-col bg-[#F8F9FA]">
      <!-- Sticky Top Header with Back Button -->
      <header class="cart-head">
        <div class="max-w-[960px] mx-auto flex items-center justify-between px-4 py-3">
          <div class="flex items-center gap-3 min-w-0">
            <button type="button" class="head-btn cursor-pointer" aria-label="Go back" @click="goBack">
              <ArrowLeft class="w-4 h-4" aria-hidden="true" />
            </button>
            <div class="min-w-0">
              <h1 class="head-title truncate">
                {{ groupOrder && groupOrder.status === 'open' ? 'Group pool' : 'Your cart' }}
              </h1>
              <p class="head-sub truncate">
                <template v-if="groupOrder && groupOrder.status === 'open'">
                  #{{ groupOrder.inviteCode }} · {{ groupOrder.participants?.length || 1 }} {{ (groupOrder.participants?.length || 1) === 1 ? 'person' : 'people' }}
                </template>
                <template v-else>
                  {{ openVendors.length }} {{ openVendors.length === 1 ? 'store' : 'stores' }} open now
                </template>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <NuxtLink
              :to="activeCode ? `/vendors?group=${activeCode}` : '/vendors'"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF4EE] border border-orange-200/80 text-[#FF5C1A] text-xs font-bold hover:bg-orange-100/70 transition-colors"
            >
              <Store class="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Stores</span>
            </NuxtLink>
          </div>
        </div>
      </header>

      <div class="empty-wrap max-w-[960px] mx-auto w-full">
        <!-- Redesigned Live Group Pool Card (when pool active before items are added) -->
        <section
          v-if="groupOrder && groupOrder.status === 'open'"
          class="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-[#FFF6F0] via-white to-white p-4 sm:p-5 shadow-2xs space-y-4"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] font-extrabold uppercase tracking-wide">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live Group Pool
                </span>
                <span class="px-2 py-0.5 rounded-md bg-white border border-orange-200/80 text-[11px] font-extrabold text-[#FF5C1A] tabular-nums">
                  #{{ groupOrder.inviteCode }}
                </span>
              </div>
              <h2 class="text-lg sm:text-xl font-extrabold text-gray-900 mt-2 leading-tight truncate">
                {{ groupOrder.name || 'Campus Group Order' }}
              </h2>
              <p class="text-xs sm:text-sm text-gray-500 mt-0.5 leading-relaxed">
                Pick any store below to add items — everyone with this link sees updates live.
              </p>
            </div>

            <button
              type="button"
              @click="requestLeaveGroup"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-gray-200 hover:border-rose-300 text-xs font-bold text-gray-600 hover:text-rose-600 transition-colors shrink-0 cursor-pointer"
            >
              <span>Leave Pool</span>
            </button>
          </div>

          <!-- Connected Participants Strip -->
          <div class="flex flex-wrap items-center gap-1.5 pt-1">
            <div
              v-for="(p, idx) in (groupOrder.participants || [])"
              :key="'empty-p-' + (p.user?._id || p.user || idx)"
              class="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white border border-gray-200/80 text-xs font-bold text-gray-800"
            >
              <span class="w-5 h-5 rounded-full bg-[#FFF4EE] text-[#FF5C1A] text-[10px] font-extrabold flex items-center justify-center uppercase">
                {{ participantDisplayName(p, idx)[0] }}
              </span>
              <span class="truncate max-w-[110px]">{{ participantDisplayName(p, idx) }}</span>
              <span v-if="isParticipantHost(p)" class="text-[9.5px] font-extrabold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded">Host</span>
            </div>
          </div>

          <!-- Action Buttons Grid -->
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              @click="copyActiveGroupInvite"
              class="py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              :class="inviteCopied ? 'bg-emerald-600 text-white' : 'bg-[#FF5C1A] hover:bg-[#e54e12] text-white shadow-xs'"
            >
              <Check v-if="inviteCopied" class="w-3.5 h-3.5" aria-hidden="true" />
              <Copy v-else class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ inviteCopied ? 'Link Copied' : 'Copy Invite Link' }}</span>
            </button>
            <button
              type="button"
              @click="shareActiveGroupWhatsApp"
              class="py-2.5 px-3 rounded-xl bg-white border border-gray-200 hover:border-emerald-400 text-emerald-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 class="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Invite</span>
            </button>
          </div>
        </section>

        <!-- Regular Empty Basket Hero (when no group order is active) -->
        <section v-else class="empty-hero">
          <div class="empty-art" aria-hidden="true">
            <span class="ring ring-a" />
            <span class="ring ring-b" />
            <span class="spark spark-a" />
            <span class="spark spark-b" />
            <span class="spark spark-c" />
            <span class="art-basket">
              <ShoppingBasket class="h-9 w-9" />
            </span>
          </div>

          <h1>Your cart is empty</h1>
          <p class="empty-copy">
            Nothing in the basket yet. Shop solo or start a group order from any store with friends.
          </p>

          <div class="empty-actions">
            <NuxtLink to="/vendors" class="empty-primary">
              Browse stores
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </NuxtLink>
            <button type="button" class="empty-secondary cursor-pointer" @click="showStartGroupModal = true">
              <Users class="h-4 w-4" aria-hidden="true" />
              Start group order
            </button>
            <NuxtLink to="/errands/custom" class="empty-secondary">
              <Package class="h-4 w-4" aria-hidden="true" />
              Request an errand
            </NuxtLink>
          </div>

          <p class="empty-meta">
            <span class="dot-live" />
            {{ openVendors.length }} {{ openVendors.length === 1 ? 'store' : 'stores' }} open right now
          </p>
        </section>

        <!-- Open now: 2-column grid on desktop -->
        <section v-if="loadingVendors || openVendors.length" class="open-sec">
          <div class="sec-head">
            <div>
              <h2>Open right now</h2>
              <p class="text-xs text-gray-500 mt-0.5">
                {{ groupOrder && groupOrder.status === 'open' ? 'Tap any store to add items directly to this pool' : 'Delivering to hostels in 15–30 minutes' }}
              </p>
            </div>
            <NuxtLink :to="activeCode ? `/vendors?group=${activeCode}` : '/vendors'" class="sec-link shrink-0">See all</NuxtLink>
          </div>

          <div v-if="loadingVendors" class="store-grid">
            <div v-for="i in 4" :key="i" class="store-skel" />
          </div>

          <div v-else class="store-grid">
            <NuxtLink
              v-for="vendor in openVendors"
              :key="vendor._id"
              :to="activeCode ? `/vendors/${vendor._id}?group=${activeCode}` : `/vendors/${vendor._id}`"
              class="store"
            >
              <div class="store-media">
                <video
                  v-if="isVideo(vendor.banner || vendor.logo)"
                  :src="vendor.banner || vendor.logo"
                  class="store-img"
                  autoplay
                  loop
                  muted
                  playsinline
                />
                <img v-else :src="vendor.banner || vendor.logo || '/placeholder-store.jpg'" class="store-img" alt="" />
                <span class="store-rating">
                  <Star class="w-3 h-3 text-[#FF5C1A] fill-[#FF5C1A]" aria-hidden="true" />
                  <span>{{ vendor.rating?.toFixed(1) || '5.0' }}</span>
                </span>
              </div>
              <div class="store-body">
                <div class="flex items-center justify-between gap-2">
                  <p class="store-name">{{ vendor.storeName }}</p>
                  <ArrowUpRight class="w-4 h-4 text-gray-300 shrink-0" aria-hidden="true" />
                </div>
                <p class="store-meta">
                  {{ vendor.preparationTime || 20 }} min
                  <span aria-hidden="true">·</span>
                  {{ vendor.category || 'Store' }}
                </p>
              </div>
            </NuxtLink>
          </div>
        </section>

        <!-- Closed Stores Directory (clean aligned 2-column grid instead of jagged dashed pills) -->
        <section v-if="closedVendors.length" class="rounded-2xl border border-gray-200/70 bg-white p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm sm:text-base font-extrabold text-gray-900">Closed right now</h3>
              <p class="text-xs text-gray-500 mt-0.5">Schedule ahead or check when each kitchen opens</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-gray-100 text-[11px] font-bold text-gray-600 tabular-nums shrink-0">
              {{ closedVendors.length }} {{ closedVendors.length === 1 ? 'store' : 'stores' }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <NuxtLink
              v-for="vendor in closedVendors"
              :key="vendor._id"
              :to="activeCode ? `/vendors/${vendor._id}?group=${activeCode}` : `/vendors/${vendor._id}`"
              class="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 bg-[#FAFAFA] hover:border-gray-300 hover:bg-white transition-colors"
            >
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <div class="w-9 h-9 rounded-xl bg-white border border-gray-200/80 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    v-if="(vendor.logo || vendor.banner) && !isVideo(vendor.logo || vendor.banner)"
                    :src="vendor.logo || vendor.banner"
                    alt=""
                    class="w-full h-full object-cover grayscale opacity-75"
                  />
                  <Store v-else class="w-4 h-4 text-gray-400" aria-hidden="true" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs sm:text-sm font-bold text-gray-900 truncate">{{ vendor.storeName }}</p>
                  <p class="text-[11px] text-gray-500 capitalize truncate">{{ vendor.category || 'Store' }}</p>
                </div>
              </div>

              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-200/80 text-[11px] font-bold text-gray-600 shrink-0 tabular-nums">
                <Clock class="w-3 h-3 text-gray-400" aria-hidden="true" />
                {{ opensAt(vendor) }}
              </span>
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>

    <!-- ===== ACTIVE CART + CHECKOUT ===== -->
    <div v-else class="cart-app-shell min-h-screen flex flex-col">
      
      <!-- App-style header -->
      <header class="cart-appbar">
        <div class="cart-appbar-inner">
          <button type="button" class="cart-app-icon" aria-label="Back" @click="checkoutStep === 'checkout' ? checkoutStep = 'cart' : goBack()">
            <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          </button>
          <div class="cart-app-title">
            <b>{{ checkoutStep === 'cart' ? (groupOrder ? 'Group cart' : 'Your cart') : 'Checkout' }}</b>
            <small>{{ groupOrder ? totalGroupItemsCount : cartStore.itemCount }} {{ (groupOrder ? totalGroupItemsCount : cartStore.itemCount) === 1 ? 'item' : 'items' }}</small>
          </div>

          <div class="cart-steps" aria-label="Checkout progress">
            <span class="cart-step" :class="{ 'is-done': checkoutStep === 'checkout', 'is-current': checkoutStep === 'cart' }">
              <i><Check v-if="checkoutStep === 'checkout'" class="h-3 w-3" aria-hidden="true" /><template v-else>1</template></i>
              <b>CART</b>
            </span>
            <span class="cart-step-line" :class="{ 'is-done': checkoutStep === 'checkout' }" />
            <span class="cart-step" :class="{ 'is-current': checkoutStep === 'checkout' }">
              <i><template v-if="checkoutStep === 'checkout'">2</template><template v-else>2</template></i>
              <b>CHECKOUT</b>
            </span>
            <span class="cart-step-line" />
            <span class="cart-step is-muted">
              <i>3</i>
              <b>DONE</b>
            </span>
          </div>

          <div class="cart-app-actions">
            <button v-if="checkoutStep === 'checkout'" @click="showOrderBreakdown = true" class="cart-review-btn">
              <ShoppingCart class="w-3.5 h-3.5" /> Review
            </button>
            <NuxtLink to="/dashboard" class="cart-avatar" aria-label="Your account">
              <img v-if="user?.avatar" :src="user.avatar" alt="" />
              <span v-else>{{ (user?.firstName || 'a').charAt(0).toLowerCase() }}</span>
            </NuxtLink>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <div class="flex-1 max-w-[1200px] mx-auto w-full px-2.5 sm:px-4 py-3 pb-60 lg:pb-10">
        <div class="flex flex-col lg:flex-row gap-6">

          <!-- LEFT: Delivery + Payment -->
          <div class="flex-1 space-y-5">
            <div v-show="checkoutStep === 'checkout'" class="space-y-5">
              <div class="cart-step-heading cart-checkout-heading">
                <div>
                  <h1>Almost <em>there.</em></h1>
                  <p>Almost done — tell us where to drop it and how you’re paying.</p>
                </div>
              </div>

              <GroupPayerChoice
                v-if="groupOrder && groupOrder.status === 'open' && isHost"
                v-model="splitGroupType"
                anchor-id="group-payer-choice"
              />

              <div v-if="isPharmacyCart && !requiresPrescription" class="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p class="text-sm font-bold text-emerald-900">Checked before it leaves the pharmacy</p>
                  <p class="mt-0.5 text-[11px] text-emerald-800">
                    A pharmacist confirms every medicine order before a rider collects it.
                    If anything needs changing, you will be contacted instead of charged.
                  </p>
                </div>
              </div>

              <!-- Prescription gate: this order cannot be dispatched without one. -->
              <div v-if="requiresPrescription" class="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/50">
                <div class="flex items-center gap-3 px-4 pt-4">
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
                    <FileText class="h-4 w-4" />
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-bold leading-tight text-amber-900">This order needs a prescription</p>
                    <p class="mt-0.5 text-[11px] leading-snug text-amber-800">A pharmacist checks it before dispatch.</p>
                  </div>
                </div>

                <!-- Attached: one card, one footer row. -->
                <div v-if="prescriptionImage" class="mx-4 mt-3 overflow-hidden rounded-xl border border-amber-200 bg-white">
                  <img
                    v-if="!isPrescriptionPdf"
                    :src="prescriptionImage"
                    alt="Your uploaded prescription"
                    class="h-36 w-full cursor-zoom-in bg-[#FAFAF7] object-contain"
                    @click="rxPreviewOpen = true"
                  />
                  <div v-else class="flex h-24 items-center justify-center gap-2 text-[11px] font-semibold text-amber-800">
                    <FileText class="h-4 w-4 shrink-0" /> PDF prescription attached
                  </div>

                  <div class="flex items-center justify-between gap-2 border-t border-amber-100 px-3 py-2">
                    <div class="flex min-w-0 items-center gap-1.5">
                      <CheckCircle2 class="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span class="text-[11px] font-bold leading-tight text-emerald-700">
                        Attached<span class="block text-[10px] font-medium text-emerald-600/80">Awaiting pharmacist review</span>
                      </span>
                    </div>

                    <div class="flex shrink-0 items-center divide-x divide-amber-100">
                      <button type="button" class="px-2 py-1 text-[10.5px] font-bold text-amber-900" @click="rxPreviewOpen = true">View</button>
                      <label class="cursor-pointer px-2 py-1 text-[10.5px] font-bold text-amber-900">
                        Replace
                        <input type="file" accept="image/*,application/pdf" class="hidden" @change="onPrescriptionPicked" />
                      </label>
                      <button type="button" class="px-2 py-1 text-[10.5px] font-bold text-rose-600" @click="removePrescription">Remove</button>
                    </div>
                  </div>
                </div>

                <!-- Nothing attached: one target. -->
                <label
                  v-else
                  class="mx-4 mb-4 mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-300 bg-white px-3 py-3 text-[11.5px] font-bold text-amber-800"
                >
                  <ImagePlus class="h-4 w-4 shrink-0" />
                  {{ prescriptionUploading ? 'Uploading…' : 'Upload prescription photo' }}
                  <input type="file" accept="image/*,application/pdf" class="hidden" @change="onPrescriptionPicked" />
                </label>

                <p v-if="prescriptionError" class="px-4 pb-3 text-[11px] font-bold text-rose-600">{{ prescriptionError }}</p>
                <div v-if="prescriptionImage" class="pb-1" />
              </div>

            <!-- Split Bill Payment Progress -->
            <div v-if="groupOrder && groupOrder.status === 'locked' && groupOrder.splitType === 'split_bill'" class="bg-white rounded-none sm:rounded-2xl border-y sm:border-x border-gray-100 overflow-hidden">
              <div class="flex items-center gap-3 px-5 py-4 bg-indigo-50/50 border-b border-indigo-100">
                <div class="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                  <Users class="w-4 h-4" />
                </div>
                <div>
                  <h3 class="text-sm font-medium text-gray-900 tracking-tight">Payment Progress</h3>
                  <p class="text-sm font-bold text-gray-400">Waiting for everyone to pay their share</p>
                </div>
              </div>
              <div class="p-4 space-y-2">
                <div v-for="p in groupOrder.participants" :key="p.user?._id || p.user" class="flex items-center justify-between p-3 rounded-xl border border-gray-50 bg-gray-50/50">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full overflow-hidden bg-gray-200">
                      <img v-if="p.user?.avatar" :src="p.user.avatar" class="w-full h-full object-cover" />
                      <div v-else class="w-full h-full flex items-center justify-center text-sm font-bold text-gray-500">{{ p.user?.firstName?.[0] || 'G' }}</div>
                    </div>
                    <div>
                      <p class="text-sm font-medium text-gray-900 leading-none mb-1">{{ p.user?.firstName || 'Guest' }} {{ p.user?.lastName || '' }}</p>
                      <p class="text-sm font-bold text-gray-400">₦{{ p.total?.toLocaleString() }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <div v-if="p.hasPaid" class="flex items-center gap-1 text-emerald-500 bg-emerald-50 px-2 py-1 rounded-md">
                      <CheckCircle class="w-3.5 h-3.5" />
                      <span class="text-sm font-bold">Paid</span>
                    </div>
                    <div v-else class="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-1 rounded-md">
                      <Loader2 class="w-3.5 h-3.5 animate-spin" />
                      <span class="text-sm font-bold">Waiting</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Group Basket Summary during Checkout Step (Host & Guests) -->
            <div v-if="groupOrder && totalGroupItemsCount > 0" class="bg-white rounded-none sm:rounded-2xl border-y sm:border-x border-gray-100 overflow-hidden">
              <div class="flex items-center justify-between gap-3 px-5 py-4 bg-orange-50/60 border-b border-orange-100">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-8 h-8 bg-[#FF5C1A] rounded-xl flex items-center justify-center text-white shrink-0">
                    <Users class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-900 truncate">{{ groupOrder.name || 'Group Order' }}</h3>
                    <p class="text-xs font-medium text-gray-500">{{ groupOrder.participants?.length || 0 }} people · {{ totalGroupItemsCount }} items across {{ activeGroupVendorIds.length }} {{ activeGroupVendorIds.length === 1 ? 'store' : 'stores' }}</p>
                  </div>
                </div>
                <button type="button" class="text-xs font-bold text-[#FF5C1A] hover:underline shrink-0" @click="checkoutStep = 'cart'">View full list</button>
              </div>
              <div class="p-4 space-y-3 max-h-72 overflow-y-auto">
                <div v-for="(p, pIdx) in groupOrder.participants" :key="'chk-p-' + (p.user?._id || p.user || pIdx)" class="p-3 rounded-xl bg-gray-50/70 border border-gray-100 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[11px] font-bold text-gray-700 shrink-0">{{ participantDisplayName(p, pIdx)[0] }}</span>
                      <span class="text-xs font-bold text-gray-900 truncate">{{ participantDisplayName(p, pIdx) }}</span>
                      <span v-if="isParticipantHost(p)" class="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded text-[9px] font-bold">Host</span>
                      <span v-if="isCurrentParticipant(p)" class="px-1.5 py-0.5 bg-orange-100 text-[#FF5C1A] rounded text-[9px] font-bold">You</span>
                    </div>
                    <span class="text-xs font-bold text-gray-900 shrink-0">₦{{ participantItemsTotal(p).toLocaleString() }}</span>
                  </div>
                  <div v-if="p.items && p.items.length" class="space-y-2 pl-1 sm:pl-8">
                    <div
                      v-for="storeGroup in groupParticipantByVendor(p)"
                      :key="'chk-store-' + storeGroup.key"
                      class="overflow-hidden rounded-xl border border-gray-100 bg-white"
                    >
                      <div class="flex items-center justify-between gap-2 border-b border-gray-100 bg-[#FBFAF8] px-2.5 py-2">
                        <div class="flex min-w-0 items-center gap-2">
                          <span class="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-lg border border-orange-100 bg-orange-50 text-[#FF5C1A]">
                            <img
                              v-if="vendorsMetadata[storeGroup.key]?.logo"
                              :src="vendorsMetadata[storeGroup.key].logo"
                              alt=""
                              class="h-full w-full object-cover"
                            />
                            <Store v-else class="h-3 w-3" aria-hidden="true" />
                          </span>
                          <span class="truncate text-[11px] font-black text-gray-800">{{ toTitleCase(storeGroup.storeName) }}</span>
                        </div>
                        <span class="shrink-0 text-[10px] font-semibold text-gray-400">
                          {{ storeGroup.items.reduce((s: number, i: any) => s + (Number(i.quantity) || 1), 0) }} {{ storeGroup.items.reduce((s: number, i: any) => s + (Number(i.quantity) || 1), 0) === 1 ? 'item' : 'items' }}
                        </span>
                      </div>
                      <div class="divide-y divide-gray-50">
                        <div
                          v-for="(item, iIdx) in storeGroup.items"
                          :key="'chk-item-' + storeGroup.key + '-' + iIdx"
                          class="flex items-start justify-between gap-2 px-2.5 py-2"
                        >
                          <div class="min-w-0">
                            <p class="text-[12px] font-bold leading-tight text-gray-900">
                              <span class="text-[#C2410C]">{{ item.quantity }}×</span>
                              {{ toTitleCase(item.name) }}
                            </p>
                            <p v-if="item.customizations?.length" class="mt-0.5 truncate text-[10px] text-gray-400">
                              {{ getGroupedCustomizations(item.customizations).map((c: any) => `${c.quantity > 1 ? c.quantity + 'x ' : ''}${c.name}`).join(', ') }}
                            </p>
                          </div>
                          <span class="shrink-0 text-[11px] font-black text-gray-900">₦{{ groupItemLineTotal(item).toLocaleString() }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p v-else class="pl-8 text-[11px] text-gray-400 italic">No items added yet</p>
                </div>
              </div>
            </div>

            <!-- Step 1: Delivery Details -->
            <div class="checkout-card">
              <div class="card-head">
                <div class="card-icon">
                  <MapPin class="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 class="card-title">Delivery details</h3>
                  <p class="card-sub">Where should we drop it?</p>
                </div>
              </div>
              <!-- Discretion: the names never reach a notification, a rider or a shared phone. -->
              <div v-if="isPharmacyCart" class="flex items-start justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4">
                <div class="min-w-0">
                  <p class="text-sm font-bold text-gray-900">Keep this order private</p>
                  <p class="mt-0.5 text-[11px] leading-snug text-gray-500">
                    No medicine names in notifications, WhatsApp or rider notes. The rider is told it is a pharmacy parcel.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="isDiscreetOrder"
                  aria-label="Keep this order private"
                  class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
                  :class="isDiscreetOrder ? 'bg-[#12300F]' : 'bg-gray-300'"
                  @click="isDiscreetOrder = !isDiscreetOrder"
                >
                  <span class="inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform" :class="isDiscreetOrder ? 'translate-x-[22px]' : 'translate-x-0.5'" />
                </button>
              </div>

              <!-- Age gate: asked here, where the medicine is, not after Pay fails. -->
              <div v-if="ageGate > 0" class="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                <div class="flex items-center gap-3">
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
                    <ShieldAlert class="h-4 w-4" />
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-bold leading-tight text-amber-900">This order is age restricted</p>
                    <p class="mt-0.5 text-[11px] leading-snug text-amber-800">
                      {{ ageGateProductName }} is sold to {{ ageGate }}+ only. We check your date of birth before dispatch.
                    </p>
                  </div>
                </div>

                <div class="mt-3">
                  <p class="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">Date of birth</p>
                  <UiDateField v-model="dobValue" placeholder="Select your date of birth" :default-year="2000" />
                  <p v-if="dobError" class="mt-2 text-[11px] font-bold text-rose-600">{{ dobError }}</p>
                  <p v-else-if="dobValue" class="mt-2 text-[11px] font-semibold text-emerald-700">
                    You are {{ dobAge }} — old enough for this medicine.
                  </p>
                </div>
              </div>

              <div class="p-3 sm:p-4 space-y-4">
                <AnimatedInput v-model="recipientName" label="Full Name"  />
                <AnimatedInput v-model="recipientPhone" label="Phone Number" type="tel" />
                <!-- Campus delivery points (CMUL), configured in admin -->
                <div v-if="deliveryLocations.length" class="animate-fade-in relative z-30 space-y-4">
                  <div
                    v-if="multiStopAvailable && !isNegotiatedLocation"
                    class="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-white px-3 py-2.5"
                  >
                    <div class="min-w-0">
                      <p class="text-[12px] font-bold text-gray-900">Deliver each store separately</p>
                      <p class="mt-0.5 text-[10.5px] font-medium leading-snug text-gray-500">
                        Each store gets its own drop-off. ₦{{ Number(deliverySettings?.extraStopFee ?? 200).toLocaleString() }} per extra stop.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      :aria-checked="multiStopEnabled"
                      aria-label="Deliver each store separately"
                      class="relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors"
                      :class="multiStopEnabled ? 'bg-parentPrimary' : 'bg-gray-200'"
                      @click="toggleMultiStop"
                    >
                      <span
                        class="absolute h-4 w-4 rounded-full bg-white shadow transition-all"
                        :class="multiStopEnabled ? 'left-[18px]' : 'left-0.5'"
                      />
                    </button>
                  </div>

                  <div v-if="!multiStopEnabled" class="space-y-2">
                    <p class="step-label">Where is it going?</p>
                    <div ref="locationPickerEl" class="pick">
                      <button
                        type="button"
                        class="pick-btn"
                        aria-haspopup="listbox"
                        :aria-expanded="locationPickerOpen"
                        @click="toggleLocationPicker"
                      >
                        <span class="min-w-0 flex-1">
                          <span v-if="selectedLocation" class="block truncate text-sm font-bold text-gray-900">{{ selectedLocation.label }}</span>
                          <span v-else class="block text-sm font-medium text-gray-400">Choose a delivery point</span>
                          <span v-if="selectedLocation" class="mt-0.5 block truncate text-[11px] font-medium text-gray-500">{{ selectedLocation.hint }}</span>
                        </span>
                        <span class="flex shrink-0 items-center gap-2">
                          <span v-if="selectedLocation" class="text-sm font-black text-parentPrimary">
                            <template v-if="isNegotiatedLocation">From ₦{{ locationFloor.toLocaleString() }}</template>
                            <template v-else>NGN {{ (selectedLocation.fee + (rainNow ? Number(deliverySettings?.rainDeliverySurcharge || 0) : 0)).toLocaleString() }}</template>
                          </span>
                          <ChevronDown class="h-4 w-4 text-gray-400 transition-transform" :class="{ 'rotate-180': locationPickerOpen }" aria-hidden="true" />
                        </span>
                      </button>

                    </div>
                  </div>

                  <div v-else class="space-y-2">
                    <p class="step-label">Where is each store going?</p>
                    <div
                      v-for="vendorId in stopVendorIds"
                      :key="'stop-' + vendorId"
                      class="rounded-xl border border-gray-100 bg-white p-3"
                    >
                      <p class="truncate text-[12px] font-bold text-gray-900">{{ vendorStoreName(vendorId) }}</p>
                      <div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_120px]">
                        <button
                          type="button"
                          class="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-left outline-none transition-colors hover:border-parentPrimary"
                          :aria-expanded="stopPickerVendor === vendorId"
                          :aria-label="'Delivery point for ' + vendorStoreName(vendorId)"
                          @click="openStopPicker(vendorId, $event)"
                        >
                          <span class="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-gray-900">
                            {{ stopAssignments[vendorId]?.locationKey === 'other'
                              ? 'Other / another address'
                              : (stopLocationFor(vendorId)?.label || 'Choose a point') }}
                          </span>
                          <span class="flex shrink-0 items-center gap-1.5 text-[11.5px] font-bold text-gray-500">
                            <template v-if="stopFee(vendorId) !== null">₦{{ stopFee(vendorId)?.toLocaleString() }}</template>
                            <template v-else-if="stopAssignments[vendorId]?.locationKey === 'other'">Quote</template>
                            <ChevronDown class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                          </span>
                        </button>
                        <input
                          v-if="stopLocationFor(vendorId)?.requiresRoom"
                          v-model="stopAssignments[vendorId].room"
                          type="text"
                          :placeholder="stopLocationFor(vendorId)?.roomLabel || 'Room number'"
                          class="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[12.5px] font-semibold text-gray-900 outline-none transition-colors focus:border-parentPrimary"
                        />
                      </div>
                      <textarea
                        v-if="stopAssignments[vendorId]?.locationKey === 'other'"
                        v-model="stopAssignments[vendorId].address"
                        rows="2"
                        placeholder="Off-campus address or landmark — include everything the rider needs"
                        class="mt-2 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[12.5px] font-semibold leading-snug text-gray-900 outline-none transition-colors placeholder:font-medium placeholder:text-gray-400 focus:border-parentPrimary"
                      />
                    </div>

                    <Teleport to="body">
                      <div
                        v-if="stopPickerVendor"
                        ref="stopPickerPanelEl"
                        class="loc-panel"
                        :style="stopPickerStyle"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Choose a drop-off point"
                      >
                        <div class="loc-search">
                          <Search class="loc-search-icon" aria-hidden="true" />
                          <input
                            v-model="stopPickerQuery"
                            type="search"
                            class="loc-search-input"
                            placeholder="Search points or type an address…"
                            aria-label="Search delivery points"
                            @keydown.esc="closeStopPicker()"
                          />
                          <button
                            v-if="stopPickerQuery"
                            type="button"
                            class="loc-search-clear"
                            aria-label="Clear point search"
                            @click="stopPickerQuery = ''"
                          >
                            <X class="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div class="loc-list" role="listbox">
                          <button
                            v-for="location in stopPickerLocations"
                            :key="location.key"
                            type="button"
                            role="option"
                            :aria-selected="stopAssignments[stopPickerVendor]?.locationKey === location.key"
                            class="loc-item"
                            :class="{ on: stopAssignments[stopPickerVendor]?.locationKey === location.key }"
                            @click="chooseStopLocation(location)"
                          >
                            <span class="min-w-0 flex-1">
                              <span class="block text-[13.5px] font-bold text-gray-900">{{ location.label }}</span>
                              <span class="mt-0.5 block text-[11px] font-medium leading-snug text-gray-500">{{ location.hint }}</span>
                            </span>
                            <span class="flex shrink-0 items-center gap-2 text-[13px] font-black text-gray-700">
                              NGN {{ (location.fee + (rainNow ? Number(deliverySettings?.rainDeliverySurcharge || 0) : 0)).toLocaleString() }}
                              <Check v-if="stopAssignments[stopPickerVendor]?.locationKey === location.key" class="h-4 w-4 text-parentPrimary" aria-hidden="true" />
                            </span>
                          </button>

                          <p v-if="!stopPickerLocations.length" class="loc-empty">
                            No campus point matches “{{ stopPickerQuery }}”.
                          </p>

                          <button type="button" class="loc-other" @click="chooseStopOther">
                            <span class="loc-other-icon"><MapPin class="h-4 w-4" aria-hidden="true" /></span>
                            <span class="min-w-0 flex-1 text-left">
                              <span class="block text-[13px] font-bold text-gray-900">Other / another address</span>
                              <span class="mt-0.5 block text-[11px] leading-snug text-gray-500">
                                <template v-if="stopPickerQuery.trim()">
                                  Use “{{ stopPickerQuery.trim() }}” — a rider will quote the trip.
                                </template>
                                <template v-else>Not on the list? A rider will quote the trip.</template>
                              </span>
                            </span>
                            <ArrowUpRight class="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </Teleport>

                    <div v-if="multiStopHasOther" class="rounded-xl border border-amber-200 bg-amber-50 p-3">
                      <p class="text-[11px] font-semibold leading-snug text-amber-900">
                        One store is off campus, so the rider quotes the whole trip.
                      </p>
                      <label class="mt-2.5 block text-[10px] font-bold uppercase tracking-wider text-amber-800">Your delivery offer</label>
                      <input
                        v-model.number="multiStopProposedFee"
                        type="number"
                        :min="multiStopFloor"
                        class="mt-1 w-full rounded-lg border border-amber-200 bg-white px-3 py-2.5 text-[12.5px] font-bold text-gray-900 outline-none focus:border-parentPrimary"
                      />
                      <p class="mt-1 text-[10.5px] font-semibold text-amber-800">
                        Minimum ₦{{ multiStopFloor.toLocaleString() }} for {{ stopVendorIds.length }} stores and {{ multiStopExtraStopCount + 1 }} stops.
                      </p>
                    </div>

                    <p v-if="multiStopExtraStopCount" class="text-[11px] font-semibold text-gray-500">
                      {{ multiStopExtraStopCount }} extra stop{{ multiStopExtraStopCount === 1 ? '' : 's' }} · ₦{{ multiStopExtraStopFee.toLocaleString() }}
                    </p>
                  </div>

                  <Teleport to="body">
                    <div
                      v-if="locationPickerOpen"
                      ref="locationPanelEl"
                      class="loc-panel"
                      :style="locationPanelStyle"
                      role="dialog"
                      aria-modal="true"
                      aria-label="Choose a delivery point"
                    >
                      <div class="loc-search">
                        <Search class="loc-search-icon" aria-hidden="true" />
                        <input
                          v-model="locationQuery"
                          type="search"
                          class="loc-search-input"
                          placeholder="Search points or type your address…"
                          aria-label="Search delivery points"
                          @keydown.esc="locationPickerOpen = false"
                        />
                        <button
                          v-if="locationQuery"
                          type="button"
                          class="loc-search-clear"
                          aria-label="Clear point search"
                          @click="locationQuery = ''"
                        >
                          <X class="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div class="loc-list" role="listbox">
                        <button
                          v-for="location in filteredLocations"
                          :key="location.key"
                          type="button"
                          role="option"
                          :aria-selected="deliveryLocationKey === location.key"
                          class="loc-item"
                          :class="{ on: deliveryLocationKey === location.key }"
                          @click="selectLocation(location)"
                        >
                          <span class="min-w-0 flex-1">
                            <span class="block text-[13.5px] font-bold text-gray-900">{{ location.label }}</span>
                            <span class="mt-0.5 block text-[11px] font-medium leading-snug text-gray-500">{{ location.hint }}</span>
                          </span>
                          <span class="flex shrink-0 items-center gap-2 text-[13px] font-black text-gray-700">
                            NGN {{ (location.fee + (rainNow ? Number(deliverySettings?.rainDeliverySurcharge || 0) : 0)).toLocaleString() }}
                            <Check v-if="deliveryLocationKey === location.key" class="h-4 w-4 text-parentPrimary" aria-hidden="true" />
                          </span>
                        </button>

                        <p v-if="!filteredLocations.length && !otherLocation" class="loc-empty">
                          No delivery points match “{{ locationQuery }}”.
                        </p>

                        <button
                          v-if="otherLocation"
                          type="button"
                          class="loc-other"
                          @click="chooseOtherLocation"
                        >
                          <span class="loc-other-icon"><MapPin class="h-4 w-4" aria-hidden="true" /></span>
                          <span class="min-w-0 flex-1">
                            <span class="block text-[13px] font-bold text-gray-900">Use another address</span>
                            <span class="mt-0.5 block text-[11px] leading-snug text-gray-500">
                              <template v-if="locationQuery.trim()">
                                “{{ locationQuery.trim() }}” isn’t a campus point — a rider will quote the trip.
                              </template>
                              <template v-else>Not on the list? A rider will quote the trip.</template>
                            </span>
                          </span>
                          <ArrowUpRight class="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </Teleport>

                  <div v-if="!multiStopEnabled && selectedLocation?.requiresRoom">
                    <p class="step-label">{{ selectedLocation.roomLabel || 'Room number' }}</p>
                    <input
                      v-model="deliveryRoom"
                      type="text"
                      :placeholder="`Enter your ${selectedLocation.roomLabel || 'room number'}`"
                      class="w-full bg-white border border-gray-50 focus:border-parentPrimary/50 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 outline-none transition-all"
                    />
                  </div>

                  <div v-if="rainNow" class="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2.5 text-[11px] font-medium leading-snug text-sky-800">
                    <CloudRain class="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>It is raining right now: ₦50 is added to the delivery and ₦50 to the service charge.</span>
                  </div>

                  <div v-if="outsideCampus" class="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] font-medium leading-snug text-amber-900">
                    <p>
                      <span class="font-bold">You appear to be about {{ (Number(customerDistanceMeters || 0) / 1000).toFixed(1) }} km from campus.</span>
                      If this order is not going to a campus point, choose <b>Other</b> — a rider will quote the trip.
                    </p>
                    <label v-if="selectedLocation && !isNegotiatedLocation" class="flex cursor-pointer items-start gap-2.5 font-semibold">
                      <input v-model="locationConsent" type="checkbox" class="peer sr-only" />
                      <span
                        class="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-parentPrimary/30 peer-focus-visible:ring-offset-1"
                        :class="locationConsent ? 'border-parentPrimary bg-parentPrimary' : 'border-amber-400 bg-white'"
                        aria-hidden="true"
                      >
                        <Check v-if="locationConsent" class="h-3 w-3 text-white" />
                      </span>
                      <span>I confirm this drop-off is on campus. A rider verifies it; a wrong location is reviewed and charged the difference.</span>
                    </label>
                  </div>

                  <div v-if="isNegotiatedLocation" class="space-y-3">
                    <div>
                      <p class="step-label">Delivery address or landmark</p>
                      <input
                        v-model="specificAddress"
                        type="text"
                        placeholder="e.g. 12 Alubarika Street, off campus"
                        class="w-full bg-white border border-gray-50 focus:border-parentPrimary/50 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <p class="step-label">Your delivery offer</p>
                      <div class="relative">
                        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">₦</span>
                        <input
                          v-model.number="proposedDeliveryFee"
                          type="number"
                          :min="locationFloor"
                          class="w-full bg-white border border-gray-50 focus:border-parentPrimary/50 rounded-xl px-4 py-3 pl-8 text-sm font-medium text-gray-900 outline-none transition-all"
                        />
                      </div>
                      <p class="mt-1 text-[11px] leading-snug text-gray-500">
                        Minimum ₦{{ locationFloor.toLocaleString() }}. Riders can accept it or counter — you only pay once you accept a rider.
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Campuses without configured points keep the generic zones -->
                <div v-else>
                <!-- Delivery Option is fixed to use_an_errander -->
                <div class="mb-5 space-y-3">
                  <p class="step-label">How should it reach you?</p>
                  <div class="mode-row">
                    <button
                      type="button"
                      class="mode-pill"
                      :class="{ on: deliveryMode === 'room_delivery' }"
                      :aria-pressed="deliveryMode === 'room_delivery'"
                      @click="deliveryMode = 'room_delivery'"
                    >
                      <DoorOpen class="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span class="mode-pill-title">{{ handoverRoomLabel }}</span>
                    </button>
                    <button
                      type="button"
                      class="mode-pill"
                      :class="{ on: deliveryMode === 'dropoff_service' }"
                      :aria-pressed="deliveryMode === 'dropoff_service'"
                      @click="deliveryMode = 'dropoff_service'"
                    >
                      <MapPin class="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span class="mode-pill-title">{{ handoverDropLabel }}</span>
                      <span v-if="dropoffSaving > 0" class="mode-pill-save">−₦{{ dropoffSaving }}</span>
                    </button>
                  </div>
                  <p class="mode-hint">
                    {{
                      handoverSavingPerStore <= 0
                        ? 'Both handovers cost the same here.'
                        : deliveryMode === 'dropoff_service'
                          ? 'You save because the runner hands it to the porter instead of finding your room.'
                          : 'Handed to you at your door. A drop-off point saves ₦' + dropoffSaving + ' on the trip.'
                    }}
                  </p>
                </div>

                <div class="animate-fade-in relative z-30">
                  <div class="mb-5 space-y-3">
                    <p class="step-label">Where is it going?</p>
                    <div class="space-y-2">
                      <button
                        v-for="zone in deliveryZones"
                        :key="zone.id"
                        type="button"
                        @click="deliveryZone = zone.id"
                        class="flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition-all"
                        :class="deliveryZone === zone.id ? 'border-parentPrimary bg-parentPrimary/5' : 'border-gray-100 bg-white hover:border-gray-200'"
                      >
                        <span class="min-w-0">
                          <span class="block text-sm font-bold" :class="deliveryZone === zone.id ? 'text-parentPrimary' : 'text-gray-900'">{{ zone.title }}</span>
                          <span class="mt-0.5 block text-[11px] leading-snug text-gray-500">{{ zone.hint }}</span>
                        </span>
                        <span class="shrink-0 text-right">
                          <span class="block text-sm font-black" :class="deliveryZone === zone.id ? 'text-parentPrimary' : 'text-gray-500'">
                            NGN {{ effectiveZoneFee(zone).toLocaleString() }}
                          </span>
                          <span
                            v-if="effectiveZoneFee(zone) < zone.fee"
                            class="block text-[10px] font-semibold text-gray-400 line-through"
                          >NGN {{ zone.fee.toLocaleString() }}</span>
                        </span>
                      </button>
                    </div>

                    <div>
                    <p class="step-label">Address or landmark</p>
                    <input 
                      v-model="specificAddress"
                      type="text"
                      placeholder="e.g. Block 4 Common Room"
                      class="w-full bg-white border border-gray-50 focus:border-parentPrimary/50 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 outline-none transition-all"
                    />
                    </div>
                  </div>
                </div>
                </div>
              </div>
            </div>

            <!-- Step 1.5: Pre-order Schedule -->
            <div v-if="isPreOrderCart" class="bg-white rounded-none sm:rounded-2xl border-y sm:border-x border-gray-100 overflow-visible animate-fade-in">
              <div class="flex items-center gap-3 px-4 sm:px-5 py-4 bg-purple-50/50 border-b border-purple-100 sm:rounded-t-2xl">
                <div class="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                  <Calendar class="w-4 h-4" />
                </div>
                <div>
                  <h3 class="text-sm font-medium text-gray-900 tracking-tight">Delivery Schedule</h3>
                  <p class="text-sm font-bold text-gray-400">When do you want this pre-order?</p>
                </div>
              </div>
              <div class="p-4 sm:p-5">
                <label class="text-sm font-medium text-gray-400 tracking-wider block mb-2 pl-1">Select Delivery Date & Time</label>
                <UiDateTimeField
                  v-model="scheduledDate"
                  :min="minPreOrderDate"
                  :allowed-weekdays="allowedDays"
                  :disabled="groupOrder?.status === 'locked' && Boolean(groupOrder?.scheduledDate)"
                  placeholder="Choose a delivery date and time"
                />
                <p v-if="scheduleErrorMessage" class="mt-2 text-xs font-bold leading-relaxed text-rose-600">{{ scheduleErrorMessage }}</p>
                <div class="mt-3 text-sm font-bold text-gray-400 space-y-1">
                  <p v-if="maxLeadTime > 0">• Requires a minimum of {{ maxLeadTime }} hours notice.</p>
                  <p v-else>• Choose a time while the store is open.</p>
                  <p v-if="allowedDays && allowedDays.length > 0">• Deliveries available only on: {{ allowedDays.join(', ') }}</p>
                </div>

                <div class="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl">
                  <p class="text-[11px] font-medium text-blue-800 leading-relaxed">
                    <strong>Note:</strong> Your payment will be processed immediately upon checkout. The vendor will receive and prepare your order exactly at their opening time on your selected date.
                  </p>
                </div>

                <div class="mt-4">
                  <label class="flex cursor-pointer items-center gap-3 group">
                    <input type="checkbox" v-model="wantsNotification" class="peer sr-only" />
                    <span
                      class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-[#FF5C1A]/30 peer-focus-visible:ring-offset-2"
                      :class="wantsNotification ? 'border-[#FF5C1A] bg-[#FF5C1A] shadow-[0_4px_10px_-4px_rgba(242,106,46,.8)]' : 'border-gray-300 bg-white group-hover:border-[#FF5C1A]/60'"
                    >
                      <Check
                        class="h-3.5 w-3.5 text-white transition-all"
                        :class="wantsNotification ? 'scale-100 opacity-100' : 'scale-75 opacity-0'"
                        :stroke-width="3"
                        aria-hidden="true"
                      />
                    </span>
                    <span class="text-sm font-bold text-gray-600 group-hover:text-gray-900 transition-colors">Also notify me when the vendor opens</span>
                  </label>
                  
                  <Transition
                    enter-active-class="transition-all duration-300 ease-out"
                    enter-from-class="opacity-0 -translate-y-2 max-h-0"
                    enter-to-class="opacity-100 translate-y-0 max-h-[100px]"
                    leave-active-class="transition-all duration-200 ease-in"
                    leave-from-class="opacity-100 translate-y-0 max-h-[100px]"
                    leave-to-class="opacity-0 -translate-y-2 max-h-0"
                  >
                    <div v-if="wantsNotification" class="mt-3 overflow-hidden">
                      <input 
                        v-model="notifyEmail"
                        type="email"
                        placeholder="Enter your email address"
                        class="w-full bg-white border border-gray-300 focus:border-parentPrimary focus:ring-4 focus:ring-parentPrimary/10 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 outline-none transition-all placeholder:text-gray-400"
                        aria-label="Email address for opening notification"
                        autocomplete="email"
                      />
                    </div>
                  </Transition>
                </div>
              </div>
            </div>

            <!-- Step 2: Payment -->
            <div class="checkout-card mt-5">
              <div class="card-head">
                <div class="card-icon">
                  <CreditCard class="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 class="card-title">Payment method</h3>
                  <p class="card-sub">Choose how to pay</p>
                </div>
              </div>
              <div class="p-3">
                <div class="flex flex-col gap-2">
                  <button 
                    @click="paymentMethod = 'card'"
                    :class="paymentMethod === 'card' ? 'pay-tile on' : 'pay-tile'"
                    class="pay-tile w-full"
                  >
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-7 flex items-center justify-center bg-white rounded border border-gray-50">
                        <img src="~/assets/img/paystack.png" class="h-4 object-contain" alt="Paystack" />
                      </div>
                      <div>
                        <p class="text-sm font-medium text-gray-900 leading-none mb-0.5">Pay with Paystack</p>
                        <p class="text-sm font-medium text-gray-400">Instant & Secure</p>
                      </div>
                    </div>
                    <div class="w-5 h-5 rounded-full border flex items-center justify-center" :class="paymentMethod === 'card' ? 'border-parentPrimary bg-parentPrimary text-white' : 'border-gray-300'">
                      <div v-if="paymentMethod === 'card'" class="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                  </button>

                  <button 
                    @click="paymentMethod = 'wallet'"
                    :class="paymentMethod === 'wallet' ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500/30' : 'border-gray-100 hover:border-gray-200 bg-white'"
                    class="p-3 rounded-xl border transition-all text-left flex items-center justify-between w-full active:scale-[0.98]"
                  >
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 bg-white rounded-lg flex items-center justify-center border border-gray-50">
                        <Wallet :class="paymentMethod === 'wallet' ? 'text-emerald-500' : 'text-gray-300'" class="w-5 h-5 transition-colors" />
                      </div>
                      <div>
                        <p class="text-sm font-medium text-gray-900 leading-none mb-1">My Wallet</p>
                        <p :class="balance < finalTotal ? 'text-rose-500' : 'text-emerald-600'" class="text-sm font-semibold flex items-center gap-1">
                          ₦{{ (balance || 0).toLocaleString() }}
                          <span @click.stop="fetchWallet" class="p-0.5 hover:bg-emerald-100 rounded transition-colors inline-block ml-1 cursor-pointer">
                            <RefreshCw :class="loadingPayment ? 'animate-spin' : ''" class="w-3 h-3 text-emerald-500" />
                          </span>
                        </p>
                      </div>
                    </div>
                    <div class="w-5 h-5 rounded-full border flex items-center justify-center" :class="paymentMethod === 'wallet' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-300'">
                      <div v-if="paymentMethod === 'wallet'" class="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                  </button>
                </div>
              </div>

                <!-- Insufficient Funds -->
                <div v-if="paymentMethod === 'wallet' && balance < finalTotal" class="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-fade-in text-center">
                  <p class="text-sm font-bold text-rose-500 mb-3">Your balance is too low for this order</p>
                  <div class="flex flex-col gap-2">
                    <input 
                      v-model="formattedTopupAmount"
                      type="text"
                      placeholder="e.g. 5,000"
                      class="w-full px-5 py-4 bg-white border border-rose-200 rounded-xl text-xl font-bold text-gray-900 outline-none focus:border-parentPrimary transition-all placeholder:text-gray-300"
                    />
                    <button 
                      @click="startTopup"
                      :disabled="loadingPayment || topupAmount <= 0"
                      class="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-parentPrimary transition-all disabled:opacity-50"
                    >
                      {{ loadingPayment ? 'Initializing...' : 'Top-up with Paystack' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- MOBILE: Group Order Banner -->
            <div v-if="!groupOrder" class="hidden relative overflow-hidden bg-gray-900 rounded-[1.5rem] p-5 mb-4 items-center justify-between cursor-pointer active:scale-[0.98] transition-all group border border-gray-800" @click="showStartGroupModal = true">
              <div class="absolute -right-4 -top-4 w-32 h-32 bg-parentPrimary/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <div class="flex-1 relative z-10">
                <h4 class="text-sm font-black text-white mb-1 flex items-center gap-2">Order together, pay less <Users class="w-4 h-4" aria-hidden="true" /></h4>
                <p class="text-xs font-medium text-white/90 leading-relaxed">Turn this cart into a group pool and share the delivery fee with your friends.</p>
              </div>
              <div class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center shrink-0 ml-4 relative z-10">
                <Users class="w-4 h-4" />
              </div>
            </div>



            <!-- MOBILE: Order Summary -->
            <div class="hidden">
              <div class="card-head">
                <div class="card-icon">
                  <Receipt class="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 class="card-title">Your order at a glance</h3>
              </div>
              <div class="p-4 sm:p-5 space-y-3">
                <pre v-if="cartDebug" class="max-h-40 overflow-auto rounded-lg bg-gray-50 p-2 text-[9px] leading-tight text-gray-600">{{ cartDebug }}</pre>
                <div class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                  <span>Subtotal</span>
                  <span class="text-gray-900 font-bold">₦{{ (groupOrder ? groupSubtotal : cartSubtotalSafe)?.toLocaleString() }}</span>
                </div>
                <div v-if="computedTotalDeliveryFee > 0" class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                  <span>Delivery <span v-if="!groupOrder && cartStore.allVendorIds.length > 1" class="text-[10px] font-medium text-gray-400">· {{ cartStore.allVendorIds.length }} stores</span></span>
                  <span :class="isBirthday ? 'line-through text-gray-400' : 'text-gray-900 font-bold'">₦{{ computedTotalDeliveryFee.toLocaleString() }}</span>
                </div>
                <div v-if="computedTotalPackagingFee > 0" class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                  <span>Pack</span>
                  <span class="text-gray-900 font-bold">₦{{ computedTotalPackagingFee.toLocaleString() }}</span>
                </div>
                <div class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                  <span>Service charge</span>
                  <span class="text-gray-900 font-bold">₦{{ computedTotalServiceFee.toLocaleString() }}</span>
                </div>
                <div v-if="computedHostedStoreFee > 0" class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                  <span>Hosted store handling</span>
                  <span class="text-gray-900 font-bold">₦{{ computedHostedStoreFee.toLocaleString() }}</span>
                </div>
                <div v-if="isBirthday" class="flex justify-between items-center text-sm font-bold text-[#008950]">
                  <span class="flex items-center gap-1"><Gift class="w-3.5 h-3.5" aria-hidden="true" /> Birthday treat</span>
                  <span class="font-bold">-₦{{ computedBirthdayDiscount.toLocaleString() }}</span>
                </div>
                <div v-if="computedTokenDiscount > 0" class="flex justify-between items-center text-sm font-bold text-orange-500">
                  <span class="flex items-center gap-1"><Ticket class="w-3.5 h-3.5" aria-hidden="true" /> Streak free delivery</span>
                  <span class="font-bold">-₦{{ computedTokenDiscount.toLocaleString() }}</span>
                </div>
                <div v-if="computedComboPromoDiscount > 0" class="flex justify-between items-center text-sm font-bold text-emerald-600">
                  <span class="flex items-center gap-1"><Percent class="w-3.5 h-3.5" aria-hidden="true" /> Exam combo discount</span>
                  <span class="font-bold">-₦{{ computedComboPromoDiscount.toLocaleString() }}</span>
                </div>
                <div v-if="computedBrethrenDiscount > 0" class="flex justify-between items-center text-sm font-bold text-parentPrimary">
                  <span class="flex items-center gap-1"><Users class="w-3 h-3" /> Brethren Split</span>
                  <span class="font-bold">-₦{{ computedBrethrenDiscount.toLocaleString() }}</span>
                </div>
                <div v-if="computedPromoDiscount > 0" class="flex justify-between items-center text-sm font-bold text-blue-500">
                  <span class="flex items-center gap-1"><Tag class="w-3 h-3" /> Promo ({{ promoCodeObj.code }})</span>
                  <span class="font-bold">-₦{{ computedPromoDiscount.toLocaleString() }}</span>
                </div>
              </div>
              <div class="px-4 sm:px-5 pb-5 pt-3 border-t border-dashed border-gray-300 space-y-5">
                <div v-if="isNightOwl" class="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center gap-3">
                  <FileText class="w-5 h-5" aria-hidden="true" />
                  <div>
                    <p class="text-sm font-bold text-indigo-700">Night Owl Active!</p>
                    <p class="text-sm font-medium text-indigo-600">Enjoy free delivery till 2 AM</p>
                  </div>
                </div>

                <div v-if="!promoCodeObj" class="flex gap-2">
                  <input 
                    v-model="promoCodeInput"
                    @input="handlePromoInput"
                    type="text"
                    placeholder="Promo code"
                    class="promo-input"
                  />
                  <button 
                    @click="validatePromo"
                    :disabled="isValidatingPromo"
                    class="promo-apply"
                  >
                    <Loader2 v-if="isValidatingPromo" class="w-3 h-3 animate-spin" />
                    <span v-else>Apply</span>
                  </button>
                </div>

                <div v-if="debugPromoMsg" class="mt-2 p-2 bg-yellow-50 border border-yellow-200 text-yellow-800 text-[10px] rounded">
                  {{ debugPromoMsg }}
                </div>

                <!-- Mobile Promo Preview Area -->
                <div v-if="isPreviewingPromo" class="flex justify-center mt-2">
                   <Loader2 class="w-4 h-4 text-parentPrimary animate-spin" />
                </div>
                <div v-else-if="promoPreview && !promoCodeObj" class="mt-3 p-4 rounded-xl" :class="promoPreview.eligibility.isEligible ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'">
                  <div class="flex items-start gap-3">
                    <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" :class="promoPreview.eligibility.isEligible ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'">
                      <CheckCircle v-if="promoPreview.eligibility.isEligible" class="w-4 h-4" />
                      <XCircle v-else class="w-4 h-4" />
                    </div>
                    <div>
                      <p class="text-sm font-bold" :class="promoPreview.eligibility.isEligible ? 'text-emerald-800' : 'text-red-800'">
                        {{ promoPreview.eligibility.isEligible ? 'Promo Code Eligible!' : 'Promo Code Not Eligible' }}
                      </p>
                      <p class="text-sm mt-1 leading-relaxed" :class="promoPreview.eligibility.isEligible ? 'text-emerald-700' : 'text-red-700'">
                        <template v-if="promoPreview.eligibility.isEligible">
                          Use code <strong>{{ promoPreview.promo.code }}</strong> to get 
                          <strong>{{ promoPreview.promo.discountType === 'percentage' ? promoPreview.promo.value + '% off' : '₦' + promoPreview.promo.value?.toLocaleString() + ' off' }}</strong> {{ promoPreview.promo.appliesToDeliveryFeeOnly ? 'your delivery fee' : 'your order' }}{{ promoPreview.promo.minOrderAmount ? '. Minimum order of ₦' + promoPreview.promo.minOrderAmount?.toLocaleString() + ' required' : '' }}.
                          {{ promoPreview.promo.maxDiscountAmount ? 'Maximum discount: ₦' + promoPreview.promo.maxDiscountAmount?.toLocaleString() + '.' : '' }}
                        </template>
                        <template v-else>
                          <span class="block">This code can't be used on this order:</span>
                          <ul class="mt-1.5 space-y-1">
                            <li v-for="(reason, i) in promoPreviewReasons" :key="i" class="flex gap-1.5">
                              <span class="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-500" />
                              <span>{{ reason }}</span>
                            </li>
                          </ul>
                        </template>
                      </p>
                    </div>
                  </div>
                </div>
                <div v-if="user && user.freeDeliveryTokens > 0 && !isBirthday" class="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-xl cursor-pointer hover:bg-orange-100/50 transition-colors" @click="useFreeDeliveryToken = !useFreeDeliveryToken">
                  <div class="flex flex-col">
                    <span class="text-sm font-bold text-orange-600 flex items-center gap-1"><Ticket class="w-3.5 h-3.5" aria-hidden="true" /> Use free delivery</span>
                    <span class="text-[9px] text-orange-500 font-medium">You have {{ user.freeDeliveryTokens }} left</span>
                  </div>
                  <div class="w-8 h-4 rounded-full transition-colors relative" :class="useFreeDeliveryToken ? 'bg-orange-500' : 'bg-orange-200'">
                    <div class="absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all" :class="useFreeDeliveryToken ? 'left-[18px]' : 'left-0.5'"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Order Items (Step 1) - PREMIUM REDESIGN -->
            <div v-if="checkoutStep === 'cart'" class="w-full mx-auto space-y-6">
              <GroupPayerChoice
                v-if="groupOrder && groupOrder.status === 'open' && isHost"
                v-model="splitGroupType"
              />

              <!-- FULL GROUP ORDER ITEMS (Visible to Host & All Participants) -->
              <div v-if="groupOrder && groupOrder.participants" class="vendor-card group-order-card space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-gray-100">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-gray-900 text-white rounded-[1.1rem] flex items-center justify-center shrink-0">
                      <Users class="w-5 h-5" />
                    </div>
                    <div>
                      <div class="flex items-center gap-2 flex-wrap">
                        <h3 class="text-base font-bold text-gray-900 tracking-tight">{{ groupOrder.name || 'Group Order' }}</h3>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-[#FF5C1A] border border-orange-200">{{ groupOrder.inviteCode }}</span>
                      </div>
                      <p class="text-xs text-gray-500 font-medium mt-0.5">
                        {{ groupOrder.participants.length }} {{ groupOrder.participants.length === 1 ? 'person' : 'people' }} · {{ totalGroupItemsCount }} {{ totalGroupItemsCount === 1 ? 'item' : 'items' }} · {{ activeGroupVendorIds.length }} {{ activeGroupVendorIds.length === 1 ? 'store' : 'stores' }}
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <button
                      v-if="groupOrder.status === 'open'"
                      type="button"
                      @click="copyGroupInviteLink"
                      class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:border-[#FF5C1A] hover:text-[#FF5C1A] transition-colors cursor-pointer"
                    >
                      <Copy class="w-3.5 h-3.5" /> Invite Link
                    </button>
                    <NuxtLink
                      v-if="groupOrder.status === 'open'"
                      :to="activeCode ? `/vendors?group=${activeCode}` : '/vendors'"
                      class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-[#FF5C1A] transition-colors"
                    >
                      <Store class="w-3.5 h-3.5" /> + Add Store
                    </NuxtLink>
                    <button
                      v-if="groupOrder.status === 'open'"
                      type="button"
                      @click="requestLeaveGroup"
                      class="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-500 hover:border-rose-300 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      Leave
                    </button>
                  </div>
                </div>

                <p v-if="groupOrder.status === 'open'" class="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 text-[11px] font-medium leading-relaxed text-emerald-800">
                  <Wallet class="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>If the host chooses Split the Bill, your share is collected automatically from your Erranders wallet when they lock the order. Keep enough balance.</span>
                </p>

                <!-- Each participant's items grouped by store -->
                <div class="space-y-3">
                  <div
                    v-for="(participant, pIdx) in groupOrder.participants"
                    :key="'grp-p-' + (participant.user?._id || participant.user || pIdx)"
                    class="rounded-2xl border border-gray-100 bg-gray-50/50 p-2.5 sm:p-4 space-y-2.5 sm:space-y-3"
                  >
                    <div class="flex items-center justify-between gap-3">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div class="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-700 overflow-hidden shrink-0">
                          <img v-if="participant.user?.avatar" :src="participant.user.avatar" class="w-full h-full object-cover" />
                          <span v-else>{{ participantDisplayName(participant, pIdx)[0] }}</span>
                        </div>
                        <div class="min-w-0">
                          <div class="flex items-center gap-1.5 flex-wrap">
                            <p class="text-sm font-bold text-gray-900 truncate">{{ participantDisplayName(participant, pIdx) }}</p>
                            <span v-if="isParticipantHost(participant)" class="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded text-[9px] font-bold">Host</span>
                            <span v-if="isCurrentParticipant(participant)" class="px-1.5 py-0.5 bg-orange-100 text-[#FF5C1A] rounded text-[9px] font-bold">You</span>
                          </div>
                          <p class="text-[11px] font-medium text-gray-500">
                            {{ (participant.items || []).reduce((s: number, it: any) => s + (Number(it.quantity) || 1), 0) }} items · ₦{{ participantItemsTotal(participant).toLocaleString() }}
                          </p>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <span
                          v-if="groupOrder.status === 'locked' && groupOrder.splitType === 'split_bill'"
                          class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                          :class="participant.hasPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'"
                        >
                          {{ participant.hasPaid ? 'Paid' : 'Unpaid' }}
                        </span>
                        <span
                          v-else
                          class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                          :class="participant.isReady ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'"
                        >
                          {{ participant.isReady ? 'Ready' : 'Carting' }}
                        </span>
                      </div>
                    </div>

                    <!-- Participant items grouped by store -->
                    <div v-if="participant.items && participant.items.length > 0" class="space-y-2.5 pt-0.5">
                      <div
                        v-for="storeGroup in groupParticipantByVendor(participant)"
                        :key="storeGroup.key"
                        class="rounded-xl bg-white border border-gray-100 p-2.5 sm:p-3.5 space-y-2.5"
                      >
                        <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-gray-50">
                          <span class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800">
                            <Store class="w-3.5 h-3.5 text-[#FF5C1A]" />
                            {{ toTitleCase(storeGroup.storeName) }}
                          </span>
                          <span class="text-[11px] font-semibold text-gray-400">
                            {{ storeGroup.items.reduce((s: number, i: any) => s + (Number(i.quantity) || 1), 0) }} {{ storeGroup.items.reduce((s: number, i: any) => s + (Number(i.quantity) || 1), 0) === 1 ? 'item' : 'items' }}
                          </span>
                        </div>
                        <div
                          v-for="(item, iIdx) in storeGroup.items"
                          :key="String(item.productId || item._id || '') + '-' + iIdx"
                          class="flex items-start gap-3"
                        >
                          <div class="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-gray-100 bg-gray-50 relative">
                            <video v-if="item.image && item.image.match(/\.(mp4|webm|ogg|mov)/i)" :src="item.image" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                            <img v-else-if="item.image" :src="item.image" @error="item.image = ''" class="w-full h-full object-cover" />
                            <div v-else class="flex h-full w-full items-center justify-center bg-[#F6FAF3]">
                              <Package class="h-4 w-4 text-[#C9DCC0]" />
                            </div>
                            <span class="absolute top-0 right-0 bg-gray-900/85 text-white text-[9px] font-bold px-1 rounded-bl">x{{ item.quantity }}</span>
                          </div>
                          <div class="flex-1 min-w-0">
                            <div class="flex items-start justify-between gap-2">
                              <p class="text-sm font-semibold text-gray-900 leading-tight">{{ toTitleCase(item.name) }}</p>
                              <p class="text-sm font-bold text-gray-900 shrink-0">₦{{ groupItemLineTotal(item).toLocaleString() }}</p>
                            </div>
                            <div v-if="item.customizations && item.customizations.length > 0" class="mt-1 space-y-0.5 pl-2 border-l-2 border-[#FF5C1A]/20">
                              <p v-for="(c, cIdx) in getGroupedCustomizations(item.customizations)" :key="cIdx" class="text-[11px] font-medium text-gray-500 flex justify-between gap-2">
                                <span class="truncate">{{ c.quantity > 1 ? c.quantity + 'x ' : '' }}{{ c.name }}</span>
                                <span v-if="c.price > 0" class="shrink-0 text-gray-600">+₦{{ c.price.toLocaleString() }}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p v-else class="text-xs text-gray-400 italic pl-1">Still browsing stores — no items added yet.</p>
                  </div>
                </div>
              </div>

              <div v-if="cartStore.allVendorIds.value.length > 0" class="cart-step-heading">
                <div>
                  <h1>{{ groupOrder ? 'Your personal' : 'Your' }} <em>{{ groupOrder ? 'items.' : 'order.' }}</em></h1>
                  <p>{{ groupOrder ? 'Adjust your own items below — changes sync with the group' : 'Check your items — then we’ll get them moving.' }}</p>
                </div>
                <button @click="goBack" class="cart-edit-btn">Edit</button>
              </div>
              <div class="space-y-6">
                <div v-for="vendorId in cartStore.allVendorIds.value" :key="vendorId" class="vendor-card relative group">
                  <!-- Vendor Header -->
                  <div class="flex items-center justify-between mb-6 pb-4 border-b border-gray-100/50">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-[1rem] flex items-center justify-center border border-gray-25/50 shadow-inner">
                        <Store class="w-5 h-5 text-gray-700" />
                      </div>
                      <div>
                        <h4 class="text-base font-bold text-gray-900 tracking-tight">{{ toTitleCase(vendorsMetadata[vendorId]?.storeName || 'Loading...') }}</h4>
                        <p class="text-sm font-medium text-parentPrimary flex items-center gap-1 mt-0.5"><ShoppingBag class="w-3 h-3"/> {{ cartStore.getVendorStats(vendorId).itemCount }} {{ cartStore.getVendorStats(vendorId).itemCount === 1 ? 'item' : 'items' }} selected</p>
                      </div>
                    </div>
                    <button @click="cartStore.clearCart(vendorId)" class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-[1rem] transition-all bg-gray-50/50 border border-transparent hover:border-rose-100" title="Remove Store">
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                  
                  <!-- Packaging options: the vendor may offer more than one, and the label below
                       used to be a static badge with no way to choose. -->
                  <div
                    v-if="!isPharmacyCart && availablePacks(vendorId).length > 1"
                    class="mb-4 rounded-2xl border border-gray-100 bg-gray-50/60 p-3"
                  >
                    <p class="pack-label">Packaging type</p>
                    <div class="pick">
                      <button type="button" class="pick-btn" :aria-expanded="openPack === vendorId" @click="openPack = openPack === vendorId ? '' : vendorId">
                        <span>{{ currentPackLabel(vendorId) }}</span>
                        <ChevronDown class="w-4 h-4" aria-hidden="true" />
                      </button>
                      <div v-if="openPack === vendorId" class="pick-menu">
                        <button
                          v-for="opt in availablePacks(vendorId)"
                          :key="opt.name"
                          type="button"
                          class="pick-item"
                          :class="{ on: selectedPackName(vendorId) === opt.name }"
                          @click="choosePackByName(vendorId, opt.name); openPack = ''"
                        >
                          <span>{{ opt.name }} · ₦{{ Number(opt.price || 0).toLocaleString() }}</span>
                          <Check v-if="selectedPackName(vendorId) === opt.name" class="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Pack Items -->
                  <div v-for="(pack, pIndex) in cartStore.getVendorStats(vendorId).packs" :key="pack.id" class="space-y-3 mb-6 relative">
                    <div v-if="!isPharmacyCart" class="flex items-center gap-3 relative z-10">
                      <div class="h-7 px-3 bg-gray-900 text-white rounded-lg flex items-center justify-center text-sm font-black tracking-wider whitespace-nowrap">Pack {{ pIndex + 1 }}{{ pack.name && !/^pack\s*\d+$/i.test(pack.name) ? ` · ${pack.name}` : '' }}</div>
                      <div class="h-px flex-1 bg-gray-100"></div>
                      <span v-if="getPackContainerFee(vendorId, vendorsMetadata[vendorId], pack.items, pack) > 0" class="text-xs font-bold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-lg whitespace-nowrap">
                        Pack Fee: ₦{{ getPackContainerFee(vendorId, vendorsMetadata[vendorId], pack.items, pack).toLocaleString() }}
                      </span>
                    </div>
                    
                    <div class="space-y-3">
                      <div v-for="(item, iIndex) in pack.items" :key="item.productId + iIndex" class="group/item flex items-start gap-4 p-3 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors border border-gray-50 hover:border-gray-200">
                        <div class="w-14 h-14 rounded-[1rem] overflow-hidden shrink-0 border border-gray-25/60 bg-white relative group-hover/item:shadow-md transition-shadow">
                          <video v-if="item.image && item.image.match(/\.(mp4|webm|ogg|mov)/i)" :src="item.image" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                          <img v-else-if="item.image" :src="item.image" @error="item.image = ''" class="w-full h-full object-cover transform group-hover/item:scale-105 transition-transform duration-500" />
                          <div v-else class="flex h-full w-full items-center justify-center bg-[#F6FAF3]">
                            <Package class="h-5 w-5 text-[#C9DCC0]" />
                          </div>
                          <div class="absolute top-0 right-0 bg-gray-900/80 backdrop-blur-sm text-white text-[9px] font-black px-1.5 py-0.5 rounded-bl-lg">x{{ item.quantity }}</div>
                        </div>
                        <div class="flex-1 min-w-0 pt-0.5">
                          <div class="flex justify-between items-start mb-1 gap-2">
                            <div class="flex-1 min-w-0">
                              <h5 class="text-sm font-bold text-gray-900 truncate">{{ toTitleCase(item.name) }}</h5>
                              <p v-if="item.customizations && item.customizations.length > 0" class="text-sm font-bold text-parentPrimary mt-0.5 bg-parentPrimary/10 inline-block px-2 py-0.5 rounded-full">Base: ₦{{ item.price?.toLocaleString() }}</p>
                            </div>
                            <div class="text-right shrink-0">
                              <p class="text-sm font-black text-gray-900 leading-none">₦{{ ((item.subtotal || (item.price * item.quantity)) / item.quantity).toLocaleString() }}</p>
                              <p class="text-[9px] font-medium text-gray-400 mt-1">Each</p>
                            </div>
                          </div>

                          <div v-if="item.customizations && item.customizations.length > 0" class="mt-3 pl-3 border-l-2 border-parentPrimary/20 space-y-1.5">
                            <p v-for="(c, cIdx) in getGroupedCustomizations(item.customizations)" :key="cIdx" class="text-sm font-medium text-gray-600 flex justify-between items-center group/cust">
                              <span class="truncate pr-2 flex items-center gap-1.5">
                                <div class="w-1 h-1 rounded-full bg-gray-300 group-hover/cust:bg-parentPrimary transition-colors"></div>
                                {{ c.quantity > 1 ? c.quantity + 'x ' : '' }}{{ c.name }}
                              </span>
                              <span v-if="c.price > 0" class="text-gray-900 font-bold bg-white px-1.5 rounded border border-gray-50 text-sm shrink-0">+₦{{ c.price.toLocaleString() }}</span>
                            </p>
                          </div>
                          
                          <div class="flex justify-between items-end mt-3 pt-3 border-t border-gray-100/50">
                            <div class="text-sm text-gray-400 font-medium flex items-center gap-1"><Info class="w-3 h-3"/> Subtotal</div>
                            <span class="text-sm font-black text-parentPrimary drop-shadow-sm">₦{{ (item.subtotal || (item.price * item.quantity)).toLocaleString() }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT: Order Summary Sidebar -->
          <div class="cart-sidebar w-[340px] shrink-0">
            <div class="sticky top-[65px] space-y-6">
              
              <!-- DESKTOP: Group Order Banner -->
              <div v-if="!groupOrder" class="cart-group-banner relative overflow-hidden bg-gray-900 rounded-[1.5rem] p-5 flex items-center justify-between cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group border border-gray-800" @click="showStartGroupModal = true">
                <div class="absolute -right-4 -top-4 w-32 h-32 bg-parentPrimary/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                <div class="flex-1 relative z-10">
                  <h4 class="text-sm font-black text-white mb-1 flex items-center gap-2">Order together, pay less <Users class="w-4 h-4" aria-hidden="true" /></h4>
                  <p class="text-xs font-medium text-white/90 leading-relaxed">Turn this cart into a group pool and share the delivery fee with your friends.</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center shrink-0 ml-4 group-hover:bg-parentPrimary transition-colors relative z-10">
                  <Users class="w-4 h-4" />
                </div>
              </div>
              
              <!-- Top Notice Banner -->
              <div v-if="computedComboPromoDiscount > 0" class="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-3">
                <div class="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Percent class="w-5 h-5 text-emerald-600" aria-hidden="true" />
                </div>
                <div>
                  <h4 class="text-sm font-bold text-emerald-800">Exam Combo Promo Applied!</h4>
                  <p class="text-sm text-emerald-600 mt-0.5">A ₦1,000 discount has been applied to your checkout for selecting a promo vendor combo.</p>
                </div>
              </div>

              <!-- Premium Order Summary -->
              <div class="cart-summary-card bg-white rounded-2xl border border-gray-200/70 overflow-hidden relative shadow-[0_1px_2px_rgba(0,0,0,0.03)]">

                <div class="card-head summary-head">
                  <div class="card-icon">
                    <Receipt class="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 class="card-title">Your order at a glance</h3>
                </div>
                
                <div class="px-6 py-5 space-y-3.5 relative z-10">
                  <div class="flex justify-between items-center text-sm font-medium text-[var(--mute)]">
                    <span>Subtotal</span>
                    <span class="text-gray-900 font-bold">₦{{ (groupOrder ? groupSubtotal : cartSubtotalSafe)?.toLocaleString() }}</span>
                  </div>
                  <div v-if="computedTotalDeliveryFee > 0" class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                    <span>Delivery <span v-if="!groupOrder && cartStore.allVendorIds.length > 1" class="text-[10px] font-medium text-gray-400">· {{ cartStore.allVendorIds.length }} stores</span></span>
                    <span :class="isBirthday ? 'line-through text-gray-400' : 'text-gray-900 font-bold'">₦{{ computedTotalDeliveryFee.toLocaleString() }}</span>
                  </div>
                  <div v-if="computedTotalPackagingFee > 0" class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                    <span>Packaging fee</span>
                    <span class="text-gray-900 font-bold">₦{{ computedTotalPackagingFee.toLocaleString() }}</span>
                  </div>
                  <div class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                    <span>Service charge</span>
                    <span class="text-gray-900 font-bold">₦{{ computedTotalServiceFee.toLocaleString() }}</span>
                  </div>
                  <div v-if="computedHostedStoreFee > 0" class="flex justify-between items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                    <span>Hosted store handling</span>
                    <span class="text-gray-900 font-bold">₦{{ computedHostedStoreFee.toLocaleString() }}</span>
                  </div>
                  
                  <!-- Discounts Area -->
                  <div
                    v-if="isBirthday || computedTokenDiscount > 0 || computedComboPromoDiscount > 0 || computedBrethrenDiscount > 0 || computedPromoDiscount > 0"
                    class="pt-4 mt-4 border-t border-gray-100 border-dashed space-y-2.5"
                  >
                    <div v-if="isBirthday" class="flex justify-between items-center text-sm font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                      <span class="flex items-center gap-2"><Gift class="w-4 h-4" aria-hidden="true" /> Birthday treat</span>
                      <span class="font-black">-₦{{ computedBirthdayDiscount.toLocaleString() }}</span>
                    </div>
                    <div v-if="computedTokenDiscount > 0" class="flex justify-between items-center text-sm font-bold text-orange-700 bg-orange-50 px-3 py-2 rounded-lg">
                      <span class="flex items-center gap-2"><Ticket class="w-4 h-4" aria-hidden="true" /> Streak free delivery</span>
                      <span class="font-black">-₦{{ computedTokenDiscount.toLocaleString() }}</span>
                    </div>
                    <div v-if="computedComboPromoDiscount > 0" class="flex justify-between items-center text-sm font-bold text-teal-700 bg-teal-50 px-3 py-2 rounded-lg">
                      <span class="flex items-center gap-2"><Percent class="w-4 h-4" aria-hidden="true" /> Exam combo discount</span>
                      <span class="font-black">-₦{{ computedComboPromoDiscount.toLocaleString() }}</span>
                    </div>
                    <div v-if="computedBrethrenDiscount > 0" class="flex justify-between items-center text-sm font-bold text-parentPrimary bg-parentPrimary/10 px-3 py-2 rounded-lg">
                      <span class="flex items-center gap-2"><Users class="w-3.5 h-3.5" /> Brethren Split</span>
                      <span class="font-black">-₦{{ computedBrethrenDiscount.toLocaleString() }}</span>
                    </div>
                    <div v-if="computedPromoDiscount > 0" class="flex justify-between items-center text-sm font-bold text-blue-700 bg-blue-50 px-3 py-2 rounded-lg">
                      <span class="flex items-center gap-2"><Tag class="w-3.5 h-3.5" /> Promo ({{ promoCodeObj.code }})</span>
                      <span class="font-black">-₦{{ computedPromoDiscount.toLocaleString() }}</span>
                    </div>
                  </div>
                </div>
                
                <div class="px-6 pb-6 pt-5 border-t border-gray-100 space-y-5 relative z-10 bg-[#FBFAF8]">
                  <div v-if="isNightOwl" class="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center gap-3">
                    <FileText class="w-5 h-5" aria-hidden="true" />
                    <div>
                      <p class="text-sm font-bold text-indigo-700">Night Owl Active!</p>
                      <p class="text-sm font-medium text-indigo-600">Enjoy free delivery till 2 AM</p>
                    </div>
                  </div>

                  <div v-if="!promoCodeObj">
                    <label for="cart-promo" class="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Got a promo code?</label>
                    <div class="flex items-stretch gap-2">
                      <input
                        id="cart-promo"
                        v-model="promoCodeInput"
                        @input="handlePromoInput"
                        @keyup.enter="validatePromo"
                        type="text"
                        placeholder="Type your code"
                        class="relative min-w-0 flex-1 px-4 py-3 bg-white border border-gray-200 focus:border-parentPrimary/60 focus:ring-2 focus:ring-parentPrimary/15 rounded-xl text-sm font-bold text-gray-900 outline-none uppercase placeholder:text-gray-400 placeholder:normal-case transition-all"
                      />
                      <button
                        type="button"
                        @click="validatePromo"
                        :disabled="isValidatingPromo"
                        class="relative shrink-0 px-5 py-3 bg-gray-900 text-white rounded-xl text-sm font-black hover:bg-gray-800 disabled:opacity-50 transition-all active:scale-95"
                      >
                        <Loader2 v-if="isValidatingPromo" class="w-4 h-4 animate-spin" />
                        <span v-else>Apply</span>
                      </button>
                    </div>
                  </div>
                  
                  <div v-if="debugPromoMsg" class="mt-2 p-2 bg-yellow-50 border border-yellow-200 text-yellow-800 text-[10px] rounded">
                    {{ debugPromoMsg }}
                  </div>

                  <!-- Promo Preview Area -->
                  <div v-if="isPreviewingPromo" class="flex justify-center mt-2">
                     <Loader2 class="w-4 h-4 text-parentPrimary animate-spin" />
                  </div>
                  <div v-else-if="promoPreview && !promoCodeObj" class="p-4 rounded-xl border" :class="promoPreview.eligibility.isEligible ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'">
                    <div class="flex items-start gap-3">
                      <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" :class="promoPreview.eligibility.isEligible ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'">
                        <CheckCircle v-if="promoPreview.eligibility.isEligible" class="w-4 h-4" />
                        <XCircle v-else class="w-4 h-4" />
                      </div>
                      <div>
                        <p class="text-sm font-bold" :class="promoPreview.eligibility.isEligible ? 'text-emerald-800' : 'text-red-800'">
                          {{ promoPreview.eligibility.isEligible ? 'Promo Code Eligible!' : 'Promo Code Not Eligible' }}
                        </p>
                        <div class="text-sm mt-1 leading-relaxed" :class="promoPreview.eligibility.isEligible ? 'text-emerald-700' : 'text-red-700'">
                          <template v-if="promoPreview.eligibility.isEligible">
                            Use code <strong>{{ promoPreview.promo.code }}</strong> to get 
                            <strong>{{ promoPreview.promo.discountType === 'percentage' ? promoPreview.promo.value + '% off' : '₦' + promoPreview.promo.value?.toLocaleString() + ' off' }}</strong> {{ promoPreview.promo.appliesToDeliveryFeeOnly ? 'your delivery fee' : 'your order' }}{{ promoPreview.promo.minOrderAmount ? '. Minimum order of ₦' + promoPreview.promo.minOrderAmount?.toLocaleString() + ' required' : '' }}.
                            {{ promoPreview.promo.maxDiscountAmount ? 'Maximum discount: ₦' + promoPreview.promo.maxDiscountAmount?.toLocaleString() + '.' : '' }}
                          </template>
                          <template v-else>
                            <span class="block">This code can't be used on this order:</span>
                            <ul class="mt-1.5 space-y-1">
                              <li v-for="(reason, i) in promoPreviewReasons" :key="i" class="flex gap-1.5">
                                <span class="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-500" />
                                <span>{{ reason }}</span>
                              </li>
                            </ul>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-if="user && user.freeDeliveryTokens > 0 && !isBirthday" class="flex items-center justify-between p-3.5 bg-orange-50 border border-orange-200 rounded-xl cursor-pointer hover:bg-orange-100/70 transition-all" @click="useFreeDeliveryToken = !useFreeDeliveryToken">
                    <div class="flex flex-col">
                      <span class="text-sm font-bold text-orange-700 flex items-center gap-1.5"><Ticket class="w-4 h-4"/> Use Free Delivery</span>
                      <span class="text-xs text-orange-600/80 font-medium mt-0.5">You have {{ user.freeDeliveryTokens }} left</span>
                    </div>
                    <div class="w-10 h-5 rounded-full transition-all relative border" :class="useFreeDeliveryToken ? 'bg-orange-500 border-orange-500' : 'bg-gray-200 border-gray-300'">
                      <div class="absolute top-[3px] w-3 h-3 rounded-full bg-white shadow-sm transition-all" :class="useFreeDeliveryToken ? 'left-[22px]' : 'left-1'"></div>
                    </div>
                  </div>
                  
                  <p v-if="computedTotalDeliveryFee > 0" class="fee-note">
                    Delivery depends on distance. A pickup point costs less than your door.
                  </p>

                  <div class="total-row">
                    <div>
                      <p class="total-label">Total</p>
                      <p class="total-value">₦{{ finalTotal.toLocaleString() }}</p>
                    </div>
                    <p class="total-note">
                      <Lock class="w-3.5 h-3.5" aria-hidden="true" />
                      Paid securely
                    </p>
                  </div>

                  <button
                    v-if="canCheckout"
                    @click="checkoutStep === 'cart' ? checkoutStep = 'checkout' : startPayment()"
                    :disabled="placing || (checkoutStep === 'checkout' && paymentMethod === 'wallet' && balance < finalTotal)"
                    class="pay-btn"
                  >
                    <Loader2 v-if="placing" class="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span v-if="placing">Processing</span>
                    <span v-else-if="checkoutStep === 'cart'">Review and pay</span>
                    <span v-else>Pay ₦{{ finalTotal.toLocaleString() }}</span>
                    <ArrowRight v-if="!placing" class="w-4 h-4" aria-hidden="true" />
                  </button>
                  <div v-else class="cart-waiting-action w-full py-4 bg-gray-100 text-gray-500 rounded-2xl text-sm font-medium tracking-wider text-center">
                    {{ groupOrder?.status === 'open' ? 'Waiting for host to checkout' : (getMyStatus?.hasPaid ? 'You have paid' : 'Waiting for Sponsor to pay') }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="h-40 lg:hidden" aria-hidden="true"></div>

      <!-- ===== MOBILE FLOATING CHECKOUT BAR ===== -->
      <div v-if="!cartStore.isEmpty.value || (groupOrder && totalGroupItemsCount > 0)" class="fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-3 right-3 sm:left-4 sm:right-4 z-40 lg:hidden">
        <div class="cart-mobile-bar bg-gray-900 rounded-2xl px-5 py-4 text-white flex items-center justify-between border border-gray-50">
          <div>
            <p class="text-[9px] font-bold text-white/40 tracking-wider mb-0.5">Total</p>
            <h3 class="text-xl font-medium text-white tracking-tighter leading-none">₦{{ finalTotal.toLocaleString() }}</h3>
          </div>
          <button 
            v-if="canCheckout"
            @click="checkoutStep === 'cart' ? checkoutStep = 'checkout' : startPayment()"
            :disabled="placing || (checkoutStep === 'checkout' && paymentMethod === 'wallet' && balance < finalTotal)"
            class="px-4 py-3.5 bg-parentPrimary text-white rounded-xl text-sm font-medium tracking-wider hover:scale-105 active:scale-95 transition-all disabled:opacity-30 flex items-center gap-2 border border-gray-50 shadow-parentPrimary/30"
          >
            <div v-if="placing" class="w-4 h-4 border border-white/20 border-t-white rounded-full animate-spin"></div>
            <span v-else>{{ checkoutStep === 'cart' ? 'Review and pay' : 'Pay Now' }}</span>
            <ArrowRight v-if="!placing" class="w-3.5 h-3.5" />
          </button>
          <div v-else class="px-4 py-3.5 bg-gray-100 text-gray-500 rounded-xl text-sm font-medium tracking-wider text-center flex items-center justify-center">
            {{ groupOrder?.status === 'open' ? 'Waiting for Host' : (getMyStatus?.hasPaid ? 'Paid' : 'Waiting for Sponsor') }}
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="rxPreviewOpen" class="fixed inset-0 z-[230] flex items-center justify-center bg-gray-900/80 p-4" @click="rxPreviewOpen = false">
        <img :src="prescriptionImage" alt="Prescription" class="max-h-[88vh] max-w-full rounded-xl object-contain" />
      </div>
    </Teleport>

    <!-- ===== MOBILE DRAWER: Review Items ===== -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="showOrderBreakdown" class="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm lg:hidden" @click="showOrderBreakdown = false"></div>
      </Transition>
      <Transition
        enter-active-class="transition-transform duration-300 ease-out"
        enter-from-class="translate-y-full"
        enter-to-class="translate-y-0"
        leave-active-class="transition-transform duration-200 ease-in"
        leave-from-class="translate-y-0"
        leave-to-class="translate-y-full"
      >
        <div v-if="showOrderBreakdown" class="review-sheet">
          <div class="review-head">
            <div class="review-grip" aria-hidden="true"></div>
            <div class="flex items-center justify-between">
              <div>
                <h2 class="card-title">Review items</h2>
                <p class="card-sub">Check your packs and quantities</p>
              </div>
              <button type="button" class="head-btn" aria-label="Close" @click="showOrderBreakdown = false">
                <X class="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div class="flex-1 overflow-y-auto px-5 py-4 space-y-6 pb-8 scrollbar-hide">
            <template v-if="groupOrder && totalGroupItemsCount > 0">
              <div v-for="(participant, pIdx) in groupOrder.participants" :key="'mb-grp-' + (participant.user?._id || participant.user || pIdx)" class="space-y-3 pb-4 border-b border-gray-100 last:border-0">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-700">{{ participantDisplayName(participant, pIdx)[0] }}</span>
                    <span class="text-sm font-bold text-gray-900">{{ participantDisplayName(participant, pIdx) }}</span>
                    <span v-if="isParticipantHost(participant)" class="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded text-[9px] font-bold">Host</span>
                  </div>
                  <span class="text-sm font-bold text-gray-900">₦{{ participantItemsTotal(participant).toLocaleString() }}</span>
                </div>
                <div v-for="storeGroup in groupParticipantByVendor(participant)" :key="'mb-sg-' + storeGroup.key" class="pl-3 border-l-2 border-orange-100 space-y-2">
                  <p class="text-xs font-bold text-[#FF5C1A]">{{ toTitleCase(storeGroup.storeName) }}</p>
                  <div v-for="(item, iIdx) in storeGroup.items" :key="'mb-gi-' + iIdx" class="flex items-start justify-between gap-2 text-sm">
                    <div class="min-w-0">
                      <p class="font-medium text-gray-900">{{ item.quantity }}× {{ toTitleCase(item.name) }}</p>
                      <p v-if="item.customizations?.length" class="text-xs text-gray-500">
                        {{ getGroupedCustomizations(item.customizations).map((c: any) => `${c.quantity > 1 ? c.quantity + 'x ' : ''}${c.name}`).join(', ') }}
                      </p>
                    </div>
                    <span class="font-bold text-gray-900 shrink-0">₦{{ groupItemLineTotal(item).toLocaleString() }}</span>
                  </div>
                </div>
              </div>
            </template>
            <div v-else v-for="vendorId in cartStore.allVendorIds.value" :key="'mb-' + vendorId" class="space-y-4">
              <div class="flex items-center gap-2.5">
                <div class="w-7 h-7 bg-parentPrimary/10 rounded-lg flex items-center justify-center">
                  <ShoppingBag class="w-3.5 h-3.5 text-parentPrimary" />
                </div>
                <h4 class="text-sm font-medium text-gray-900">{{ toTitleCase(vendorsMetadata[vendorId]?.storeName || '') }}</h4>
              </div>
              
              <div v-if="vendorsMetadata[vendorId]?.packs?.length > 0 && !cartStore.getVendorStats(vendorId).packs.flatMap(p => p.items).every(i => i.isPackagingFeeIncluded)" class="pl-3 border-l-2 border-gray-50 space-y-1">
                <p class="pack-label">Packaging type</p>
                <div class="pick">
                  <button type="button" class="pick-btn" :aria-expanded="openPack === 'review-' + vendorId" @click="openPack = openPack === 'review-' + vendorId ? '' : 'review-' + vendorId">
                    <span>{{ selectedPacks[vendorId]?.name || 'Choose' }} · ₦{{ Number(selectedPacks[vendorId]?.price || 0).toLocaleString() }}</span>
                    <ChevronDown class="w-4 h-4" aria-hidden="true" />
                  </button>
                  <div v-if="openPack === 'review-' + vendorId" class="pick-menu">
                    <button
                      v-for="(packOption, idx) in vendorsMetadata[vendorId].packs"
                      :key="idx"
                      type="button"
                      class="pick-item"
                      :class="{ on: selectedPacks[vendorId]?.name === packOption.name }"
                      @click="choosePack(vendorId, packOption); openPack = ''"
                    >
                      <span>{{ packOption.name }} · ₦{{ Number(packOption.price || 0).toLocaleString() }}</span>
                      <Check v-if="selectedPacks[vendorId]?.name === packOption.name" class="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
              <div v-for="(pack, pIndex) in cartStore.getVendorStats(vendorId).packs" :key="'mb-pack-' + pack.id" class="pl-3 border-l-2 border-gray-50 space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="pack-chip">Pack {{ pIndex + 1 }}{{ pack.name && !/^pack\s*\d+$/i.test(pack.name) ? ` · ${pack.name}` : '' }}</span>
                    <span v-if="!isPharmacyCart && getPackContainerFee(vendorId, vendorsMetadata[vendorId], pack.items, pack) > 0" class="text-[11px] font-bold text-gray-500">
                      · Pack Fee ₦{{ getPackContainerFee(vendorId, vendorsMetadata[vendorId], pack.items, pack).toLocaleString() }}
                    </span>
                  </div>
                  <button type="button" class="link-danger shrink-0" @click="cartStore.removePack(vendorId, pack.id)">Remove</button>
                </div>
                <div v-for="(item, iIndex) in pack.items" :key="'mb-item-'+iIndex" class="flex items-start gap-3">
                  <div class="w-11 h-11 bg-gray-50 rounded-lg overflow-hidden border border-gray-50 shrink-0 mt-1">
                    <video v-if="item.image && item.image.match(/\.(mp4|webm|ogg|mov)/i)" :src="item.image" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                    <img v-else-if="item.image" :src="item.image" @error="item.image = ''" class="w-full h-full object-cover" />
                          <div v-else class="flex h-full w-full items-center justify-center bg-[#F6FAF3]">
                            <Package class="h-5 w-5 text-[#C9DCC0]" />
                          </div>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-start mb-1 gap-2">
                      <div class="flex-1 min-w-0">
                        <h5 class="text-sm font-medium text-gray-900 truncate">{{ toTitleCase(item.name) }}</h5>
                        <p v-if="item.customizations && item.customizations.length > 0" class="text-sm font-medium text-gray-400 mt-0.5">Base: ₦{{ item.price?.toLocaleString() }}</p>
                      </div>
                      <p class="text-sm font-bold text-gray-900 shrink-0">₦{{ ((item.subtotal || (item.price * item.quantity)) / item.quantity).toLocaleString() }}</p>
                    </div>
                    
                    <div v-if="item.customizations && item.customizations.length > 0" class="mt-1.5 mb-2 pl-2 border-l-2 border-gray-100 space-y-1">
                      <p v-for="(c, cIdx) in getGroupedCustomizations(item.customizations)" :key="cIdx" class="text-sm font-medium text-gray-500 flex justify-between">
                        <span class="truncate pr-2">{{ c.quantity > 1 ? c.quantity + 'x ' : '' }}{{ c.name }}</span>
                        <span v-if="c.price > 0" class="text-gray-400 shrink-0">+₦{{ c.price.toLocaleString() }}</span>
                      </p>
                    </div>

                    <div class="flex items-center justify-between mt-2">
                      <p class="text-sm font-bold text-parentPrimary">Total: ₦{{ (item.subtotal || (item.price * item.quantity)).toLocaleString() }}</p>
                      <div class="qty">
                        <button type="button" class="qty-btn" aria-label="Fewer" @click="cartStore.updateItemQuantity(vendorId, pack.id, iIndex, item.quantity - 1)">−</button>
                        <span class="text-sm font-medium min-w-[16px] text-center">{{ item.quantity }}</span>
                        <button type="button" class="qty-btn" aria-label="More" @click="cartStore.updateItemQuantity(vendorId, pack.id, iIndex, item.quantity + 1)">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="review-foot">
            <button type="button" class="pay-btn" @click="showOrderBreakdown = false">Done reviewing</button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Top-up Wallet Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="showTopupModal" class="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" @click.self="showTopupModal = false">
          <div class="bg-white rounded-[2rem] w-full max-w-sm p-5 text-center animate-zoom-in">
            <div class="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-100">
              <Wallet class="w-7 h-7" />
            </div>
            <h2 class="text-xl font-medium text-gray-900 mb-2 tracking-tight">Fund Wallet</h2>
            <p class="text-sm font-medium text-gray-400 mb-6">Enter the amount to add. You'll be redirected to Paystack.</p>
            <div class="space-y-4">
              <div class="text-left">
                <p class="text-sm font-medium text-gray-400 tracking-wider mb-2 pl-1">Amount (NGN)</p>
                <input 
                  v-model="formattedTopupAmount" 
                  type="text"
                  placeholder="e.g. 5,000"
                  class="w-full px-5 py-4 bg-gray-50 border border-transparent focus:border-emerald-500/20 rounded-xl text-xl font-bold text-gray-900 outline-none transition-all"
                />
              </div>
              <button 
                @click="startTopup" 
                :disabled="loadingPayment || topupAmount <= 0"
                class="w-full py-4 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-emerald-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Loader2 v-if="loadingPayment" class="w-4 h-4 animate-spin" />
                <span>Fund Wallet Now</span>
              </button>
            </div>
            <button @click="showTopupModal = false" class="mt-5 text-sm font-medium text-gray-300 hover:text-gray-900 transition-colors">Maybe Later</button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Placing Order Loader -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="placing" class="fixed inset-0 z-[200] bg-gray-900/95 backdrop-blur-xl flex flex-col items-center justify-center text-center p-4 text-white">
          <div class="w-20 h-20 mb-8 relative">
            <div class="absolute inset-0 border-4 border-white/10 rounded-full"></div>
            <div class="absolute inset-0 border-4 border-t-parentPrimary rounded-full animate-spin"></div>
          </div>
          <h2 class="text-2xl font-medium mb-2 tracking-tight">Finalizing order...</h2>
          <p class="text-white/40 font-bold text-sm">Redirecting to payment...</p>
        </div>
      </Transition>
    </Teleport>

    <!-- Auth Modal -->
    <CheckoutAuthModal
      v-model="showAuthModal"
      @authenticated="handleAuthenticated"
      @guest-checkout="handleGuestCheckout"
    />

    <!-- Start Group Order Modal -->
    <StartGroupOrderModal
      :isOpen="showStartGroupModal"
      @close="showStartGroupModal = false"
    />

    <!-- Leave Group Confirmation Modal -->
    <Teleport to="body">
      <div
        v-if="showLeaveGroupModal"
        style="color-scheme: light;"
        class="fixed inset-0 z-[140] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 overscroll-contain"
        @click.self="showLeaveGroupModal = false"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-group-title"
          class="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-2xl space-y-4 text-gray-900"
        >
          <div class="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <Users class="w-6 h-6" aria-hidden="true" />
          </div>
          <div class="text-center space-y-1.5">
            <h3 id="leave-group-title" class="text-lg font-extrabold text-gray-900">Leave Group Order?</h3>
            <p class="text-xs sm:text-sm text-gray-500 leading-relaxed">
              You're about to leave
              <strong class="text-gray-800">{{ groupOrder?.name || 'this group pool' }}</strong>
              <span v-if="groupOrder?.inviteCode" class="text-gray-700 font-bold"> (#{{ groupOrder.inviteCode }})</span>.
              Your items will be removed from this shared pool.
            </p>
          </div>
          <div class="flex gap-2.5 pt-1">
            <button
              type="button"
              :disabled="leavingGroup"
              @click="showLeaveGroupModal = false"
              class="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold transition-colors cursor-pointer"
            >
              Stay in Pool
            </button>
            <button
              type="button"
              :disabled="leavingGroup"
              @click="confirmLeaveGroup"
              class="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Loader2 v-if="leavingGroup" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{{ leavingGroup ? 'Leaving...' : 'Yes, Leave' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ShoppingCart, Repeat, ArrowLeft, Moon, ArrowRight, Home, Building2, MapPin, Search, Plus, Copy, Calendar, Clock, Lock, CreditCard, ChevronDown, Check, FileText, Gift, Wallet, Loader2, RefreshCw, Trash2, Tag, Percent, Users, Package, Ticket, Store, Receipt, Box, Info, ShoppingBag, ImagePlus, CheckCircle, CheckCircle2, XCircle, ShieldCheck, DoorOpen, ShoppingBasket, CloudRain, X, ArrowUpRight, Star, Share2 } from 'lucide-vue-next';
import AnimatedInput from '@/components/ui/AnimatedInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import CheckoutAuthModal from '@/components/CheckoutAuthModal.vue';
import StartGroupOrderModal from '@/components/core/StartGroupOrderModal.vue';
import { useUser } from '@/composables/modules/auth/user';
import { users_api } from '@/api_factory/modules/users';
import UiDateField from '@/components/ui/DateField.vue';
import UiDateTimeField from '@/components/ui/DateTimeField.vue';
import { useCart } from '@/composables/modules/cart';
import { useGroupOrder } from '@/composables/modules/group-order';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useVendors } from '@/composables/modules/vendors';
import { usePayments } from '@/composables/modules/payments';
import { useStudentOrders } from '@/composables/modules/orders';
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import { useRoute, useRouter } from '#app';
import { useWallet } from '@/composables/modules/wallets';
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config';
import { orders_api } from '@/api_factory/modules/orders';
import { settings_api } from '@/api_factory/modules/settings';
import { useChat } from '@/composables/modules/chat/useChat';
import { useDebounceFn } from '@vueuse/core';
import { getSelectedInstitutionId, useInstitution } from '@/composables/useInstitution';

definePageMeta({ layout: false });

const cartStore = useCart();
const route = useRoute();
const { institution: activeInstitution } = useInstitution();

/** Open the cart with ?cartdebug=1 to see exactly what the basket holds. */
const cartDebug = computed(() => {
  if (!route?.query?.cartdebug) return '';
  try {
    return JSON.stringify(cartStore.allItems.value, null, 1).slice(0, 1200);
  } catch {
    return 'unavailable';
  }
});
const { user, setUser } = useUser();
const { balance, fetchWallet } = useWallet();
const { initializePayment, verifyPayment, loading: loadingPayment, payWithWallet } = usePayments();

const paymentMethod = ref<'card' | 'wallet'>('card');
const { groupOrder, activeCode, fetchGroupOrder, joinGroupOrder, leaveGroupOrder, isHost, isSponsor, getMyStatus, initiateCheckout, checkout: submitGroupCheckout, syncWithCart } = useGroupOrder();
const showStartGroupModal = ref(false);
const showLeaveGroupModal = ref(false);
const leavingGroup = ref(false);
const inviteCopied = ref(false);
const requestLeaveGroup = () => {
  showLeaveGroupModal.value = true;
};
const confirmLeaveGroup = async () => {
  if (leavingGroup.value) return;
  leavingGroup.value = true;
  try {
    await leaveGroupOrder();
    showLeaveGroupModal.value = false;
    if (route.query.group) {
      await router.replace('/cart');
    }
    showToast({ title: 'Left Group Order', message: 'You have left the shared group pool.', toastType: 'info' });
  } catch (err: any) {
    showToast({ title: 'Error', message: err?.response?.data?.message || 'Could not leave group order.', toastType: 'error' });
  } finally {
    leavingGroup.value = false;
  }
};
const copyActiveGroupInvite = async () => {
  if (!groupOrder.value?.inviteCode || typeof window === 'undefined') return;
  try {
    await navigator.clipboard.writeText(`${window.location.origin}/cart?group=${groupOrder.value.inviteCode}`);
    inviteCopied.value = true;
    setTimeout(() => { inviteCopied.value = false; }, 2200);
    showToast({ title: 'Link Copied', message: 'Group invite link copied to clipboard.', toastType: 'success' });
  } catch {
    showToast({ title: 'Copy Failed', message: 'Please copy the link manually.', toastType: 'error' });
  }
};
const shareActiveGroupWhatsApp = () => {
  if (!groupOrder.value?.inviteCode || typeof window === 'undefined') return;
  const link = `${window.location.origin}/cart?group=${groupOrder.value.inviteCode}`;
  const text = `Join ${groupOrder.value.name || 'our group order'} on Erranders! Add your items here: ${link}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};
const { showToast } = useCustomToast();
const { popularVendors, vendorsMetadata, fetchPopularVendors, fetchBulkMetadata, loading: loadingVendors } = useVendors();

// Open stores earn the space; closed ones collapse to a chip so the page never shows dead photos.
const openVendors = computed(() => (popularVendors.value || []).filter((v: any) => v?.isOpen !== false));
const closedVendors = computed(() => (popularVendors.value || []).filter((v: any) => v?.isOpen === false));

const isVideo = (src?: string) => Boolean(src && String(src).match(/\.(mp4|webm|ogg|mov)$/i));

/** Whatever the API calls it, show a time the student can act on. */
const opensAt = (vendor: any) => {
  const raw =
    vendor?.openingTime ||
    vendor?.opensAt ||
    vendor?.businessHours?.open ||
    vendor?.openTime;
  if (!raw) return 'Opens later';
  return `Opens ${String(raw)}`;
};
const { createOrder } = useStudentOrders();
const { triggerOrderSuccessChat } = useChat();

watch(() => groupOrder.value?.status, (newStatus) => {
  if (newStatus === 'completed') {
    cartStore.allVendorIds.value.forEach(vId => cartStore.clearCart(vId));
    cartStore.clearCart();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('errandr_active_group_code');
      localStorage.removeItem('errandr_checkout_data');
      localStorage.removeItem('errandr_pending_order_ids');
    }
    groupOrder.value = null;
    activeCode.value = null;
    navigateTo('/orders');
  }
});
const router = useRouter();
const config = useRuntimeConfig();

const recipientName = ref('');
const recipientPhone = ref('');
const isWithinLuth = ref(true);

const proposedDeliveryFee = ref<number | null>(null);
const minOutsideCampusFee = ref(450);
const minCampusEnvironsFee = ref(350);
const outsideCampusLocation = ref('campus_environs');

const activeMinOutsideFee = computed(() => outsideCampusLocation.value === 'campus_environs' ? minCampusEnvironsFee.value : minOutsideCampusFee.value);
const specificAddress = ref('');
const deliveryCoordinates = ref<[number, number] | null>(null);

const handleAddressSelect = (data: { address: string, coordinates: [number, number] }) => {
  specificAddress.value = data.address;
  deliveryCoordinates.value = data.coordinates;
};

const guestEmail = ref('');
const guestName = ref('');

const handleGuestCheckout = (guestData: any) => {
  guestEmail.value = guestData.email;
  guestName.value = `${guestData.firstName} ${guestData.lastName}`.trim();
  if (!recipientName.value) recipientName.value = guestName.value;
  if (!recipientPhone.value) recipientPhone.value = guestData.phone;
  showAuthModal.value = false;
  startPayment();
};

const deliveryOption = ref('use_an_errander');
const openPack = ref('');

const currentPackLabel = (vendorId: string) => {
  const name = selectedPackName(vendorId);
  const pack = availablePacks(vendorId).find((p: any) => p.name === name);
  return `${name} · ₦${Number(pack?.price || 0).toLocaleString()}`;
};

const checkoutStep = ref<'cart' | 'checkout'>('cart');
const placing = ref(false);
const showAuthModal = ref(false);
const showOrderBreakdown = ref(false);
const showTopupModal = ref(false);
const topupAmount = ref<number>(0);

const formattedTopupAmount = computed({
  get: () => {
    if (!topupAmount.value) return '';
    return topupAmount.value.toLocaleString('en-US');
  },
  set: (val: string) => {
    const raw = val.replace(/[^0-9]/g, '');
    const num = Number(raw);
    topupAmount.value = isNaN(num) ? 0 : num;
  }
});
const paymentError = ref('');

const notifyPaymentHelp = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('errandr:payment-help'));
  }
};

const promoCodeInput = ref('');
const promoCodeObj = ref<any>(null);
const promoDiscount = ref(0);
const isValidatingPromo = ref(false);

const promoPreview = ref<any>(null);
const isPreviewingPromo = ref(false);
const debugPromoMsg = ref('');

// Generate a human-readable reason for why a promo code is not eligible
/**
 * Every reason the code cannot be used, not just the first one.
 *
 * The server sends plain sentences; those win. The flags below are the fallback for an older
 * API that does not, and they cover the two that were missing — a first-orders-only code and
 * one the customer has already used — which is why a returning customer used to be told only
 * that the code "cannot be applied", with no clue why.
 */
const promoPreviewReasons = computed<string[]>(() => {
  const preview: any = promoPreview.value;
  if (!preview) return [];
  if (Array.isArray(preview.reasons) && preview.reasons.length) return preview.reasons;

  const elig = preview.eligibility;
  if (!elig) return ['We could not check this code. Please try again.'];

  const out: string[] = [];
  if (!elig.isActive) out.push('This code has been switched off by Erranders.');
  if (elig.isExpired) out.push('This code has expired.');
  if (!elig.minAmountMet) {
    out.push(
      `This code needs a minimum order of ₦${(preview.promo?.minOrderAmount || 0).toLocaleString()}.`,
    );
  }
  if (elig.usageLimitReached) out.push('This code has been fully claimed.');
  if (!elig.userRedemptionsMet) out.push('You have already used this code.');
  if (!elig.vendorAllowed) out.push('This code only works at certain vendors.');
  if (!elig.userAllowed) out.push('This code is reserved for specific accounts.');
  if (!elig.newUsersOnlyMet) out.push('This code is for first orders only, and you have ordered before.');
  if (!elig.orderTypeAllowed) out.push('This code does not apply to this kind of order or delivery location.');

  return out.length ? out : ['This code cannot be used on this order.'];
});

const promoPreviewReason = computed(() => promoPreviewReasons.value[0] || '');
let previewTimeout: any = null;

const handlePromoInput = () => {
  const newVal = promoCodeInput.value;
  if (!newVal || !newVal.trim()) {
    promoPreview.value = null;
    debugPromoMsg.value = '';
    return;
  }
  
  if (previewTimeout) clearTimeout(previewTimeout);
  
  previewTimeout = setTimeout(async () => {
    isPreviewingPromo.value = true;
    debugPromoMsg.value = `Checking ${newVal}...`;
    try {
      const firstVendorId = cartStore.allVendorIds.value[0] || '';
      const isGroupOrderQuery = (groupOrder.value && !!groupId.value) ? 'true' : 'false';
      const locType = isWithinLuth.value ? 'inside_campus' : 'outside_campus';
      const isCustomErrandQuery = 'false';
      
      const res = await api.get(`/promo-codes/preview?code=${encodeURIComponent(newVal.trim())}&subtotal=${currentSubtotal.value}&vendorId=${firstVendorId}&isGroupOrder=${isGroupOrderQuery}&locationType=${locType}&isCustomErrand=${isCustomErrandQuery}`);
      
      const previewData = res?.data;
      if (previewData && previewData.found && previewData.promo) {
        promoPreview.value = previewData;
        debugPromoMsg.value = ''; // Clear debug if success
      } else {
        promoPreview.value = null;
        debugPromoMsg.value = 'Promo code not found.';
      }
    } catch (e: any) {
      promoPreview.value = null;
      debugPromoMsg.value = 'Promo code not found or invalid.';
    } finally {
      isPreviewingPromo.value = false;
    }
  }, 500);
};

watch(promoCodeInput, () => {
  handlePromoInput();
});

const splitGroupType = ref('');
const selectedPacks = ref<Record<string, any>>({});

// Packaging options offered by this vendor, shown as choices instead of a fixed label.
const availablePacks = (vendorId: string) => {
  const packs = (vendorsMetadata.value as any)?.[vendorId]?.packs || [];
  return packs.filter((p: any) => p && p.isActive !== false);
};

const selectedPackName = (vendorId: string) => {
  const chosen = selectedPacks.value[vendorId];
  if (chosen?.name) return chosen.name;
  const first = availablePacks(vendorId)[0];
  return first?.name || '';
};

const choosePackByName = (vendorId: string, name: string) => {
  const pack = availablePacks(vendorId).find((p: any) => p.name === name);
  if (pack) choosePack(vendorId, pack);
};

const choosePack = (vendorId: string, pack: any) => {
  selectedPacks.value[vendorId] = pack;
  // Keep the chosen packaging on the pack the order is built from, so the fee follows the choice.
  const stats: any = cartStore.getVendorStats(vendorId);
  for (const p of stats?.packs || []) p.packType = pack;
};
const isMysteryBox = ref(false);
const isDormDelivery = ref(false);
const scheduledDate = ref('');

// The host picks the delivery slot once. Everyone else in a locked group sees
// and uses that same schedule instead of choosing a conflicting date at payment.
watch(
  () => groupOrder.value,
  (order) => {
    if (order?.isPreOrder && order?.scheduledDate && !scheduledDate.value) {
      scheduledDate.value = order.scheduledDate;
    }
  },
  { immediate: true, deep: true },
);
const wantsNotification = ref(false);
const notifyEmail = ref('');

/**
 * The date input is a suggestion, not a guarantee. A closed store (or a store
 * with weekly hours) can still be picked on a day/time it is shut, so mirror the
 * server's validation before payment rather than letting the Paystack flow die.
 */
const scheduleErrorMessage = computed(() => {
  if (!scheduledDate.value) return '';
  const selected = new Date(scheduledDate.value);
  if (Number.isNaN(selected.getTime())) return 'Choose a valid delivery date and time.';
  const now = Date.now();
  if (selected.getTime() <= now) return 'Choose a delivery time in the future.';
  const leadMs = maxLeadTime.value * 3600000;
  if (leadMs > 0 && selected.getTime() < now + leadMs) {
    return `This order needs at least ${maxLeadTime.value} hour${maxLeadTime.value === 1 ? '' : 's'} of notice.`;
  }
  const dayName = selected.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const titleDay = (day: string) => day.charAt(0).toUpperCase() + day.slice(1);
  for (const vendorId of activeGroupVendorIds.value) {
    const meta: any = vendorsMetadata.value?.[vendorId];
    if (!meta) continue;
    const name = meta.storeName || 'This store';
    const preDays = Array.isArray(meta.preOrderDays)
      ? meta.preOrderDays.map((day: any) => String(day || '').trim().toLowerCase()).filter(Boolean)
      : [];
    if (preDays.length && !preDays.includes(dayName)) {
      return `${name} only accepts scheduled orders on ${preDays.map(titleDay).join(', ')}.`;
    }
    const hours = Array.isArray(meta.businessHours) ? meta.businessHours : [];
    if (hours.length && hours.every((entry: any) => entry?.isClosed)) {
      return `${name} is not accepting scheduled orders right now.`;
    }
    const dayConfig = hours.find((entry: any) => String(entry?.day || '').toLowerCase() === dayName);
    if (dayConfig?.isClosed) return `${name} is closed on ${titleDay(dayName)}. Choose another day.`;
    const open = dayConfig?.open || meta.openingTime || '08:00';
    const close = dayConfig?.close || meta.closingTime || '20:00';
    const minutes = selected.getHours() * 60 + selected.getMinutes();
    if (minutes < scheduleMinutes(open) || minutes > scheduleMinutes(close)) {
      return `${name} is open ${prettyScheduleTime(open)}–${prettyScheduleTime(close)} on ${titleDay(dayName)}. Choose a time inside that window.`;
    }
    for (const pause of (dayConfig?.breaks || [])) {
      if (minutes >= scheduleMinutes(pause?.start) && minutes <= scheduleMinutes(pause?.end)) {
        return `${name} is on a break at that time. Pick another time.`;
      }
    }
  }
  return '';
});
const useFreeDeliveryToken = ref(false);

const getGroupedCustomizations = (customizations: any[]) => {
  if (!customizations) return [];
  const grouped: Record<string, any> = {};
  customizations.forEach(c => {
    if (grouped[c.name]) {
      grouped[c.name].quantity += 1;
      grouped[c.name].price += c.price;
    } else {
      grouped[c.name] = { ...c, quantity: 1 };
    }
  });
  return Object.values(grouped);
};

/* ── Age gate ────────────────────────────────────────────────────────────────
   The backend refuses an age-gated medicine when the profile has no date of birth, or when the customer is too young. Asking
   here means the answer is available before payment, and stored on the profile so the pharmacist and the API agree.
   --------------------------------------------------------------------------- */
const ageGate = computed(() => {
  const ages = (cartStore.allItems.value || [])
    .map((item: any) => Number(item.minimumAge) || 0)
    .filter((n: number) => n > 0);
  return ages.length ? Math.max(...ages) : 0;
});

const ageGateProductName = computed(() => {
  const item = (cartStore.allItems.value || []).find((it: any) => Number(it.minimumAge) === ageGate.value);
  return item?.name || 'This medicine';
});

const dobValue = ref<string | null>(
  (user.value as any)?.dateOfBirth ? String((user.value as any).dateOfBirth).slice(0, 10) : null,
);
const dobSaving = ref(false);

watch(
  () => (user.value as any)?.dateOfBirth,
  (value) => {
    if (!dobValue.value && value) dobValue.value = String(value).slice(0, 10);
  },
);

const dobAge = computed(() => {
  if (!dobValue.value) return null;
  const born = new Date(dobValue.value);
  if (Number.isNaN(born.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - born.getFullYear();
  const monthDiff = now.getMonth() - born.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < born.getDate())) age -= 1;
  return age;
});

const dobError = computed(() => {
  if (!dobValue.value) return '';
  if (dobAge.value === null) return 'That date is not valid.';
  if (ageGate.value > 0 && (dobAge.value as number) < ageGate.value) {
    return `You must be ${ageGate.value} or over to buy this medicine.`;
  }
  return '';
});

/** Persist the date before the order is created: the backend reads it from the profile, not the request. */
const saveDateOfBirth = async () => {
  if (!dobValue.value || dobSaving.value) return;
  const stored = (user.value as any)?.dateOfBirth ? String((user.value as any).dateOfBirth).slice(0, 10) : null;
  if (stored === dobValue.value) return;
  dobSaving.value = true;
  try {
    const res = await users_api.updateProfile({ dateOfBirth: dobValue.value });
    const updated = res?.data || {};
    if (updated?._id) setUser({ ...(user.value as any), ...updated });
    else if (user.value) setUser({ ...(user.value as any), dateOfBirth: dobValue.value } as any);
  } catch (error: any) {
    console.warn('Could not save date of birth:', apiErrorMessage(error));
  } finally {
    dobSaving.value = false;
  }
};

const deliveryMode = ref('room_delivery');

/*
 * Discretion for a pharmacy basket. Sensitive medicines force it on the server regardless of this switch; this is for the customer who
 * wants privacy for an ordinary order — a shared phone, a hostel bunk, a rider who talks.
 */
const isDiscreetOrder = ref(true);
const platformProcessingFee = ref(0);
const platformServiceFeePercentage = ref(5);
const platformConvenienceFee = ref(100);
const platformBaseFee = ref(350);
const platformRoomDeliveryFee = ref(350);
const platformDropoffServiceFee = ref(300);
// Priced by how far the delivery is from the hostel, not by how it is handed over.
const platformHostelDeliveryFee = ref(300);
const platformWithinSchoolFee = ref(450);
const platformOutsideSchoolFee = ref(700);
const platformHostedStoreFeeType = ref<'flat' | 'percentage'>('flat');
const platformHostedStoreFeeValue = ref(300);
const platformHostedBaseErrandFee = ref(500);

/**
 * The three places a delivery can go, and what each costs.
 *
 * Price follows distance from the hostel, never the handover method — that was the hole:
 * someone outside the hostel picked 'room delivery' because it was cheaper, even though the
 * rider travelled further.
 */


/** Where the delivery is going. This is the only thing that decides the price. */
const deliveryZone = ref<'hostel' | 'within_school' | 'outside_school'>('hostel');

/*
 * Named campus delivery points (CMUL). When the campus has them, they replace the generic
 * three-zone picker: the price, the room requirement and the negotiated floor all come from
 * the admin configuration, not from this file.
 */
const deliveryLocations = ref<any[]>([]);
const locationPickerOpen = ref(false);
const locationPickerEl = ref<HTMLElement | null>(null);
const locationPanelEl = ref<HTMLElement | null>(null);
const locationQuery = ref('');
const locationPanelStyle = ref<Record<string, string>>({});

const stopPickerVendor = ref('');
const stopPickerQuery = ref('');
const stopPickerTriggerEl = ref<HTMLElement | null>(null);
const stopPickerPanelEl = ref<HTMLElement | null>(null);
const stopPickerStyle = ref<Record<string, string>>({});
const stopPickerLocations = computed(() => {
  const term = stopPickerQuery.value.trim().toLowerCase();
  if (!term) return campusPointOptions.value;
  return campusPointOptions.value.filter((location) =>
    `${location.label || ''} ${location.hint || ''} ${location.key || ''}`
      .toLowerCase()
      .includes(term),
  );
});

const campusLocations = computed(() =>
  deliveryLocations.value.filter((loc) => !loc.negotiated && loc.key !== 'other'),
);
const otherLocation = computed(
  () => deliveryLocations.value.find((loc) => loc.negotiated || loc.key === 'other') || null,
);
const filteredLocations = computed(() => {
  const term = locationQuery.value.trim().toLowerCase();
  if (!term) return campusLocations.value;
  return campusLocations.value.filter((loc) =>
    `${loc.label || ''} ${loc.hint || ''} ${loc.key || ''}`.toLowerCase().includes(term),
  );
});

/*
 * The menu is teleported to the body: the delivery card clips its children, so an absolutely
 * positioned list was cut off after two rows. On desktop it is anchored to the trigger; on a
 * phone it is a bottom sheet with the same search and list.
 */
const updateLocationPanelPosition = () => {
  if (!locationPickerOpen.value || typeof window === 'undefined') return;
  if (window.innerWidth < 640) {
    locationPanelStyle.value = {};
    return;
  }
  const rect = locationPickerEl.value?.getBoundingClientRect();
  if (!rect) return;
  const gap = 8;
  const spaceBelow = window.innerHeight - rect.bottom - gap - 12;
  const spaceAbove = rect.top - gap - 12;
  const openAbove = spaceBelow < 280 && spaceAbove > spaceBelow;
  const maxHeight = Math.min(380, Math.max(200, openAbove ? spaceAbove : spaceBelow));
  locationPanelStyle.value = openAbove
    ? {
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        bottom: `${window.innerHeight - rect.top + gap}px`,
        maxHeight: `${maxHeight}px`,
      }
    : {
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        top: `${rect.bottom + gap}px`,
        maxHeight: `${maxHeight}px`,
      };
};

const updateStopPickerPosition = () => {
  if (!stopPickerVendor.value || typeof window === 'undefined') return;
  if (window.innerWidth < 640) {
    stopPickerStyle.value = {};
    return;
  }
  const rect = stopPickerTriggerEl.value?.getBoundingClientRect();
  if (!rect) return;
  const gap = 8;
  const spaceBelow = window.innerHeight - rect.bottom - gap - 12;
  const spaceAbove = rect.top - gap - 12;
  const openAbove = spaceBelow < 280 && spaceAbove > spaceBelow;
  const maxHeight = Math.min(360, Math.max(200, openAbove ? spaceAbove : spaceBelow));
  stopPickerStyle.value = openAbove
    ? {
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        bottom: `${window.innerHeight - rect.top + gap}px`,
        maxHeight: `${maxHeight}px`,
      }
    : {
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        top: `${rect.bottom + gap}px`,
        maxHeight: `${maxHeight}px`,
      };
};

const closeStopPicker = () => {
  stopPickerVendor.value = '';
  stopPickerQuery.value = '';
};

const openStopPicker = (vendorId: string, event: MouseEvent) => {
  stopPickerVendor.value = vendorId;
  stopPickerQuery.value = '';
  stopPickerTriggerEl.value = event.currentTarget as HTMLElement;
  requestAnimationFrame(updateStopPickerPosition);
};

const chooseStopLocation = (location: any) => {
  const vendorId = stopPickerVendor.value;
  if (!vendorId) return;
  const current = stopAssignments.value[vendorId];
  stopAssignments.value = {
    ...stopAssignments.value,
    [vendorId]: { locationKey: location.key, room: current?.room || '', address: '' },
  };
  closeStopPicker();
};

const chooseStopOther = () => {
  const vendorId = stopPickerVendor.value;
  if (!vendorId) return;
  const typed = stopPickerQuery.value.trim();
  stopAssignments.value = {
    ...stopAssignments.value,
    [vendorId]: { locationKey: 'other', room: '', address: typed },
  };
  closeStopPicker();
};

const closeLocationPickerOnOutsideClick = (event: MouseEvent) => {
  const target = event.target as Node;

  if (stopPickerVendor.value) {
    if (!stopPickerTriggerEl.value?.contains(target) && !stopPickerPanelEl.value?.contains(target)) {
      closeStopPicker();
    }
  }

  if (!locationPickerOpen.value) return;
  if (locationPickerEl.value?.contains(target)) return;
  if (locationPanelEl.value?.contains(target)) return;
  locationPickerOpen.value = false;
};

onMounted(() => {
  document.addEventListener('click', closeLocationPickerOnOutsideClick);
  window.addEventListener('scroll', updateLocationPanelPosition, true);
  window.addEventListener('resize', updateLocationPanelPosition);
  window.addEventListener('scroll', updateStopPickerPosition, true);
  window.addEventListener('resize', updateStopPickerPosition);
});
onBeforeUnmount(() => {
  document.removeEventListener('click', closeLocationPickerOnOutsideClick);
  window.removeEventListener('scroll', updateLocationPanelPosition, true);
  window.removeEventListener('resize', updateLocationPanelPosition);
  window.removeEventListener('scroll', updateStopPickerPosition, true);
  window.removeEventListener('resize', updateStopPickerPosition);
});
const deliveryLocationKey = ref('');
const deliveryRoom = ref('');
const deliverySettings = ref<any>(null);
const rainNow = ref(false);

/*
 * Multi-store, multi-drop-off. Each store is assigned a named campus point; the backend prices
 * the trip as the highest point fee + extra-store + extra-stop, so the preview here mirrors it.
 */
const multiStopEnabled = ref(false);
const stopAssignments = ref<Record<string, { locationKey: string; room: string; address?: string }>>({});

const stopVendorIds = computed(() =>
  groupOrder.value ? [] : (cartStore.allVendorIds.value || []),
);
const multiStopAvailable = computed(
  () => stopVendorIds.value.length > 1 && deliveryLocations.value.length > 0,
);
const campusPointOptions = computed(() =>
  deliveryLocations.value.filter((loc) => !loc.negotiated && loc.key !== 'other'),
);
const stopLocations = computed(() =>
  stopVendorIds.value.map((vendorId) => {
    const assignment = stopAssignments.value[vendorId] || null;
    const location = assignment
      ? campusPointOptions.value.find((loc) => loc.key === assignment.locationKey) || null
      : null;
    return { vendorId, assignment, location };
  }),
);
const primaryStopAssignment = computed(
  () => stopAssignments.value[stopVendorIds.value[0]] || null,
);
const multiStopHasOther = computed(() =>
  stopLocations.value.some((stop) => stop.assignment?.locationKey === 'other'),
);
const multiStopReady = computed(
  () =>
    multiStopEnabled.value &&
    stopLocations.value.length > 0 &&
    stopLocations.value.every((stop) => {
      if (stop.assignment?.locationKey === 'other') {
        return Boolean(stop.assignment?.address?.trim());
      }
      return (
        stop.location &&
        (!stop.location.requiresRoom ||
          stop.location.roomRequired === false ||
          Boolean(stop.assignment?.room?.trim()))
      );
    }),
);
const multiStopExtraStopCount = computed(() => {
  if (!multiStopEnabled.value) return 0;
  const destinations = new Set(
    stopLocations.value
      .filter((stop) => stop.assignment?.locationKey)
      .map((stop) => {
        if (stop.assignment?.locationKey === 'other') {
          return `other|${(stop.assignment?.address || '').trim().toLowerCase()}`;
        }
        return `${stop.assignment?.locationKey}|${(stop.assignment?.room || '').trim().toLowerCase()}`;
      }),
  );
  return Math.max(0, destinations.size - 1);
});
const multiStopExtraStopFee = computed(
  () => multiStopExtraStopCount.value * Number(deliverySettings.value?.extraStopFee ?? 200),
);
const multiStopBaseFee = computed(() => {
  const pointFees = stopLocations.value.map((stop) =>
    stop.location ? Number(stop.location.fee) || 0 : 0,
  );
  const rain = rainNow.value ? Number(deliverySettings.value?.rainDeliverySurcharge || 0) : 0;
  return Math.max(0, ...pointFees) + rain;
});

/** When any store is off-campus, the whole trip is quoted. This is its floor. */
const multiStopFloor = computed(() => {
  const base = Math.max(
    Number(deliverySettings.value?.minimumNegotiatedFee ?? 400),
    Math.max(0, ...stopLocations.value.map((stop) => Number(stop.location?.fee) || 0)),
  );
  const extraStores =
    Math.max(0, stopVendorIds.value.length - 1) *
    Number(deliverySettings.value?.extraStoreFee ?? 150);
  const rain = rainNow.value ? Number(deliverySettings.value?.rainDeliverySurcharge || 0) : 0;
  return base + extraStores + multiStopExtraStopFee.value + rain;
});
const multiStopProposedFee = ref<number | ''>('');

watch(
  [multiStopHasOther, multiStopFloor],
  () => {
    if (!multiStopHasOther.value) {
      multiStopProposedFee.value = '';
      return;
    }
    const current = Number(multiStopProposedFee.value) || 0;
    if (!current || current < multiStopFloor.value) {
      multiStopProposedFee.value = multiStopFloor.value;
    }
  },
  { immediate: true },
);

const vendorStoreName = (vendorId: string) =>
  vendorsMetadata.value?.[vendorId]?.storeName || 'Store';

const stopLocationFor = (vendorId: string) =>
  stopLocations.value.find((stop) => stop.vendorId === vendorId)?.location || null;

const stopFee = (vendorId: string) => {
  const location = stopLocationFor(vendorId);
  if (!location) return null;
  const rain = rainNow.value ? Number(deliverySettings.value?.rainDeliverySurcharge || 0) : 0;
  return Number(location.fee) + rain;
};

const onStopLocationChange = (vendorId: string) => {
  const location = stopLocationFor(vendorId);
  const assignment = stopAssignments.value[vendorId];
  if (!assignment) return;
  if (assignment.locationKey === 'other') {
    assignment.room = '';
    return;
  }
  if (!location?.requiresRoom) assignment.room = '';
};

const toggleMultiStop = () => {
  if (multiStopEnabled.value) {
    multiStopEnabled.value = false;
    return;
  }
  if (!selectedLocation.value) {
    showToast({
      title: 'Choose a delivery point',
      message: 'Pick the main point first, then split the stores.',
      toastType: 'error',
    });
    return;
  }
  if (isNegotiatedLocation.value) {
    showToast({
      title: 'Campus points only',
      message: 'Multi-store delivery needs a named point for every store.',
      toastType: 'error',
    });
    return;
  }
  const next: Record<string, { locationKey: string; room: string; address?: string }> = {};
  for (const vendorId of stopVendorIds.value) {
    next[vendorId] = {
      locationKey: deliveryLocationKey.value,
      room: deliveryRoom.value,
      address: '',
    };
  }
  stopAssignments.value = next;
  multiStopEnabled.value = true;
  locationPickerOpen.value = false;
};

watch(
  stopVendorIds,
  (vendorIds) => {
    if (!multiStopEnabled.value) return;
    const next = { ...stopAssignments.value };
    for (const vendorId of vendorIds) {
      if (!next[vendorId]) {
        next[vendorId] = {
          locationKey: deliveryLocationKey.value || campusPointOptions.value[0]?.key || '',
          room: '',
          address: '',
        };
      }
    }
    stopAssignments.value = next;
  },
  { deep: true },
);

const selectedLocation = computed(() =>
  deliveryLocations.value.find((loc) => loc.key === deliveryLocationKey.value) || null,
);
const isNegotiatedLocation = computed(() => selectedLocation.value?.negotiated === true);

/** Floor for "Other": minimum + extra stores + rain, exactly as the server will enforce it. */
const locationFloor = computed(() => {
  const settings = deliverySettings.value;
  const stores = Math.max(1, cartStore.allVendorIds.value.length);
  const base = Number(settings?.minimumNegotiatedFee ?? 400);
  const extra = Math.max(0, stores - 1) * Number(settings?.extraStoreFee ?? 150);
  const rain = rainNow.value ? Number(settings?.rainDeliverySurcharge ?? 50) : 0;
  return base + extra + rain;
});

/*
 * Where the browser says the customer is. This is a deterrent, not proof: it warns a customer
 * who is far from campus, and the rider checks the door. The decision is recorded on the order.
 */
const customerLocation = ref<{ latitude: number; longitude: number } | null>(null);
const customerDistanceMeters = ref<number | null>(null);
const locationConsent = ref(false);

const haversineMeters = (a: number[], b: number[]) => {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
};

const outsideCampus = computed(() => {
  if (customerDistanceMeters.value == null) return false;
  return customerDistanceMeters.value > Number(deliverySettings.value?.campusRadiusMeters ?? 1500);
});

const captureCustomerLocation = () => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      customerLocation.value = point;
      const center = deliverySettings.value?.coordinates;
      if (Array.isArray(center) && center.length === 2) {
        customerDistanceMeters.value = haversineMeters(
          [Number(center[0]), Number(center[1])],
          [point.longitude, point.latitude],
        );
      }
    },
    () => {
      /* Denied or unavailable: no warning, no false accusation. */
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
  );
};

const chooseLocation = (location: any) => {
  locationConsent.value = false;
  deliveryLocationKey.value = location.key;
  deliveryZone.value = location.negotiated ? 'outside_school' : 'hostel';
  deliveryMode.value = 'room_delivery';

  if (location.negotiated) {
    proposedDeliveryFee.value = Math.max(Number(proposedDeliveryFee.value) || 0, locationFloor.value);
  } else {
    syncLocationAddress();
  }
};

const toggleLocationPicker = () => {
  if (locationPickerOpen.value) {
    locationPickerOpen.value = false;
    return;
  }
  locationQuery.value = '';
  locationPickerOpen.value = true;
  requestAnimationFrame(updateLocationPanelPosition);
};

const selectLocation = (location: any) => {
  chooseLocation(location);
  locationPickerOpen.value = false;
  locationQuery.value = '';
};

const chooseOtherLocation = () => {
  const other = otherLocation.value;
  if (!other) return;
  const typed = locationQuery.value.trim();
  chooseLocation(other);
  if (typed) specificAddress.value = typed;
  locationPickerOpen.value = false;
  locationQuery.value = '';
};

const syncLocationAddress = () => {
  const location = selectedLocation.value;
  if (!location || location.negotiated) return;
  const room = String(deliveryRoom.value || '').trim();
  specificAddress.value = `${location.label}${room ? ` · ${room}` : ''}`;
};

watch([deliveryLocationKey, deliveryRoom], () => syncLocationAddress());

// The zone is the single source of truth. Anything still asking "within the school?" is
// derived from it rather than from a separate toggle that could disagree. Declared here,
// after both refs, because reading deliveryZone earlier throws at render time.
watch(deliveryZone, (zone) => {
  isWithinLuth.value = zone !== 'outside_school';
}, { immediate: true });

/**
 * What a drop-off saves, taken from the two delivery fees the admin already sets.
 *
 * The settings screen prices a room delivery and a drop-off separately (roomDeliveryFee, dropoffServiceFee); the gap between
 * them is the incentive. Nothing is hardcoded here, so changing either number in the admin console moves the price immediately.
 */
/**
 * A drop-off means different things depending on where the order is going: the porter's desk of your own hostel, the school
 * gate, or the reception of an address outside campus. Calling all three "drop-off point" is what made an inside-hostel
 * delivery look like it was still going to your room.
 */
const handoverRoomLabel = computed(() =>
  deliveryZone.value === 'hostel' ? 'To your room' : deliveryZone.value === 'within_school' ? 'To your block' : 'To your address',
);

const handoverDropLabel = computed(() =>
  deliveryZone.value === 'hostel' ? 'Hostel reception' : deliveryZone.value === 'within_school' ? 'School gate' : 'Reception',
);

/** The zone's price for the handover currently selected. */
const effectiveZoneFee = (zone: any) => {
  const discount = deliveryMode.value === 'dropoff_service' ? handoverSavingPerStore.value : 0;
  return Math.max(0, Number(zone.fee || 0) - discount);
};

const handoverSavingPerStore = computed(() =>
  Math.max(0, Number(platformRoomDeliveryFee.value || 0) - Number(platformDropoffServiceFee.value || 0)),
);

const dropoffSaving = computed(() => handoverSavingPerStore.value);

const zoneFee = computed(() => {
  const location = selectedLocation.value;
  if (location) {
    if (location.negotiated) {
      return Math.max(locationFloor.value, Number(proposedDeliveryFee.value) || 0);
    }
    const rain = rainNow.value ? Number(deliverySettings.value?.rainDeliverySurcharge ?? 0) : 0;
    return Number(location.fee) + rain;
  }
  if (deliveryZone.value === 'within_school') return platformWithinSchoolFee.value;
  if (deliveryZone.value === 'outside_school') return platformOutsideSchoolFee.value;
  return platformHostelDeliveryFee.value;
});

const deliveryZones = computed(() => [
  {
    id: 'hostel' as const,
    title: 'Inside the hostel',
    hint: 'Within school, delivered inside your hostel building.',
    fee: platformHostelDeliveryFee.value,
  },
  {
    id: 'within_school' as const,
    title: 'Within school, away from the hostel',
    hint: 'Within school but far from the hostel — faculty, another hall, the gate area.',
    fee: platformWithinSchoolFee.value,
  },
  {
    id: 'outside_school' as const,
    title: 'Entirely outside the school environment',
    hint: 'Anywhere beyond the school gates.',
    fee: platformOutsideSchoolFee.value,
  },
]);

const fetchPlatformSettings = async () => {
  try {
    const res = await orders_api.getCustomErrandSettings();
    if (res?.data) {
      platformProcessingFee.value = res.data.platformProcessingFee ?? 0;
      platformServiceFeePercentage.value = res.data.platformServiceFeePercentage ?? 5;
      platformConvenienceFee.value = res.data.convenienceFee || res.data.platformFee || 100;
      platformBaseFee.value = res.data.baseFee ?? 350;
      platformRoomDeliveryFee.value = res.data.roomDeliveryFee ?? 350;
      platformDropoffServiceFee.value = res.data.dropoffServiceFee ?? 300;
      platformHostelDeliveryFee.value = res.data.hostelDeliveryFee ?? platformRoomDeliveryFee.value;
      platformWithinSchoolFee.value = res.data.withinSchoolFee ?? 450;
      platformOutsideSchoolFee.value = res.data.outsideSchoolFee ?? 700;
      platformHostedStoreFeeType.value = res.data.hostedStoreFeeType === 'percentage' ? 'percentage' : 'flat';
      platformHostedStoreFeeValue.value = Number(res.data.hostedStoreFeeValue ?? 300) || 0;
      platformHostedBaseErrandFee.value = Number(res.data.hostedBaseErrandFee ?? 500) || 0;
    }

    /*
     * Campus delivery points. CMUL prices a delivery by the actual point (Block, OPH, …) and
     * adds a rain surcharge to both the delivery and the service charge, so the generic zone
     * fees above are replaced when the campus has configured points.
     */
    try {
      // The selected campus is the source of truth for checkout. The account's
      // profile campus can be stale or different after switching campuses, and
      // passing that wrong id made the API return an empty point list — which is
      // why the checkout fell back to the legacy three-zone picker.
      const storedCampus = (() => {
        if (typeof window === 'undefined') return '';
        try {
          return JSON.parse(localStorage.getItem('errandr_institution') || 'null')?.institution?._id || '';
        } catch {
          return '';
        }
      })();
      const profileInstitution =
        (user.value as any)?.institution?._id || (user.value as any)?.institution || '';
      const institutionId =
        activeInstitution.value?._id ||
        storedCampus ||
        getSelectedInstitutionId() ||
        (typeof profileInstitution === 'string' ? profileInstitution : '') ||
        undefined;
      const deliveryRes = await orders_api.getDeliveryConfig(institutionId || undefined);
      const config = deliveryRes?.data;
      if (config?.locations?.length) {
        deliveryLocations.value = config.locations;
        deliverySettings.value = config.settings;
        rainNow.value = config.rain?.rain === true;
        platformConvenienceFee.value =
          Number(config.settings.serviceCharge) + (rainNow.value ? Number(config.settings.rainServiceSurcharge) : 0);
        // Rain is already covered by the rain delivery and rain service surcharges.
        platformProcessingFee.value = 0;
        captureCustomerLocation();
      }
    } catch (e) {
      console.warn('Delivery points are unavailable; keeping the generic zones.', e);
    }
    
    try {
      const brethrenRes = await settings_api.getExamBrethrenSettings();
      if (brethrenRes?.data) {
        examBrethrenActive.value = brethrenRes.data.isActive ?? false;
      }
    } catch (e) {
      console.warn('Failed to fetch exam brethren settings (might not be deployed yet)', e);
      examBrethrenActive.value = false;
    }
  } catch (error) {
    console.error('Failed to fetch platform settings:', error);
  }
};

// A pharmacy cart is a different purchase from a meal. The checkout should not ask a patient to
// schedule a breakfast slot or choose a meal pack.
const isPharmacyCart = computed(() =>
  cartStore.allVendorIds.value.some((id: string) => {
    const meta: any = vendorsMetadata.value[id];
    return String(meta?.vendorType || '').toLowerCase() === 'pharmacy' ||
      String(meta?.category || '').toLowerCase() === 'pharmacy';
  }),
);

const activeGroupVendorIds = computed(() => {
  if (!groupOrder.value) return cartStore.allVendorIds.value;
  const vSet = new Set<string>();
  if (groupOrder.value.vendor?._id) vSet.add(groupOrder.value.vendor._id.toString());
  else if (groupOrder.value.vendor) vSet.add(groupOrder.value.vendor.toString());

  if (Array.isArray(groupOrder.value.vendors)) {
    groupOrder.value.vendors.forEach((v: any) => {
      const id = v?._id || v;
      if (id) vSet.add(id.toString());
    });
  }
  if (Array.isArray(groupOrder.value.participants)) {
    groupOrder.value.participants.forEach((p: any) => {
      (p.items || []).forEach((item: any) => {
        const id = item.vendorId?._id || item.vendorId;
        if (id) vSet.add(id.toString());
      });
    });
  }
  cartStore.allVendorIds.value.forEach(id => vSet.add(id));
  return Array.from(vSet);
});

/** Preview a host's own share as soon as they pick Split the Bill in checkout. */
const groupSplitPreview = computed(() => {
  const group = groupOrder.value;
  if (!group) return false;
  if (group.status === 'locked' && group.splitType === 'split_bill') return true;
  return group.status === 'open' && isHost.value && splitGroupType.value === 'split_bill';
});

const isPreOrderCart = computed(() => {
  return activeGroupVendorIds.value.some(id => {
    const meta = vendorsMetadata.value[id];
    return meta?.preOrderOnly || (meta && meta.isOpen === false);
  });
});

const hasFoodVendor = computed(() => {
  return cartStore.allVendorIds.value.some(id => {
    const cat = vendorsMetadata.value[id]?.category?.toLowerCase() || '';
    const foodCats = ['restaurant', 'eatery', 'snacks', 'drinks', 'bakery', 'chinese', 'indian', 'pizza', 'sushi', 'food'];
    return foodCats.includes(cat);
  });
});

const maxLeadTime = computed(() => {
  let max = 0;
  activeGroupVendorIds.value.forEach(id => {
    const time = vendorsMetadata.value[id]?.preOrderLeadTime || 0;
    if (time > max) max = time;
  });
  return max;
});

const padScheduleNumber = (value: number) => String(value).padStart(2, '0');
const toLocalDateTimeValue = (date: Date) =>
  `${date.getFullYear()}-${padScheduleNumber(date.getMonth() + 1)}-${padScheduleNumber(date.getDate())}T${padScheduleNumber(date.getHours())}:${padScheduleNumber(date.getMinutes())}`;
const scheduleMinutes = (value: string) => {
  const match = String(value || '').match(/^(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
};
const prettyScheduleTime = (value: string) => {
  const match = String(value || '').match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;
  const hour24 = Number(match[1]);
  return `${hour24 % 12 || 12}:${match[2]} ${hour24 >= 12 ? 'PM' : 'AM'}`;
};

const minPreOrderDate = computed(() => {
  const date = new Date(Date.now() + maxLeadTime.value * 3600000);
  return toLocalDateTimeValue(date);
});

const allowedDays = computed(() => {
  let days: string[] | null = null;
  activeGroupVendorIds.value.forEach(id => {
    const vDays = vendorsMetadata.value[id]?.preOrderDays || [];
    if (vDays.length > 0) {
      if (days === null) days = [...vDays];
      else days = days.filter(d => vDays.includes(d));
    }
  });
  return days;
});

const toTitleCase = (str: string) => {
  if (!str) return '';
  return str.split(' ').map(w => w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : '').join(' ');
};

/**
 * The basket's item total, computed from the items themselves.
 *
 * Reading a stored sum made the screen show ₦0 for a ₦2,500 medicine while the line below it showed the price. This walks the
 * cart and multiplies price by quantity, so the summary cannot disagree with what is on screen.
 */
const cartSubtotalSafe = computed(() => {
  /*
   * Same expression the item rows use: stored subtotal when it is meaningful, otherwise price × quantity. Reading the cart's
   * own aggregates produced ₦0 beside a ₦2,500 line, so the summary and the lines now derive from one source.
   */
  const lineTotal = (item: any) => {
    const stored = Number(item?.subtotal);
    if (Number.isFinite(stored) && stored > 0) return stored;
    return (Number(item?.price) || 0) * (Number(item?.quantity) || 1);
  };
  return (cartStore.allItems?.value || []).reduce((sum: number, item: any) => sum + lineTotal(item), 0);
});

const currentSubtotal = computed(() => {
  if (groupOrder.value && groupSplitPreview.value) {
    const base = (getMyStatus.value?.items || []).reduce((s: number, i: any) => s + groupItemLineTotal(i), 0);
    return isMysteryBox.value ? base + 800 : base;
  }
  const base = groupOrder.value ? groupSubtotal.value : cartSubtotalSafe.value;
  return isMysteryBox.value ? base + 800 : base;
});

const isBirthday = computed(() => {
  if (!user.value || !user.value.dateOfBirth) return false;
  const today = new Date();
  const dob = new Date(user.value.dateOfBirth);
  return today.getMonth() === dob.getMonth() && today.getDate() === dob.getDate();
});

const canCheckout = computed(() => {
  if (!groupOrder.value) return true;
  if (groupOrder.value.status === 'open') return isHost.value;
  if (groupOrder.value.status === 'locked') {
    if (groupOrder.value.splitType === 'sponsor') return isSponsor.value;
    if (groupOrder.value.splitType === 'split_bill') {
      const myStatus = getMyStatus.value;
      if (!myStatus) return false;
      return !myStatus.hasPaid;
    }
  }
  return false;
});

const dynamicDeliveryFees = ref<Record<string, number>>({});
const isFetchingFees = ref(false);

const fetchDeliveryFees = useDebounceFn(async () => {
  // (legacy pickup check removed)
  const address = isDormDelivery.value ? (specificAddress.value || user.value?.deliveryAddress) : user.value?.deliveryAddress;
  
  if (!address) return; // Wait until address is known

  isFetchingFees.value = true;
  try {
    for (const vId of cartStore.allVendorIds.value) {
      const { data } = await api.get('/orders/calculate-fee', {
        params: {
          vendorId: vId,
          deliveryAddress: address,
          deliveryLocation: deliveryCoordinates.value ? JSON.stringify({ type: 'Point', coordinates: deliveryCoordinates.value }) : undefined,
          customerId: user.value?._id
        }
      });
      if (data && data.success) {
        dynamicDeliveryFees.value[vId] = data.deliveryFee;
      }
    }
  } catch(e) {
    console.error('Failed to calculate dynamic delivery fee', e);
  } finally {
    isFetchingFees.value = false;
  }
}, 800);

watch(
  [() => cartStore.allVendorIds.value, specificAddress, isDormDelivery, deliveryOption], 
  () => { fetchDeliveryFees(); }, 
  { deep: true }
);

onMounted(() => {
  fetchDeliveryFees();
  fetchPlatformSettings();
});

const validatePromo = async () => {
  if (!promoCodeInput.value.trim()) {
    showToast({ title: 'Enter a promo code', message: 'Type the code before applying.', toastType: 'error' });
    return;
  }
  isValidatingPromo.value = true;
  promoPreview.value = null;
  promoCodeObj.value = null;
  try {
    const firstVendorId = cartStore.allVendorIds.value[0] || '';
    const isGroupOrderQuery = (groupOrder.value && !!groupId.value) ? 'true' : 'false';
    const locType = isWithinLuth.value ? 'inside_campus' : 'outside_campus';
    const isCustomErrandQuery = 'false';
    const isPreOrderQuery = isPreOrderCart.value ? 'true' : 'false';
    const orderTypeQuery = 'marketplace';

    const promoQuery = `code=${encodeURIComponent(promoCodeInput.value.trim())}&subtotal=${currentSubtotal.value}&vendorId=${firstVendorId}&isGroupOrder=${isGroupOrderQuery}&locationType=${locType}&isCustomErrand=${isCustomErrandQuery}&isScheduled=${isPreOrderQuery}&isPreOrder=${isPreOrderQuery}&orderType=${orderTypeQuery}`;

    // Step 1: Call preview endpoint first to get eligibility details
    isPreviewingPromo.value = true;
    const previewRes = await api.get(`/promo-codes/preview?${promoQuery}`) as any;
    isPreviewingPromo.value = false;

    if (previewRes?.data) {
      promoPreview.value = previewRes.data;

      // Step 2: If eligible, auto-apply via validate endpoint
      if (previewRes.data.eligibility?.isEligible) {
        const res = await api.get(`/promo-codes/validate?${promoQuery}`) as any;
        
        if (res?.data && !res?.data?.error) {
          promoCodeObj.value = res.data;
          showToast({ title: 'Promo Applied!', message: `${res.data.code} applied successfully.`, toastType: 'success' });
        }
      } else {
        // Show why it's not eligible
        const reasons: string[] = [];
        const elig = previewRes.data.eligibility;
        if (!elig.isActive) reasons.push('This promo code is currently disabled or inactive');
        if (elig.isExpired) reasons.push('This promo code has expired');
        if (!elig.minAmountMet) reasons.push(`Minimum order amount of ₦${(previewRes.data.promo?.minOrderAmount || 0).toLocaleString()} not met`);
        if (elig.usageLimitReached) reasons.push('Global redemption limit for this promo code has been reached');
        if (elig.userRedemptionsMet === false) reasons.push('You have already used this promo code the maximum allowed number of times');
        if (elig.newUsersOnlyMet === false) reasons.push('This promo code is only valid for new customers on their first order');
        if (!elig.vendorAllowed) reasons.push('This promo code is not valid for this vendor store');
        if (!elig.userAllowed) reasons.push('This promo code is exclusive and not applicable to your account');
        if (!elig.orderTypeAllowed) reasons.push('This promo code is not applicable for this fulfillment or order type');
        // Prefer the server's own wording — it knows about windows (e.g. "unlocks on 11 Dec")
        // that this local list does not.
        showToast({ title: 'Code Not Eligible', message: previewRes.data.reasons?.[0] || reasons[0] || 'This promo code cannot be applied.', toastType: 'error' });
      }
    }
  } catch (e: any) {
    isPreviewingPromo.value = false; console.log("PROMO DEBUG FINISHED", promoPreview.value);
    showToast({ title: 'Invalid Code', message: e.response?.data?.message || 'Code is invalid or expired', toastType: 'error' });
    promoCodeObj.value = null;
    promoPreview.value = null;
  } finally {
    isValidatingPromo.value = false;
  }
};

const examBrethrenActive = ref(false);

const isNightOwl = computed(() => false);

const computedBaseDeliveryFee = computed(() => {
  if (isNightOwl.value) return 0;
  const currentUser = user.value as any;
  if (currentUser?.campusPrimeActive && currentUser?.campusPrimeExpiry && new Date(currentUser.campusPrimeExpiry) > new Date()) return 0;
  if (deliveryOption.value === 'batch_run') return 150;

  // Multi-drop: a mixed trip is quoted as a whole; all-named trips use the point formula.
  if (multiStopEnabled.value && multiStopReady.value) {
    if (multiStopHasOther.value) {
      const proposed = Math.max(
        Number(multiStopProposedFee.value) || 0,
        multiStopFloor.value,
      );
      return isDormDelivery.value ? Math.round(proposed * 0.5) : Math.round(proposed);
    }
    const stores = Math.max(1, stopVendorIds.value.length);
    const extraStores =
      Math.max(0, stores - 1) * Number(deliverySettings.value?.extraStoreFee ?? 150);
    const total = multiStopBaseFee.value + extraStores + multiStopExtraStopFee.value;
    return isDormDelivery.value ? Math.round(total * 0.5) : Math.round(total);
  }

  /*
   * One trip, not one delivery per store.
   *
   * The first store pays the zone's base fee and every additional store on the same trip adds
   * ₦150 — the runner is already going that way. Charging a full zone fee per store made a
   * two-store basket cost two deliveries for one journey.
   */
  const handoverDiscount = !deliveryLocations.value.length && deliveryMode.value === 'dropoff_service'
    ? handoverSavingPerStore.value
    : 0;
  const baseFee = Math.max(0, zoneFee.value - handoverDiscount);

  const storeCount = groupOrder.value
    ? Math.max(1, activeGroupVendorIds.value.length)
    : Math.max(1, cartStore.allVendorIds.value.length);
  /*
   * A negotiated offer is the whole trip: the floor already includes the extra-store fee, so it
   * must not be added twice. A named point is a base fee, and each extra store adds its share.
   */
  const extraStores = isNegotiatedLocation.value ? 0 : Math.max(0, storeCount - 1) * 150;
  let total = baseFee + extraStores;

  if (groupSplitPreview.value) {
    const activeParticipants = groupOrder.value!.participants.filter((p: any) => p.items.length > 0).length || 1;
    total = total / activeParticipants;
  }

  return isDormDelivery.value ? Math.round(total * 0.5) : Math.round(total);
});

const hasHostedStoreInCart = computed(() => {
  const ids = groupOrder.value ? activeGroupVendorIds.value : cartStore.allVendorIds.value;
  return (ids || []).some((id) => String(vendorsMetadata.value?.[id]?.fulfillmentMode || '') === 'platform_buys');
});

const computedHostedStoreFee = computed(() => {
  let fee = 0;
  const ids = groupOrder.value ? activeGroupVendorIds.value : cartStore.allVendorIds.value;
  for (const id of (ids || [])) {
    const meta = vendorsMetadata.value?.[id];
    if (String(meta?.fulfillmentMode || '') !== 'platform_buys') continue;
    const stats: any = cartStore.getVendorStats(id);
    const subtotal = Number(stats?.subtotal) || 0;
    fee += platformHostedStoreFeeType.value === 'percentage'
      ? Math.round((subtotal * Math.min(100, Number(platformHostedStoreFeeValue.value) || 0)) / 100)
      : Number(platformHostedStoreFeeValue.value) || 0;
  }
  return Math.round(fee);
});

/** A hosted trip must clear the minimum errand fee the backend applies before it is sent to riders. */
const computedTotalDeliveryFee = computed(() => {
  const base = computedBaseDeliveryFee.value;
  return hasHostedStoreInCart.value
    ? Math.max(base, Number(platformHostedBaseErrandFee.value) || 0)
    : base;
});

const resolveVendorPackPrice = (vId: string, vendorMeta: any, pack?: any) => {
  const activePacks = (vendorMeta?.packs || []).filter((p: any) => p && p.isActive !== false);
  const chosen = selectedPacks.value[vId];
  const findByName = (name?: string) => {
    if (!name) return null;
    const needle = String(name).trim().toLowerCase();
    return activePacks.find((p: any) => String(p?.name || '').trim().toLowerCase() === needle) || null;
  };
  const matched = findByName(pack?.packType?.name) || findByName(pack?.name) || findByName(chosen?.name);
  const price = Number(
    matched?.price ??
    pack?.packType?.price ??
    chosen?.price ??
    activePacks[0]?.price ??
    vendorMeta?.packagingFee ??
    0,
  );
  return Math.max(0, Math.round(price));
};

const getPackContainerFee = (vId: string, vendorMeta: any, items: any[], pack?: any) => {
  if (!Array.isArray(items) || items.length === 0) return 0;
  if (items.every((i: any) => String(i.name || '').toLowerCase().includes('motee chip'))) return 0;
  if (items.some((i: any) => i.isPackagingFeeIncluded === true)) return 0;
  return resolveVendorPackPrice(vId, vendorMeta, pack);
};

const getVendorPackagingFee = (vId: string, stats: any, vendorMeta: any) => {
  /*
   * A pharmacy does not sell packaging — its medicines come in the manufacturer's box.
   */
  const kind = String(vendorMeta?.vendorType || vendorMeta?.category || '').toLowerCase();
  if (kind === 'pharmacy') return 0;

  if (groupOrder.value) {
    const participantPacks = (groupOrder.value.participants || [])
      .map((p: any) => (p.items || []).filter((i: any) => String(i?.vendorId?._id || i?.vendorId || '') === String(vId)))
      .filter((items: any[]) => items.length > 0);
    if (participantPacks.length > 0) {
      return participantPacks.reduce((sum: number, items: any[]) => sum + getPackContainerFee(vId, vendorMeta, items), 0);
    }
  }

  const nonEmptyPacks = (stats?.packs || []).filter((p: any) => Array.isArray(p?.items) && p.items.length > 0);
  if (!nonEmptyPacks.length) return 0;

  return nonEmptyPacks.reduce(
    (sum: number, pack: any) => sum + getPackContainerFee(vId, vendorMeta, pack.items || [], pack),
    0,
  );
};

const computedTotalPackagingFee = computed(() => {
  let total = 0;
  const vendorIds = groupOrder.value ? activeGroupVendorIds.value : cartStore.allVendorIds.value;
  vendorIds.forEach(vId => {
    const stats = cartStore.getVendorStats(vId);
    const vendorMeta = vendorsMetadata.value[vId];
    total += getVendorPackagingFee(vId, stats, vendorMeta);
  });
  if (groupSplitPreview.value) {
     const activeParticipants = groupOrder.value!.participants.filter((p: any) => p.items.length > 0).length || 1;
     total = total / activeParticipants;
  }
  return Math.round(total);
});

const computedTotalServiceFee = computed(() => {
  const vendorCount = groupOrder.value ? activeGroupVendorIds.value.length : cartStore.allVendorIds.value.length;
  const base = vendorCount === 0 ? 0 : platformConvenienceFee.value;
  if (groupSplitPreview.value) {
    const activeParticipants = groupOrder.value!.participants.filter((p: any) => (p.items?.length || 0) > 0).length || 1;
    return Math.round(base / activeParticipants);
  }
  return base;
});

const computedBirthdayDiscount = computed(() => {
  if (!isBirthday.value) return 0;
  // 100% free delivery + 10% off subtotal
  return computedTotalDeliveryFee.value + Math.round(currentSubtotal.value * 0.10);
});

const computedComboPromoDiscount = computed(() => {
  let discount = 0;
  const isGroupOrderCart = !!groupOrder.value;
  const vendorIds = isGroupOrderCart ? activeGroupVendorIds.value : cartStore.allVendorIds.value;

  for (const vId of vendorIds) {
    if (!vId) continue;
    const vendor = vendorsMetadata.value[vId];
    const vendorName = vendor?.storeName?.toLowerCase() || '';
    const stats = cartStore.getVendorStats(vId) as any;
    const subtotal = isGroupOrderCart ? groupSubtotal.value : (stats?.subtotal || 0);

    // Check if promo is explicitly disabled for this vendor
    if (vendor?.prepaidPromo && vendor.prepaidPromo.enabled === false) {
      continue;
    }

    // Check new prepaidPromo logic first
    if (vendor?.prepaidPromo?.enabled) {
      if (vendor.prepaidPromo.usedOrders < vendor.prepaidPromo.maxOrders) {
        if (subtotal >= vendor.prepaidPromo.budgetPerOrder) {
          let vendorDiscount = (vendor.prepaidPromo && vendor.prepaidPromo.discountValue) ? vendor.prepaidPromo.discountValue : 1000;
          // Ensure discount doesn't exceed subtotal to prevent negative totals
          if (vendorDiscount > subtotal) {
            vendorDiscount = subtotal;
          }
          discount += vendorDiscount;
          continue;
        }
      }
    }

    // Fallback old logic (only applies if prepaidPromo is NOT explicitly disabled)
    if (vendorName.includes('iyabo') || vendorName.includes('hvip') || vendorName.includes('waris') || vendorName.includes('chijioke')) {
      if (vendorName.includes('waris')) {
        // Waris Kitchen new rule: ₦1000 off for orders >= ₦2000
        if (subtotal >= 2000) {
          // Verify it hasn't exceeded limits (if tracked manually here, but we rely on backend mainly)
          const used = vendor?.prepaidPromo?.usedOrders || 0;
          const max = vendor?.prepaidPromo?.maxOrders || 20;
          if (used < max) {
            discount += (vendor.prepaidPromo && vendor.prepaidPromo.discountValue) ? vendor.prepaidPromo.discountValue : 1000;
          }
        }
      } else {
        if (stats && stats.packs && stats.packs.length > 0) {
          const hasComboItem = stats.packs.some((p: any) => p.items && p.items.some((i: any) => i.isPrepaidByPlatform));
          if (hasComboItem) discount += (vendor.prepaidPromo && vendor.prepaidPromo.discountValue) ? vendor.prepaidPromo.discountValue : 1000;
        }
      }
    }
  }
  
  return discount;
});

const computedBrethrenDiscount = computed(() => {
  if (groupOrder.value && examBrethrenActive.value) {
    return Math.round(currentSubtotal.value * 0.10);
  }
  return 0;
});

const computedPromoDiscount = computed(() => {
  if (!promoCodeObj.value) return 0;
  
  const discountTarget = promoCodeObj.value.appliesToDeliveryFeeOnly ? computedTotalDeliveryFee.value : currentSubtotal.value;
  let pDiscount = 0;

  if (promoCodeObj.value.discountType === 'percentage') {
    pDiscount = Math.round(discountTarget * (promoCodeObj.value.value / 100));
    if (promoCodeObj.value.maxDiscountAmount && pDiscount > promoCodeObj.value.maxDiscountAmount) {
      pDiscount = promoCodeObj.value.maxDiscountAmount;
    }
  } else {
    pDiscount = promoCodeObj.value.value;
  }

  // Cap at the target it applies to
  if (pDiscount > discountTarget) {
    pDiscount = discountTarget;
  }

  return pDiscount;
});

const computedTokenDiscount = computed(() => {
  if (useFreeDeliveryToken.value && user.value && user.value.freeDeliveryTokens > 0 && !isBirthday.value) {
    return computedTotalDeliveryFee.value;
  }
  return 0;
});

const groupItemLineTotal = (item: any): number => {
  const base = Number(item?.price) || 0;
  const customExtra = Array.isArray(item?.customizations)
    ? item.customizations.reduce((s: number, c: any) => s + (Number(c?.price) || 0), 0)
    : 0;
  const qty = Math.max(1, Number(item?.quantity) || 1);
  return (base + customExtra) * qty;
};

const participantItemsTotal = (participant: any): number => {
  const items = participant?.items || [];
  return items.reduce((sum: number, item: any) => sum + groupItemLineTotal(item), 0);
};

const totalGroupItemsCount = computed(() => {
  if (!groupOrder.value?.participants) return 0;
  return groupOrder.value.participants.reduce(
    (sum: number, p: any) => sum + (p.items || []).reduce((s: number, i: any) => s + (Number(i.quantity) || 1), 0),
    0,
  );
});

const participantDisplayName = (participant: any, idx = 0): string => {
  const first = participant?.user?.firstName || '';
  const last = participant?.user?.lastName || '';
  const full = `${first} ${last}`.trim();
  if (full && full !== 'Guest') return full;
  if (isParticipantHost(participant)) return 'Host';
  if (isCurrentParticipant(participant)) return 'You (Guest)';
  return `Guest ${idx + 1}`;
};

const isParticipantHost = (participant: any): boolean => {
  const pId = String(participant?.user?._id || participant?.user || '');
  const hId = String(groupOrder.value?.host?._id || groupOrder.value?.host || '');
  return Boolean(pId && hId && pId === hId);
};

const isCurrentParticipant = (participant: any): boolean => {
  const pId = String(participant?.user?._id || participant?.user || '');
  if (!pId) return false;
  const uId = user.value?._id ? String(user.value._id) : '';
  const gId = typeof window !== 'undefined' ? String(localStorage.getItem('errandr_guest_id') || '') : '';
  return (Boolean(uId) && pId === uId) || (Boolean(gId) && pId === gId);
};

const resolveGroupItemVendorName = (item: any): string => {
  if (item?.vendorName) return item.vendorName;
  if (item?.vendorId && typeof item.vendorId === 'object' && item.vendorId.storeName) {
    return item.vendorId.storeName;
  }
  const vId = String(item?.vendorId?._id || item?.vendorId || '');
  if (vId && vendorsMetadata.value?.[vId]?.storeName) {
    return vendorsMetadata.value[vId].storeName;
  }
  return groupOrder.value?.vendor?.storeName || 'Store';
};

const groupParticipantByVendor = (participant: any) => {
  const map = new Map<string, { key: string; storeName: string; items: any[] }>();
  (participant?.items || []).forEach((item: any) => {
    const vId = String(item?.vendorId?._id || item?.vendorId || groupOrder.value?.vendor?._id || groupOrder.value?.vendor || 'store');
    const storeName = resolveGroupItemVendorName(item);
    if (!map.has(vId)) {
      map.set(vId, { key: vId, storeName, items: [] });
    }
    map.get(vId)!.items.push(item);
  });
  return Array.from(map.values());
};

const copyGroupInviteLink = () => {
  if (typeof window === 'undefined' || !activeCode.value) return;
  const baseUrl = (!window.location.host.includes('localhost') && !window.location.host.includes('127.0.0.1'))
    ? 'https://www.erranders.org'
    : window.location.origin;
  const primaryVendorId = groupOrder.value?.vendor?._id || groupOrder.value?.vendor || activeGroupVendorIds.value[0];
  const link = primaryVendorId
    ? `${baseUrl}/vendors/${primaryVendorId}?group=${activeCode.value}`
    : `${baseUrl}/vendors?group=${activeCode.value}`;
  navigator.clipboard.writeText(link);
  showToast({ title: 'Invite link copied', message: 'Friends can join and add items from any store.', toastType: 'success' });
};

const groupSubtotal = computed(() => {
  if (!groupOrder.value?.participants) return 0;
  return groupOrder.value.participants.reduce((acc: number, p: any) => acc + participantItemsTotal(p), 0);
});

const subtotalBeforeFee = computed(() =>
  currentSubtotal.value + computedTotalDeliveryFee.value + computedTotalPackagingFee.value + computedTotalServiceFee.value + computedHostedStoreFee.value - computedBirthdayDiscount.value - computedTokenDiscount.value - computedPromoDiscount.value - computedBrethrenDiscount.value - computedComboPromoDiscount.value
);

const computedPaystackFee = computed(() => {
  if (groupSplitPreview.value) {
    const activeParticipants = groupOrder.value!.participants.filter((p: any) => (p.items?.length || 0) > 0).length || 1;
    return Math.round(platformProcessingFee.value / activeParticipants);
  }
  return platformProcessingFee.value;
});

const finalTotal = computed(() => subtotalBeforeFee.value + computedPaystackFee.value);

const goBack = () => {
  const router = useRouter();
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back();
  } else {
    const lastVendorId = cartStore.allVendorIds.value[cartStore.allVendorIds.value.length - 1];
    navigateTo(lastVendorId ? `/vendors/${lastVendorId}` : '/');
  }
};

const handleAuthenticated = async () => {
  if (user.value) {
    recipientName.value = recipientName.value || `${user.value.firstName} ${user.value.lastName}`;
    recipientPhone.value = recipientPhone.value || user.value.phone || '';
  }
  showAuthModal.value = false;
  await startPayment();
};

/**
 * If the last submission actually became an order, the cart belongs to the past.
 *
 * Paystack returns to /cart. If verification is slow or fails while its webhook still marks
 * the order paid, the customer was left staring at a full cart and a Checkout button next to
 * an order that was already on its way. Detect a placed order and take them to it.
 */
const reconcilePlacedOrder = async (): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  const raw = localStorage.getItem('errandr_pending_order_ids');
  if (!raw) return false;

  let ids: string[] = [];
  try {
    ids = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!Array.isArray(ids) || ids.length === 0) return false;

  try {
    const res = await orders_api.getOrder(ids[0]);
    const order: any = (res as any)?.data?.data || (res as any)?.data || res;
    if (!order?._id) return false;

    const status = String(order.status || '').toLowerCase();
    const payment = String(order.paymentStatus || '').toLowerCase();
    const paid = ['paid', 'success', 'successful', 'completed'].includes(payment);
    const placed = [
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'picked_up',
      'in_transit',
      'delivered',
      'scheduled',
    ].includes(status);

    if (!paid && !placed) return false;

    cartStore.allVendorIds.value.forEach((vendorId) => cartStore.clearCart(vendorId));
    cartStore.clearCart();
    localStorage.removeItem('errandr_checkout_data');
    localStorage.removeItem('errandr_pending_order_ids');
    await navigateTo(`/orders/${ids[0]}`);
    return true;
  } catch {
    return false;
  }
};

onMounted(async () => {
  if (await reconcilePlacedOrder()) return;
  cartStore.initCart();
  if (cartStore.isEmpty.value) fetchPopularVendors();
  
  try {
    const res = await orders_api.getCustomErrandSettings();
    if (res?.data?.minCampusEnvironsFee) {
      minCampusEnvironsFee.value = res.data.minCampusEnvironsFee;
    }
    if (res?.data?.minOutsideCampusFee) {
      minOutsideCampusFee.value = res.data.minOutsideCampusFee;
    }
  } catch (e) {
    console.error('Failed to fetch custom errand settings:', e);
  }
  
  watch(() => user.value, (u) => {
    if (u) fetchWallet();
  }, { immediate: true });

  // Aggressively fetch wallet balance when the user returns to the tab
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible' && user.value) {
      fetchWallet();
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);
  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  });

  if (route.query.group) {
    const gCode = route.query.group as string;
    try {
      await joinGroupOrder(gCode);
    } catch {
      try { await fetchGroupOrder(gCode); } catch (e) { console.error(e); }
    }
  }


  // Handle return from payment (Standard Redirect Flow verification)
  if (route.query.reference) {
    placing.value = true;
    try {
      const res = await verifyPayment(route.query.reference as string);
      const data = res?.data || res;
      if (data?.metadata?.type === 'wallet_topup' || data?.data?.metadata?.type === 'wallet_topup') {
        showToast({ title: 'Wallet funded!', message: 'Your balance has been updated.', toastType: 'success' });
        await fetchWallet();
        paymentMethod.value = 'wallet';
        placing.value = false;
        const url = new URL(window.location.href);
        url.searchParams.delete('reference');
        window.history.replaceState({}, '', url.toString());
        
        if (typeof window !== 'undefined' && localStorage.getItem('errandr_auto_checkout')) {
          localStorage.removeItem('errandr_auto_checkout');
          setTimeout(() => {
            startPayment();
          }, 300);
        }
        return;
      }

      if (data?.status === 'success' || (data as any)?.status === 'success') {
        if (data?.metadata?.isGroupCheckout || data?.data?.metadata?.isGroupCheckout) {
           const meta = data?.metadata || data?.data?.metadata || {};
           const groupDeliveryDetails = {
             recipientName: meta.recipientName || recipientName.value,
             recipientPhone: meta.recipientPhone || recipientPhone.value,
             specificAddress: meta.specificAddress || specificAddress.value,
             deliveryAddress: meta.specificAddress || specificAddress.value,
             deliveryOption: meta.deliveryOption || deliveryOption.value,
             deliveryMode: meta.deliveryMode || deliveryMode.value,
           };
           await submitGroupCheckout(route.query.reference as string, groupDeliveryDetails);
           showToast({ title: 'Payment Successful', message: 'Group Order updated!', toastType: 'success' });
           // Clear cart aggressively after successful group checkout payment
           cartStore.allVendorIds.value.forEach(vId => cartStore.clearCart(vId));
           cartStore.clearCart();
           localStorage.removeItem('errandr_checkout_data');
           localStorage.removeItem('errandr_pending_order_ids');
           placing.value = false;
           const url = new URL(window.location.href);
           url.searchParams.delete('reference');
           window.history.replaceState({}, '', url.toString());
           return;
        }

        // Try multiple sources for orderIds: metadata from Paystack, or our localStorage fallback
        let orderIds = data?.metadata?.orderIds || data?.data?.metadata?.orderIds || [];
        if ((!orderIds || orderIds.length === 0) && typeof window !== 'undefined') {
          try {
            const fallback = localStorage.getItem('errandr_pending_order_ids');
            if (fallback) orderIds = JSON.parse(fallback);
          } catch (_) {}
        }

        // AGGRESSIVELY clear cart — both per-vendor and full reset
        cartStore.allVendorIds.value.forEach(vId => cartStore.clearCart(vId));
        cartStore.clearCart();
        localStorage.removeItem('errandr_checkout_data');
        localStorage.removeItem('errandr_pending_order_ids');

        // Always navigate away from cart after successful payment
        triggerOrderSuccessChat();
        if (orderIds && orderIds.length > 0) {
          navigateTo(`/orders/${orderIds[0]}`);
        } else {
          navigateTo('/orders');
        }
      } else {
        paymentError.value = 'Payment failed. Please try again.';
        notifyPaymentHelp();
        placing.value = false;
      }
    } catch (e) {
      paymentError.value = 'Could not verify payment.';
      notifyPaymentHelp();
      placing.value = false;
    }
  }

  await fetchBulkMetadata(activeGroupVendorIds.value, true);

  // Initialize selected packs
  cartStore.allVendorIds.value.forEach(vId => {
    const vendor = vendorsMetadata.value[vId];
    if (vendor?.packs?.length > 0 && !selectedPacks.value[vId]) {
      const activePack = vendor.packs.find((p: any) => p.isActive) || vendor.packs[0];
      selectedPacks.value[vId] = activePack;
    }
  });

  const cachedData = localStorage.getItem('errandr_checkout_data');
  if (cachedData) {
    const data = JSON.parse(cachedData);
    recipientName.value = data.name || '';
    recipientPhone.value = data.phone || '';
    specificAddress.value = data.address || '';
    deliveryOption.value = 'use_an_errander'; // pickup no longer supported
    deliveryMode.value = data.deliveryMode || 'room_delivery';
    isMysteryBox.value = data.mystery || false;
    isDormDelivery.value = data.dorm || false;
    paymentMethod.value = data.paymentMethod || 'card';
    // Only restore a saved schedule when the active cart actually requires scheduling;
    // otherwise a stale date from an older session silently triggers pre-order validation.
    scheduledDate.value = isPreOrderCart.value ? (data.scheduledDate || '') : '';
  } else if (user.value) {
    recipientName.value = `${user.value.firstName || ''} ${user.value.lastName || ''}`.trim();
    recipientPhone.value = user.value.phone || '';
  }

  // The closed-store "Schedule this order" button lands here. Jump straight to
  // the checkout step so the date and time controls are immediately available.
  const scheduleCheckoutMarker = typeof window !== 'undefined'
    ? localStorage.getItem('errandr_open_schedule_checkout')
    : null;
  if (scheduleCheckoutMarker === '1' && isPreOrderCart.value) {
    checkoutStep.value = 'checkout';
  }
  if (typeof window !== 'undefined') localStorage.removeItem('errandr_open_schedule_checkout');

});

watch(isPreOrderCart, (preOrder) => {
  if (!preOrder && !groupOrder.value?.isPreOrder && scheduledDate.value) {
    scheduledDate.value = '';
  }
});

watch([recipientName, recipientPhone, specificAddress, deliveryOption, deliveryMode, isMysteryBox, isDormDelivery, paymentMethod, scheduledDate], ([name, phone, address, delivery, dMode, mystery, dorm, method, date]) => {
  localStorage.setItem('errandr_checkout_data', JSON.stringify({ name, phone, address, delivery, deliveryMode: dMode, mystery, dorm, paymentMethod: method, scheduledDate: isPreOrderCart.value ? date : '' }));
});

watch([isWithinLuth, outsideCampusLocation], ([inside, loc]) => {
  if (!inside) {
    proposedDeliveryFee.value = activeMinOutsideFee.value;
  }
});

watch(
  activeGroupVendorIds,
  async (ids) => {
    const validIds = (ids || []).filter(Boolean);
    if (validIds.length) {
      await fetchBulkMetadata(validIds, true);
    }
  },
  { immediate: true, deep: true },
);

let syncTimeout: any;
watch(
  () => cartStore.carts.value,
  () => {
    if (groupOrder.value && groupOrder.value.status === 'open') {
      clearTimeout(syncTimeout);
      syncTimeout = setTimeout(() => {
        syncWithCart();
      }, 800);
    }
  },
  { deep: true }
);

/**
 * The backend already writes the sentence the customer needs — "Amoxicillin … can only be sold to customers aged 28 or over."
 * Axios wraps it, and the old code showed its own "Failed to create order" instead. This digs the real message out.
 */
const apiErrorMessage = (error: any): string => {
  const data = error?.response?.data;
  const message = data?.message;
  if (Array.isArray(message)) return message.join('. ');
  if (typeof message === 'string' && message.trim()) return message;
  if (typeof data?.error === 'string' && data.error.trim() && data.error !== 'Bad Request') return data.error;
  return error?.message || 'Something went wrong. Please try again.';
};

/** Asks the backend whether this basket can be ordered, before any payment is attempted. */
const preflightOrder = async (): Promise<boolean> => {
  try {
    const payload: any = {
      vendorId: cartStore.allVendorIds.value[0],
      prescriptionImage: prescriptionImage.value || undefined,
    };
    const packs = cartStore.allVendorIds.value.flatMap((vId) => {
      const stats: any = cartStore.getVendorStats(vId);
      return (stats.packs || []).map((pack: any) => ({
        items: (pack.items || []).map((item: any) => ({ product: item.productId, name: item.name, quantity: item.quantity, unit: item.unit || 'pack' })),
      }));
    });
    if (packs.length) payload.packs = packs;
    // Multi-store rules (age gates, loose minimums) must see every store's lines too.
    payload.vendors = cartStore.allVendorIds.value.map((vId) => {
      const stats: any = cartStore.getVendorStats(vId);
      return {
        vendorId: vId,
        packs: (stats.packs || []).map((pack: any) => ({
          items: (pack.items || []).map((item: any) => ({ product: item.productId, name: item.name, quantity: item.quantity, unit: item.unit || 'pack' })),
        })),
      };
    });

    const res = await orders_api.preflight(payload);
    const body = res?.data || {};
    if (body.ok === false && body.issues?.length) {
      showToast({ title: 'Cannot place this order', message: body.issues[0].message, toastType: 'error' });
      return false;
    }
    return true;
  } catch (error: any) {
    // A preflight failure must not block a valid order; the create call still enforces every rule.
    console.warn('Preflight unavailable:', apiErrorMessage(error));
    return true;
  }
};

const startPayment = async () => {
  if (placing.value) return;
  paymentError.value = '';

  if (isPreOrderCart.value) {
    if (!scheduledDate.value) {
      return showToast({ title: 'Schedule Required', message: 'Please select a delivery date for your pre-order.', toastType: 'error' });
    }
    if (scheduleErrorMessage.value) {
      return showToast({ title: 'Choose another time', message: scheduleErrorMessage.value, toastType: 'error' });
    }
    if (allowedDays.value && allowedDays.value.length > 0) {
      const dayOfWeek = new Date(scheduledDate.value).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      if (!allowedDays.value.includes(dayOfWeek)) {
        return showToast({ title: 'Invalid Schedule', message: `Delivery is only available on: ${allowedDays.value.join(', ')}`, toastType: 'error' });
      }
    }
  }

  if (groupOrder.value) {
     if (groupOrder.value.status === 'open') {
        if (!isHost.value) return showToast({ title: 'Error', message: 'Only the host can checkout.', toastType: 'error' });
        if (!recipientName.value?.trim() || !recipientPhone.value?.trim()) return showToast({ title: 'Missing Info', message: 'Name and phone required for delivery', toastType: 'error' });
        if (!specificAddress.value?.trim()) return showToast({ title: 'Missing Info', message: 'Delivery address required', toastType: 'error' });
        if (!splitGroupType.value) {
          if (typeof document !== 'undefined') {
            document.getElementById('group-payer-choice')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return showToast({ title: 'Choose who pays', message: 'Choose Split the Bill or I\'m Sponsoring before paying.', toastType: 'error' });
        }
        if (!user.value && !guestEmail.value) return (showAuthModal.value = true);

        // Lock with the inline payer choice, then continue through the normal
        // payment step instead of opening a separate modal or paying early.
        placing.value = true;
        try {
          await initiateCheckout(splitGroupType.value, {
            isPreOrder: isPreOrderCart.value,
            scheduledDate: isPreOrderCart.value ? scheduledDate.value : '',
          });
          placing.value = false;
          await nextTick();
          await startPayment();
        } catch (e: any) {
          placing.value = false;
          showToast({ title: 'Could not lock this order', message: apiErrorMessage(e), toastType: 'error' });
        }
        return;
     }
     if (groupOrder.value.status === 'locked') {
        if (groupOrder.value.splitType === 'sponsor' && !isSponsor.value) {
           return showToast({ title: 'Wait', message: 'The sponsor is paying for this order.', toastType: 'info' });
        }
        if (groupOrder.value.splitType === 'split_bill' && getMyStatus.value?.hasPaid) {
           return showToast({ title: 'Already Paid', message: 'You have already paid your share.', toastType: 'info' });
        }
     }
  }

  // AT THIS POINT, THE USER IS ABOUT TO ACTUALLY PAY
  if (ageGate.value > 0) {
    if (!dobValue.value) {
      showToast({
        title: 'Date of birth needed',
        message: `${ageGateProductName.value} is sold to ${ageGate.value}+ only. Add your date of birth to continue.`,
        toastType: 'error',
      });
      return;
    }
    if (dobError.value) {
      showToast({ title: 'Age check failed', message: dobError.value, toastType: 'error' });
      return;
    }
    await saveDateOfBirth();
  }

  if (!(await preflightOrder())) return;

  // Require delivery details and authentication
  if (!recipientName.value?.trim() || !recipientPhone.value?.trim()) return showToast({ title: 'Missing Info', message: 'Name and phone required', toastType: 'error' });

  if (deliveryLocations.value.length) {
    if (multiStopEnabled.value) {
      if (!multiStopReady.value) {
        const missingPoint = stopLocations.value.find((stop) => !stop.location);
        if (missingPoint) {
          return showToast({
            title: 'Choose a drop-off',
            message: `Pick a point for ${vendorStoreName(missingPoint.vendorId)}.`,
            toastType: 'error',
          });
        }
        const missingRoom = stopLocations.value.find(
          (stop) =>
            stop.location?.requiresRoom &&
            stop.location.roomRequired !== false &&
            !stop.assignment?.room?.trim(),
        );
        if (missingRoom) {
          return showToast({
            title: 'Room needed',
            message: `Enter the ${missingRoom.location?.roomLabel || 'room number'} for ${vendorStoreName(missingRoom.vendorId)}.`,
            toastType: 'error',
          });
        }
      }
      if (multiStopExtraStopCount.value > 2) {
        return showToast({
          title: 'Too many stops',
          message: 'A maximum of 3 drop-off stops is allowed on one order.',
          toastType: 'error',
        });
      }
      if (outsideCampus.value && !locationConsent.value) {
        return showToast({
          title: 'Confirm your drop-off',
          message: 'You appear to be off campus. Confirm the campus points to continue.',
          toastType: 'error',
        });
      }
    } else {
      const location = selectedLocation.value;
      if (!location) {
        return showToast({ title: 'Choose a delivery point', message: 'Pick where this order is going.', toastType: 'error' });
      }
      if (location.requiresRoom && location.roomRequired && !deliveryRoom.value.trim()) {
        return showToast({ title: 'Room needed', message: `Enter your ${location.roomLabel || 'room number'}.`, toastType: 'error' });
      }
      if (location.negotiated && (!proposedDeliveryFee.value || proposedDeliveryFee.value < locationFloor.value)) {
        return showToast({ title: 'Offer too low', message: `The minimum delivery offer for this address is ₦${locationFloor.value.toLocaleString()}.`, toastType: 'error' });
      }
      if (outsideCampus.value && !location.negotiated && !locationConsent.value) {
        return showToast({
          title: 'Confirm your drop-off',
          message: 'You appear to be off campus. Confirm the campus point, or choose Other to negotiate the trip.',
          toastType: 'error',
        });
      }
    }
  }

  if (!specificAddress.value?.trim()) return showToast({ title: 'Missing Info', message: 'Delivery address required', toastType: 'error' });
  if (!user.value && !guestEmail.value) return (showAuthModal.value = true);

  if (!isWithinLuth.value) {
    const minimum = isNegotiatedLocation.value ? locationFloor.value : activeMinOutsideFee.value;
    if (!proposedDeliveryFee.value || proposedDeliveryFee.value < minimum) {
      return showToast({ title: 'Invalid Fee', message: `Proposed delivery fee must be at least ₦${minimum}`, toastType: 'error' });
    }
  }

  /*
   * A mixed multi-stop trip with an off-campus leg is a negotiation just like a single Other
   * address. It must go to the bidding page after the order is created, never straight to
   * payment — the rider has not quoted the trip yet.
   */
  const needsNegotiation =
    !isWithinLuth.value || (multiStopEnabled.value && multiStopHasOther.value);
  if (needsNegotiation && !groupOrder.value) {
    placing.value = true;
    try {
      const prepared = await preCreateOrders();
      const orderIds = prepared.ids;
      if (!orderIds || orderIds.length === 0) throw new Error('The order was not created. Please try again.');
      cartStore.allVendorIds.value.forEach(vId => cartStore.clearCart(vId));
      cartStore.clearCart();
      localStorage.removeItem('errandr_checkout_data');
      localStorage.removeItem('errandr_pending_order_ids');
      navigateTo(`/negotiation?orderIds=${orderIds.join(',')}`);
    } catch (e: any) {
      showToast({ title: 'Could not place this order', message: apiErrorMessage(e), toastType: 'error' });
    } finally {
      placing.value = false;
    }
    return;
  }

  if (paymentMethod.value === 'wallet') {
    placing.value = true;
    try {
      await fetchWallet();
    } finally {
      placing.value = false;
    }
    if (balance.value < finalTotal.value) {
      showTopupModal.value = true;
      topupAmount.value = Math.ceil(finalTotal.value - balance.value);
      return;
    }
  }



  if (requiresPrescription.value && !prescriptionImage.value) {
    paymentError.value = 'This order contains a medicine that needs a prescription. Attach a photo of it first.';
    showToast({
      title: 'Prescription needed',
      message: 'Add a photo of your prescription before paying — a pharmacist reviews it before dispatch.',
      toastType: 'error',
    } as any);
    return;
  }

  placing.value = true;
  try {
    let orderIds: string[] = [];
    let serverTotal = 0;
    if (!groupOrder.value) {
       const prepared = await preCreateOrders();
       orderIds = prepared.ids;
       serverTotal = prepared.total;
       if (!orderIds || orderIds.length === 0) throw new Error('The order was not created. Please try again.');
       // Persist orderIds as fallback in case Paystack metadata doesn't round-trip
       if (typeof window !== 'undefined') {
         localStorage.setItem('errandr_pending_order_ids', JSON.stringify(orderIds));
       }
    }

    if (paymentMethod.value === 'wallet') {
      if (groupOrder.value) {
         const groupDeliveryDetails = {
           recipientName: recipientName.value,
           recipientPhone: recipientPhone.value,
           specificAddress: specificAddress.value,
           deliveryAddress: specificAddress.value,
           deliveryOption: deliveryOption.value,
           deliveryMode: deliveryMode.value,
           deliveryLocation: deliveryCoordinates.value ? { type: 'Point', coordinates: deliveryCoordinates.value } : undefined,
           locationType: isWithinLuth.value ? 'inside_campus' : outsideCampusLocation.value,
           isPreOrder: isPreOrderCart.value,
           scheduledDate: isPreOrderCart.value ? scheduledDate.value : '',
         };
         await submitGroupCheckout('WALLET_PAYMENT', groupDeliveryDetails);
         showToast({ title: 'Success', message: 'Group Order payment successful!', toastType: 'success' });
         // Clear cart aggressively after successful group wallet payment
         cartStore.allVendorIds.value.forEach(vId => cartStore.clearCart(vId));
         cartStore.clearCart();
         localStorage.removeItem('errandr_checkout_data');
         localStorage.removeItem('errandr_pending_order_ids');
      } else {
         for (const orderId of orderIds) await payWithWallet(orderId);
         showToast({ title: 'Success', message: 'Order placed using wallet!', toastType: 'success' });
         // Clear cart aggressively — both per-vendor and full reset
         cartStore.allVendorIds.value.forEach(vId => cartStore.clearCart(vId));
         cartStore.clearCart();
         localStorage.removeItem('errandr_checkout_data');
         localStorage.removeItem('errandr_pending_order_ids');
         triggerOrderSuccessChat();
         navigateTo(`/orders/${orderIds[0]}`);
      }
    } else {
      const amount = Math.round(serverTotal > 0 ? serverTotal : finalTotal.value);
      const metadata = groupOrder.value 
         ? { isGroupCheckout: true, activeCode: activeCode.value, deliveryOption: deliveryOption.value, deliveryMode: deliveryMode.value, recipientName: recipientName.value, recipientPhone: recipientPhone.value, specificAddress: specificAddress.value, deliveryLocation: deliveryCoordinates.value ? { type: 'Point', coordinates: deliveryCoordinates.value } : undefined, locationType: isWithinLuth.value ? 'inside_campus' : outsideCampusLocation.value, isPreOrder: isPreOrderCart.value, scheduledDate: isPreOrderCart.value ? scheduledDate.value : '' }
         : { orderIds, vendorIds: cartStore.allVendorIds.value, deliveryOption: deliveryOption.value, recipientName: recipientName.value, recipientPhone: recipientPhone.value, specificAddress: specificAddress.value, isMysteryBox: isMysteryBox.value, isDormDelivery: isDormDelivery.value, isPreOrder: isPreOrderCart.value, scheduledDate: isPreOrderCart.value ? scheduledDate.value : '' };
         
      const data = await initializePayment({
        amount,
        customer: { name: recipientName.value || guestName.value, email: user.value?.email || guestEmail.value || 'guest@errandr.com' },
        callback_url: `${window.location.origin}/cart${route.query.group ? '?group=' + route.query.group : ''}`,
        metadata,
      });
      const authUrl = data?.data?.authorization_url || data?.authorization_url;
      if (authUrl) window.location.href = authUrl;
      else {
        placing.value = false;
        paymentError.value = 'Initialization failed.';
        notifyPaymentHelp();
        showToast({ title: 'Error', message: 'Payment gateway unavailable', toastType: 'error' });
      }
    }
  } catch (e: any) { 
    placing.value = false; 
    paymentError.value = 'Checkout failed.';
    notifyPaymentHelp();
    showToast({ title: 'Payment could not start', message: apiErrorMessage(e), toastType: 'error' });
  }
};

const startTopup = async () => {
  if (!topupAmount.value || Number(topupAmount.value) <= 10) {
    showToast({ title: 'Invalid Amount', message: 'Please enter a valid amount', toastType: 'error' });
    return;
  }
  
  try {
    placing.value = true;
    const amount = Math.round(Number(topupAmount.value));
    
    // Set a flag to automatically checkout when they return
    if (typeof window !== 'undefined') {
      localStorage.setItem('errandr_auto_checkout', 'true');
    }
    
    const data = await initializePayment({
      amount,
      customer: { name: user.value?.firstName || guestName.value || 'Student', email: user.value?.email || guestEmail.value || 'guest@errandr.com' },
      callback_url: `${window.location.origin}/cart${route.query.group ? '?group=' + route.query.group : ''}`,
      metadata: { type: 'wallet_topup', userId: user.value?._id },
    });
    
    const authUrl = data?.data?.authorization_url || data?.authorization_url;
    if (authUrl) {
      window.location.href = authUrl;
    } else {
      placing.value = false;
      showToast({ title: 'Error', message: 'Payment gateway unavailable', toastType: 'error' });
    }
  } catch (e: any) {
    placing.value = false;
    showToast({ title: 'Error', message: e.message || 'Failed to initiate top-up', toastType: 'error' });
  }
};

// A pharmacy cart can contain medicines that cannot be sold on an upload-free order.
const prescriptionImage = ref(typeof window !== 'undefined' ? (localStorage.getItem('errandr_prescription_image') || '') : '');
const rxPreviewOpen = ref(false);

const isPrescriptionPdf = computed(() =>
  String(prescriptionImage.value || '').toLowerCase().split('?')[0].endsWith('.pdf'),
);

const removePrescription = () => {
  prescriptionImage.value = '';
  localStorage.removeItem('errandr_prescription_image');
};
const prescriptionUploading = ref(false);
const prescriptionError = ref('');

const requiresPrescription = computed(() =>
  [...cartStore.allVendorIds.value].some((vId: string) => {
    const stats: any = cartStore.getVendorStats(vId);
    return (stats?.packs || []).some((pk: any) =>
      (pk.items || []).some((it: any) => (it as any).requiresPrescription === true),
    );
  }),
);

const onPrescriptionPicked = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    prescriptionError.value = 'That photo is over 10MB. Take a smaller picture.';
    return;
  }
  prescriptionUploading.value = true;
  prescriptionError.value = '';
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post('/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    prescriptionImage.value = res?.data?.url || res?.data?.secure_url || '';
    if (!prescriptionImage.value) throw new Error('upload failed');
    showToast({ title: 'Prescription attached', message: 'A pharmacist will review it before dispatch.', toastType: 'success' } as any);
  } catch {
    prescriptionError.value = 'Could not upload that. Try again, or send it in chat.';
  } finally {
    prescriptionUploading.value = false;
  }
};

const preCreateOrders = async (): Promise<{ ids: string[]; total: number }> => {
  const createdIds: string[] = [];
  let serverTotal = 0;
  let isFirstOrder = true;

  /*
   * The server is the only source of truth for fees.
   *
   * `POST /orders` recomputes delivery, packaging, service and processing fees and
   * never reads the client's estimate. The old checkout charged the local estimate;
   * on a cache/CDN or refresh where a fee was missing, Paystack collected less than
   * the order total and the webhook then correctly refused to confirm it. The order
   * stayed pending while the customer's money had already left. Use the total from
   * each create response for the Paystack amount.
   */
  const collectCreatedOrder = (res: any) => {
    const payload = res?.data?.data ?? res?.data ?? res;
    const created = payload?.order ?? payload;
    const id = created?._id || res?._id || res?.data?._id;
    if (id) createdIds.push(String(id));
    const total = Number(created?.total ?? payload?.total ?? res?.data?.total ?? 0);
    if (Number.isFinite(total) && total > 0) serverTotal += total;
  };
  if (groupOrder.value) {
    const vendorId = groupOrder.value.vendor._id;
    for (const participant of groupOrder.value.participants) {
      if (!participant.items.length) continue;
      const vendorMeta = vendorsMetadata.value[vendorId];
      const subtotal = participant.items.reduce((s: number, i: any) => s + (i.price * i.quantity), 0);
      const deliveryFee = vendorMeta?.deliveryFee ?? 150;
      const sFee = isFirstOrder ? platformConvenienceFee.value : 0;
      const pFee = isFirstOrder ? platformProcessingFee.value : 0;
      const actualPackFee = getVendorPackagingFee(vendorId, cartStore.getVendorStats(vendorId), vendorMeta);
      const res = await createOrder({
        vendorId, customer: participant.user._id, items: participant.items.map((i: any) => ({ product: i.productId, name: i.name, price: i.price, image: i.image, quantity: i.quantity, unit: i.unit || 'pack', subtotal: i.price * i.quantity, customizations: i.customizations || [] })),
        subtotal, deliveryFee, serviceFee: sFee, platformProcessingFee: pFee, packagingFee: actualPackFee, total: subtotal + sFee + actualPackFee + deliveryFee + pFee,
        deliveryLocationKey: deliveryLocationKey.value || undefined, deliveryRoom: deliveryRoom.value.trim() || undefined,
        deliveryPricing: selectedLocation.value ? (selectedLocation.value.negotiated ? 'negotiated' : 'zone') : undefined,
        customerLocation: customerLocation.value || undefined,
        customerLocationConsent: locationConsent.value === true,
        deliveryOption: deliveryOption.value, deliveryMode: deliveryMode.value, isDiscreet: isDiscreetOrder.value, recipientName: recipientName.value, recipientPhone: recipientPhone.value, specificAddress: specificAddress.value, deliveryAddress: specificAddress.value, deliveryLocation: deliveryCoordinates.value ? { type: 'Point', coordinates: deliveryCoordinates.value } : undefined, isGroupOrder: true, groupId: activeCode.value, isGroupLeader: participant.user._id === groupOrder.value.host._id,
        isPreOrder: isPreOrderCart.value, scheduledDate: isPreOrderCart.value ? scheduledDate.value : '',
        vendorNote: cartStore.vendorNotes.value[vendorId] || '',
        promoCode: promoCodeObj.value?.code || undefined,
        locationType: isWithinLuth.value ? 'inside_campus' : outsideCampusLocation.value,
        proposedDeliveryFee: !isWithinLuth.value ? proposedDeliveryFee.value : undefined,
      });
      collectCreatedOrder(res);
      isFirstOrder = false;
    }
  } else {
    /*
     * One order for the whole basket, one payment.
     *
     * Each store is sent as a group; the backend prices the trip once (base + ₦150 per extra
     * store), charges the platform fee once, and records one payout per store. Sending them as
     * separate orders used to produce several payments and several delivery fees for one trip.
     */
    const groups = [...cartStore.allVendorIds.value]
      .map((vId) => {
        const stats = cartStore.getVendorStats(vId) as any;
        const vendor = vendorsMetadata.value[vId];
        const chosenPack = selectedPacks.value[vId]
          || (vendor?.packs || []).find((p: any) => p.isActive)
          || (vendor?.packs || [])[0]
          || null;
        return {
          vendorId: vId,
          packs: (stats.packs || []).map((p: any, i: number) => ({
            packId: p.id,
            name: p.name || `Pack ${i + 1}`,
            packType: p.packType,
            items: (p.items || []).map((item: any) => ({
              product: item.productId,
              name: item.name,
              price: item.price,
              image: item.image,
              quantity: item.quantity,
              unit: item.unit || 'pack',
              subtotal: item.subtotal,
              customizations: item.customizations || [],
            })),
          })),
          selectedPack: chosenPack
            ? { name: chosenPack.name, price: Number(chosenPack.price) || 0 }
            : undefined,
          vendorNote: cartStore.vendorNotes.value[vId] || '',
        };
      })
      .filter((group) => group.packs.some((pack: any) => (pack.items || []).length > 0));

    if (!groups.length) return { ids: [], total: 0 };

    const res = await createOrder({
      vendors: groups,
      deliveryOption: deliveryOption.value,
      deliveryMode: deliveryMode.value,
      recipientName: recipientName.value,
      recipientPhone: recipientPhone.value,
      specificAddress: specificAddress.value,
      deliveryAddress: specificAddress.value,
      deliveryLocation: deliveryCoordinates.value ? { type: 'Point', coordinates: deliveryCoordinates.value } : undefined,
      serviceFee: platformConvenienceFee.value,
      platformProcessingFee: platformProcessingFee.value,
      deliveryLocationKey:
        (multiStopEnabled.value
          ? primaryStopAssignment.value?.locationKey
          : deliveryLocationKey.value) || undefined,
      deliveryRoom:
        (multiStopEnabled.value
          ? primaryStopAssignment.value?.room
          : deliveryRoom.value.trim()) || undefined,
      deliveryPricing: multiStopEnabled.value
        ? multiStopHasOther.value
          ? 'negotiated'
          : 'zone'
        : selectedLocation.value
          ? selectedLocation.value.negotiated
            ? 'negotiated'
            : 'zone'
          : undefined,
      deliveryStops:
        multiStopEnabled.value && multiStopReady.value
          ? stopVendorIds.value.map((vendorId) => ({
              vendorId,
              locationKey: stopAssignments.value[vendorId]?.locationKey,
              room: stopAssignments.value[vendorId]?.room?.trim() || undefined,
              address: stopAssignments.value[vendorId]?.address?.trim() || undefined,
            }))
          : undefined,
      customerLocation: customerLocation.value || undefined,
      customerLocationConsent: locationConsent.value === true,
      isMysteryBox: isMysteryBox.value && groups.length === 1,
      isDormDelivery: isDormDelivery.value,
      isDiscreet: isDiscreetOrder.value,
      isPreOrder: isPreOrderCart.value,
      scheduledDate: isPreOrderCart.value ? scheduledDate.value : '',
      wantsNotification: wantsNotification.value,
      notifyEmail: notifyEmail.value,
      useFreeDeliveryToken: useFreeDeliveryToken.value,
      ...(prescriptionImage.value ? { prescriptionImage: prescriptionImage.value } : {}),
      promoCode: promoCodeObj.value?.code || undefined,
      locationType:
        multiStopEnabled.value && multiStopHasOther.value
          ? 'outside_campus'
          : isWithinLuth.value
            ? 'inside_campus'
            : outsideCampusLocation.value,
      proposedDeliveryFee:
        multiStopEnabled.value && multiStopHasOther.value
          ? Number(multiStopProposedFee.value) || multiStopFloor.value
          : !isWithinLuth.value
            ? proposedDeliveryFee.value
            : undefined,
    });

    collectCreatedOrder(res);
  }
  return { ids: createdIds, total: serverTotal };
};
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
.animate-float { animation: float 6s ease-in-out infinite; }
@keyframes float { 0%, 100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-15px) rotate(0); } }
.animate-fade-in { animation: fadeIn 0.4s ease-out both; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-zoom-in { animation: zoomIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
</style>

<style scoped>
/* CART EMPTY STATE — warm page, one dark card, open stores only. */
.empty-wrap {
  padding: 24px 16px 96px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

/* ── Empty cart ──────────────────────────────────────────────────────────────
   A blank page with a dark card read like an error. This is a welcome: a drawn basket, one line of copy, and the two things a person actually wants to do.
   --------------------------------------------------------------------------- */
.empty-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 22px 8px 6px;
  border: 0;
  background: transparent;
}

.empty-art {
  position: relative;
  display: grid;
  place-items: center;
  width: 150px;
  height: 150px;
  margin-bottom: 14px;
}

.ring {
  position: absolute;
  border-radius: 999px;
  border: 1px dashed #E7DED4;
  animation: ring-pulse 5s ease-in-out infinite;
}

.ring-a {
  inset: 0;
}

.ring-b {
  inset: 18px;
  border-style: solid;
  border-color: #F3E9DF;
  animation-delay: -1.6s;
}

.art-basket {
  position: relative;
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 24px;
  background: #FFF3ED;
  color: #FF5C1A;
  box-shadow: 0 12px 28px -18px rgba(255, 92, 26, 0.65);
  animation: basket-float 3.6s ease-in-out infinite;
}

.spark {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #FFC7A6;
}

.spark-a {
  top: 14px;
  right: 20px;
  animation: spark-drift 4.4s ease-in-out infinite;
}

.spark-b {
  bottom: 26px;
  left: 14px;
  width: 5px;
  height: 5px;
  background: #C9E2B8;
  animation: spark-drift 5.2s ease-in-out infinite reverse;
}

.spark-c {
  top: 40px;
  left: 26px;
  width: 4px;
  height: 4px;
  background: #E7DED4;
  animation: spark-drift 6s ease-in-out infinite;
}

@keyframes basket-float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-7px) rotate(2deg); }
}

@keyframes ring-pulse {
  0%, 100% { transform: scale(1); opacity: 0.9; }
  50% { transform: scale(1.04); opacity: 0.55; }
}

@keyframes spark-drift {
  0%, 100% { transform: translateY(0); opacity: 0.5; }
  50% { transform: translateY(-6px); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .art-basket, .ring, .spark { animation: none; }
}

.empty-hero h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.empty-copy {
  margin: 6px auto 0;
  max-width: 280px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--mute);
}

.empty-actions {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 300px;
}

.empty-primary,
.empty-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 750;
  text-decoration: none;
}

.empty-primary {
  background: var(--accent);
  color: #fff;
}

.empty-secondary {
  border: 1px solid var(--line);
  background: #fff;
  color: var(--ink);
}

.empty-meta {
  margin: 14px 0 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--mute);
}

.dot-live {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #22C55E;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.16);
}

.empty-head h1 {
  margin: 0;
  font-size: clamp(26px, 5vw, 34px);
  font-weight: 800;
  letter-spacing: -0.035em;
  color: var(--ink);
}

.empty-head p {
  margin: 4px 0 0;
  font-size: 15px;
  color: var(--mute);
}

.empty-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 16px;
  background: var(--ink);
  color: var(--bg);
}

.empty-card-title {
  margin: 0;
  font-size: 17px;
  font-weight: 750;
}

.empty-card-sub {
  margin: 3px 0 0;
  font-size: 15px;
  opacity: 0.72;
}

.empty-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 12px 17px;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  font-size: 15px;
  font-weight: 750;
  text-decoration: none;
}

.sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.sec-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.sec-link {
  font-size: 14.5px;
  font-weight: 750;
  color: var(--accent);
  text-decoration: none;
}

.store-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr;
}

@media (min-width: 640px) {
  .store-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.store {
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--card);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease;
}

.store:hover {
  border-color: var(--accent);
}

.store-media {
  position: relative;
  height: 128px;
  background: var(--bg);
}

.store-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.store-rating {
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.94);
  color: #141110;
  font-size: 13px;
  font-weight: 750;
}

.store-body {
  padding: 12px 14px 14px;
}

.store-name {
  margin: 0;
  font-size: 15.5px;
  font-weight: 750;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.store-meta {
  margin: 3px 0 0;
  font-size: 14px;
  color: var(--mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.store-skel {
  height: 200px;
  border-radius: 16px;
  background: var(--card);
  border: 1px solid var(--line);
  animation: pulse 1.5s ease-in-out infinite;
}

.closed {
  border: 1px dashed var(--line);
  border-radius: 16px;
  padding: 16px 18px;
  background: var(--card);
}

.closed-title {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 750;
  color: var(--ink);
}

.closed-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.closed-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  font-size: 14px;
  font-weight: 650;
  color: var(--ink);
}

.closed-when {
  color: var(--mute);
  font-weight: 600;
}

/* CHECKOUT — the money panel. */
.total-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.total-label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--mute);
}

.total-value {
  margin: 2px 0 0;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.total-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 650;
  color: var(--mute);
}

.pay-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-top: 14px;
  padding: 16px 20px;
  border: 0;
  border-radius: 14px;
  background: var(--accent);
  color: #fff;
  font-size: 16px;
  font-weight: 750;
  cursor: pointer;
  transition: filter 0.15s ease, transform 0.1s ease;
}

.pay-btn:hover:not(:disabled) {
  filter: brightness(1.04);
}

.pay-btn:active:not(:disabled) {
  transform: scale(0.995);
}

.pay-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* Delivery method cards. */
.step-label {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--mute);
}

.mode-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mode-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 11px 12px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-size: 13.5px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.mode-pill:hover {
  border-color: var(--accent);
}

.mode-pill.on {
  border-color: var(--accent);
  background: var(--orsoft);
}

.mode-pill-title {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mode-pill-save {
  flex: none;
  border-radius: 999px;
  background: #0f6b3d;
  color: #fff;
  padding: 2px 6px;
  font-size: 10.5px;
  font-weight: 800;
}

.mode-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.mode-card:hover {
  border-color: var(--accent);
}

.mode-card.on {
  border-color: var(--accent);
  background: var(--orsoft);
}

.mode-title {
  font-size: 15px;
  font-weight: 750;
}

.mode-note {
  font-size: 13px;
  font-weight: 600;
  color: var(--mute);
}

.mode-hint {
  margin: 8px 0 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--mute);
}

.fee-note {
  margin: 4px 0 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--mute);
}

/* CHECKOUT CARDS — shared shell, so no panel is a translucent tint over the page. */
.checkout-card {
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--card);
  overflow: hidden;
}

.card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--card) 92%, var(--ink));
}

.card-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: var(--orsoft);
  color: var(--accent);
  flex: none;
}

.card-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 750;
  letter-spacing: -0.01em;
  color: var(--ink);
}

/* The summary header is part of the card, not a tinted bar floating above it. */
.summary-head {
  padding: 16px 24px;
  background: var(--card);
}

.vendor-card {
  border-radius: 18px;
  border: 1px solid var(--line);
  background: var(--card);
  padding: 14px;
  transition: border-color 0.15s ease;
}

@media (min-width: 640px) {
  .vendor-card {
    padding: 20px;
  }
}

.group-order-card {
  padding: 12px;
}

@media (min-width: 640px) {
  .group-order-card {
    padding: 20px;
  }
}

.vendor-card:hover {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
}

.promo-input {
  flex: 1;
  min-width: 0;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  outline: none;
}

.promo-input::placeholder {
  color: var(--mute);
  letter-spacing: 0;
  text-transform: none;
  font-weight: 600;
}

.promo-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16);
}

.promo-apply {
  padding: 12px 20px;
  border: 0;
  border-radius: 12px;
  background: var(--ink);
  color: var(--bg);
  font-size: 15px;
  font-weight: 750;
  cursor: pointer;
}

.promo-apply:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cart-head {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(12px);
}

.head-title {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
  letter-spacing: -0.01em;
  line-height: 1.1;
  color: var(--ink);
}

.head-sub {
  margin: 3px 0 0;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--mute);
}

.head-btn {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.head-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.head-review {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.card-sub {
  margin: 2px 0 0;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--mute);
}

.pay-tile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 13px 14px;
  border-radius: 13px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.pay-tile:hover {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
}

.pay-tile.on {
  border-color: var(--accent);
  background: var(--orsoft);
}

.pay-tile .pay-logo {
  display: grid;
  place-items: center;
  width: 34px;
  height: 26px;
  border-radius: 6px;
  background: var(--card);
  border: 1px solid var(--line);
}

/* Review sheet: the same surfaces as the rest of checkout. */
.review-sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 101;
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  overflow: hidden;
  border-radius: 20px 20px 0 0;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
}

.review-head {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 10px 18px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--card);
  border-radius: 20px 20px 0 0;
}

.review-grip {
  width: 40px;
  height: 4px;
  margin: 0 auto 10px;
  border-radius: 999px;
  background: var(--line);
}

.review-select {
  width: 100%;
  padding: 11px 12px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-size: 15px;
  font-weight: 650;
  outline: none;
}

.review-select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16);
}

.pack-chip {
  display: inline-flex;
  padding: 4px 9px;
  border-radius: 8px;
  background: var(--orsoft);
  color: var(--accent);
  font-size: 12.5px;
  font-weight: 750;
}

.link-danger {
  border: 0;
  background: transparent;
  color: #b91c1c;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}

.qty {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.qty-btn {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-size: 15px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
}

.qty-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.review-foot {
  padding: 14px 18px calc(14px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
  background: var(--card);
}

/* Custom picker: our own list instead of the operating system's grey menu. */
.pick {
  position: relative;
}

.pick-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-size: 15px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.pick-btn:hover {
  border-color: var(--accent);
}

.pick-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  z-index: 40;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
  box-shadow: 0 18px 40px rgba(23, 19, 15, 0.16);
}

.pick-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 13px 14px;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  color: var(--ink);
  font-size: 15px;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}

.pick-item:last-child {
  border-bottom: 0;
}

.pick-item:hover {
  background: var(--orsoft);
}

.pick-item.on {
  color: var(--accent);
  font-weight: 750;
}

/* The delivery-point menu can be long; keep it inside a phone-sized sheet. */
.pick-menu-scroll {
  max-height: 340px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* Teleported delivery-point menu: it must not be clipped by the delivery card. */
.loc-panel {
  position: fixed;
  z-index: 300;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  box-shadow: 0 24px 60px rgba(20, 17, 16, 0.22);
}

@media (max-width: 639px) {
  .loc-panel {
    left: 12px;
    right: 12px;
    bottom: 12px;
    max-height: 70vh !important;
    border-radius: 18px;
  }
}

.loc-search {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
}

.loc-search-icon {
  width: 16px;
  height: 16px;
  flex: none;
  color: var(--mute);
}

.loc-search-input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
}

.loc-search-input::placeholder {
  color: var(--mute);
  font-weight: 500;
}

.loc-search-clear {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: var(--bg);
  color: var(--mute);
  cursor: pointer;
}

.loc-list {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 6px;
}

.loc-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.loc-item:hover {
  background: var(--bg);
}

.loc-item.on {
  background: var(--orsoft);
}

.loc-empty {
  margin: 0;
  padding: 14px 10px;
  color: var(--mute);
  font-size: 12.5px;
  text-align: center;
}

.loc-other {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  margin-top: 4px;
  padding: 12px 10px 10px;
  border: 0;
  border-top: 1px dashed var(--line);
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.loc-other:hover {
  background: var(--bg);
}

.loc-other-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 9px;
  background: var(--orsoft);
  color: var(--accent);
}


/* ===== Cart / checkout redesign ===== */
.cart-app-shell { background-color: #fdf6ef; background-image: radial-gradient(rgba(105,72,38,.13) 1px, transparent 1px); background-size: 22px 22px; color: #17110c; }
.cart-appbar { position: sticky; top: 0; z-index: 55; padding: 12px max(16px, calc((100% - 1180px) / 2 + 16px)) 7px; background: color-mix(in srgb, #fdf6ef 92%, transparent); backdrop-filter: blur(14px); }
.cart-appbar-inner { display: flex; align-items: center; gap: 13px; max-width: 1180px; margin: 0 auto; border-radius: 21px; background: #17110c; padding: 10px 12px; color: #fff; box-shadow: 0 10px 26px rgba(35,22,10,.15); }
.cart-app-icon { display: grid; place-items: center; flex: none; width: 42px; height: 42px; border: 1px solid rgba(255,255,255,.1); border-radius: 999px; background: #2b211a; color: #fff; cursor: pointer; }
.cart-app-title { min-width: 0; flex: none; max-width: 170px; line-height: 1.08; }
.cart-app-title b { display: block; overflow: hidden; color: #fff; font-size: 17px; font-weight: 900; letter-spacing: -.025em; text-overflow: ellipsis; white-space: nowrap; }
.cart-app-title small { display: block; margin-top: 3px; color: #b1a294; font-size: 11px; font-weight: 700; }
.cart-steps { display: flex; align-items: center; justify-content: center; gap: 10px; flex: 1; min-width: 0; }
.cart-step { display: inline-flex; align-items: center; gap: 7px; color: #b3a395; font-size: 10px; font-weight: 900; letter-spacing: .08em; white-space: nowrap; }
.cart-step i { display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid rgba(255,255,255,.22); border-radius: 999px; font-size: 11px; font-style: normal; font-weight: 900; }
.cart-step.is-current { color: #fff; }
.cart-step.is-current i { background: #fff; border-color: #fff; color: #17110c; }
.cart-step.is-done { color: #f26a2e; }
.cart-step.is-done i { background: #f26a2e; border-color: #f26a2e; color: #17110c; }
.cart-step.is-muted { color: #665b50; }
.cart-step-line { width: 32px; height: 1px; background: rgba(255,255,255,.18); }
.cart-step-line.is-done { background: #f26a2e; }
.cart-app-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.cart-review-btn { display: inline-flex; align-items: center; gap: 5px; border: 1px solid rgba(255,255,255,.16); border-radius: 999px; background: rgba(255,255,255,.07); padding: 9px 12px; color: #fff; font: inherit; font-size: 9px; font-weight: 800; cursor: pointer; }
.cart-avatar { display: grid; place-items: center; width: 40px; height: 40px; overflow: hidden; border-radius: 999px; background: #f26a2e; color: #17110c; font-size: 13px; font-weight: 900; text-decoration: none; }
.cart-avatar img { width: 100%; height: 100%; object-fit: cover; }
.cart-app-shell :deep(.max-w-\[1200px\]) { max-width: 1180px !important; }
.cart-step-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; margin: 18px 0 18px; }
.cart-step-heading h1 { margin: 0; color: #17110c; font-size: clamp(38px, 4.5vw, 55px); line-height: .88; font-weight: 900; letter-spacing: -.065em; }
.cart-step-heading h1 em { color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; letter-spacing: -.05em; }
.cart-step-heading p { margin: 10px 0 0; color: #817264; font-size: 11px; font-weight: 600; }
.cart-edit-btn { flex: none; border: 1px solid #e4d8ca; border-radius: 999px; background: #fffdf9; padding: 9px 16px; color: #3e3329; font: inherit; font-size: 10px; font-weight: 900; cursor: pointer; }
.cart-checkout-heading { margin-top: 0 !important; }
.cart-app-shell .vendor-card { border: 1px solid #e8ded2 !important; border-radius: 19px !important; background: #fffdf9 !important; box-shadow: 0 7px 19px rgba(50,30,12,.045) !important; }
.cart-app-shell .card-head { background: #fffdf9; border-bottom-color: #eee4d8 !important; }
.cart-app-shell .card-title { font-size: 16px !important; font-weight: 900 !important; color: #17110c !important; letter-spacing: -.03em; }
.cart-app-shell .total-label { color: #8f7f70; font-size: 8px !important; font-weight: 900 !important; letter-spacing: .14em; text-transform: uppercase; }
.cart-app-shell .total-value { color: #17110c; font-size: 34px !important; font-weight: 900 !important; letter-spacing: -.055em; }
.cart-app-shell .total-note { color: #8c7d6f; font-size: 9px !important; }
.cart-app-shell .pay-btn { background: #f26a2e !important; border-radius: 11px !important; font-size: 12px !important; font-weight: 900 !important; color: #fff !important; }
.cart-app-shell .fee-note { color: #857668; font-size: 10px !important; line-height: 1.5; }
.cart-mobile-bar { background: #fffdf9 !important; border: 1px solid #e8ded2 !important; color: #17110c !important; box-shadow: 0 12px 28px rgba(40,25,12,.14) !important; }
.cart-mobile-bar p, .cart-mobile-bar h3 { color: #17110c !important; }
.cart-mobile-bar > div:first-child p { color: #8b7c6e !important; font-size: 8px !important; letter-spacing: .12em; }
.cart-mobile-bar h3 { font-size: 20px !important; font-weight: 900 !important; }
.cart-mobile-bar button { background: #f26a2e !important; color: #fff !important; border: 0 !important; border-radius: 11px !important; font-weight: 900 !important; }
@media (max-width: 1023px) {
  .cart-appbar { padding: 10px 12px 5px; }
  .cart-appbar-inner { flex-wrap: wrap; gap: 8px 10px; border-radius: 19px; padding: 9px 10px; }
  .cart-app-icon { width: 38px; height: 38px; }
  .cart-app-title { flex: 1; max-width: none; }
  .cart-app-title b { font-size: 17px; }
  .cart-steps { order: 4; flex-basis: 100%; justify-content: flex-start; gap: 8px; padding: 4px 4px 3px; }
  .cart-step-line { width: 32px; }
  .cart-app-shell :deep(.max-w-\[1200px\]) { max-width: 100% !important; }
  .cart-step-heading { margin: 14px 0 14px; }
  .cart-step-heading h1 { font-size: 41px; }
  .cart-checkout-heading { margin-top: 0 !important; }
}
@media (max-width: 640px) {
  .cart-appbar { padding: 9px 10px 4px; }
  .cart-app-shell .cart-step-heading h1 { font-size: 39px; }
  .cart-step-heading p { font-size: 10px; }
  .cart-edit-btn { padding: 8px 12px; font-size: 9px; }
}


/* Mobile layout: order card → group banner → summary */
.cart-sidebar { position: sticky; top: 76px; align-self: flex-start; }
.cart-sidebar .sticky { position: static; }
@media (max-width: 1023px) {
  .cart-sidebar { width: 100% !important; position: static; align-self: stretch; }
  .cart-sidebar > div { display: flex; flex-direction: column; gap: 18px; }
  .cart-sidebar .sticky { position: static !important; }
  .cart-sidebar > div > .relative.overflow-hidden.bg-gray-900 { order: 1; margin-bottom: 0; }
  .cart-sidebar > div > .card-head { order: 2; }
}
@media (min-width: 1024px) {
  .cart-sidebar { width: 300px !important; }
}


@media (max-width: 1023px) {
  .cart-sidebar > div > .cart-group-banner { order: 1; margin-bottom: 0; }
  .cart-sidebar > div > .cart-summary-card { order: 2; }
}


@media (max-width: 1023px) {
  /* One primary action only on phones: the sticky basket bar owns it. */
  .cart-sidebar .pay-btn,
  .cart-sidebar .cart-waiting-action { display: none !important; }
}


/* Dotted summary leaders: tappable, readable, editorial */
.cart-summary-card > div.px-6.py-5 > div.flex.justify-between { position: relative; padding: 3px 0; color: #6f6255 !important; font-size: 15px !important; font-weight: 700 !important; }
.cart-summary-card > div.px-6.py-5 > div.flex.justify-between::before { content: ''; position: absolute; left: 0; right: 0; bottom: 6px; border-bottom: 2px dotted #d8c9ba; z-index: 0; }
.cart-summary-card > div.px-6.py-5 > div.flex.justify-between > span { position: relative; z-index: 1; background: #fffdf9; padding-right: 9px; }
.cart-summary-card > div.px-6.py-5 > div.flex.justify-between > span:last-child { padding: 0 0 0 9px; color: #17110c; font-size: 17px; font-weight: 900; }
@media (max-width: 1023px) {
  .cart-summary-card > div.px-6.py-5 > div.flex.justify-between { font-size: 15px !important; }
  .cart-summary-card > div.px-6.py-5 > div.flex.justify-between > span:last-child { font-size: 16px; }
}


.cart-root { background-color: #fdf6ef; background-image: radial-gradient(rgba(105,72,38,.13) 1px, transparent 1px); background-size: 22px 22px; }
.cart-empty-shell { background: transparent !important; }


@media (max-width: 1023px) {
  /* The sticky bar carries the amount on phones; keep the summary card free of a second total. */
  .cart-sidebar .total-row { display: none !important; }
}
</style>
