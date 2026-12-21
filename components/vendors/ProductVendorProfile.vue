<template>
  <!--
    Theme tokens: storefrontTheme is chosen in the vendor's designer and skins the shop without
    touching the products inside it. The accent overrides brandColor when both are set, because a
    vendor who picked 'Pharmacy clean' should get teal cards, not their old orange.
  -->
  <div
    class="vendor-profile-page min-h-screen w-full max-w-full overflow-x-hidden bg-white"
    v-if="vendor"
    :style="themeStyle"
    :data-theme="vendor.storefrontTheme?.preset || 'default'"
  >
    <!-- Collapsed Sticky Header (appears on scroll) -->
    <header 
      class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-b border-gray-100 transition-all duration-500"
      :class="scrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'"
    >
      <div class="max-w-[1400px] mx-auto flex items-center justify-between px-4 md:px-4 py-3">
        <div class="flex items-center gap-3">
          <button @click="handleBack()" class="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-50 hover:bg-gray-100 transition-all">
            <ArrowLeft class="w-4 h-4 text-gray-900" />
          </button>
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg overflow-hidden border border-gray-50 bg-white shrink-0">
              <video v-if="vendor.logo && vendor.logo.match(/\\.(mp4|webm|ogg|mov)$/i)" :src="vendor.logo" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
              <img v-else :src="vendor.logo || '/placeholder-store.jpg'" class="w-full h-full object-cover" />
            </div>
            <h2 class="text-sm font-medium text-gray-900 tracking-tight truncate max-w-[160px] md:max-w-none">{{ toTitleCase(vendor.storeName) }}</h2>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button 
            @click="toggleFavoriteVendor"
            class="w-9 h-9 rounded-xl flex items-center justify-center transition-all border"
            :class="isFavorited ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-gray-50 border-gray-100 text-gray-400'"
          >
            <Heart class="w-4 h-4" :class="{ 'fill-rose-500': isFavorited }" />
          </button>
          <button 
            v-if="globalItemCount > 0"
            @click="showGlobalCartModal = true"
            class="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl transition-all border bg-gray-50 border-gray-100 text-gray-900 relative"
          >
            <ShoppingCart class="w-4 h-4" />
            <div class="absolute -top-1 -right-1 w-4 h-4 bg-parentPrimary text-white border border-white rounded-full flex items-center justify-center">
              <span class="text-[8px] font-bold">{{ globalItemCount }}</span>
            </div>
          </button>
          <button 
            v-if="cart.getVendorStats(vendor._id).itemCount > 0"
            @click="showMobileCartDrawer = true" 
            class="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium transition-all shadow-sm border border-gray-50"
          >
            <ShoppingBag class="w-3.5 h-3.5" />
            <span class="bg-parentPrimary px-1.5 py-0.5 rounded-md text-[10px]">{{ cart.getVendorStats(vendor._id).itemCount }}</span>
          </button>
          <NuxtLink to="/cart" class="hidden lg:flex w-9 h-9 rounded-xl bg-gray-50 items-center justify-center border border-gray-50 hover:bg-gray-100 transition-all relative">
            <ShoppingCart class="w-4 h-4 text-gray-900" />
            <div v-if="globalItemCount > 0" class="absolute -top-1 -right-1 w-4 h-4 bg-parentPrimary text-white border border-white rounded-full flex items-center justify-center">
              <span class="text-[8px] font-bold">{{ globalItemCount }}</span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </header>

    <div class="animate-fade-in pb-32 lg:pb-8 bg-white vendor-shell">
      <!-- ============================================ -->
      <!-- HERO: crisp white-first header card & store identity -->
      <!-- ============================================ -->
      <section class="hero">
        <!-- Top action bar sits cleanly on white for guaranteed icon contrast -->
        <div class="hero-topbar">
          <button type="button" class="hero-nav-btn" aria-label="Back" @click="handleBack()">
            <ArrowLeft class="w-4 h-4" aria-hidden="true" />
            <span class="hidden sm:inline">Back</span>
          </button>

          <div class="hero-actions-right">
            <button type="button" class="hero-btn" aria-label="Cart" @click="showGlobalCartModal = true">
              <ShoppingCart class="w-4 h-4" aria-hidden="true" />
              <span v-if="globalItemCount > 0" class="hero-badge">{{ globalItemCount }}</span>
            </button>
            <button type="button" class="hero-btn" aria-label="Share" @click="isShareModalOpen = true">
              <Share2 class="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="hero-btn"
              :aria-pressed="isFavorited"
              aria-label="Save store"
              @click="toggleFavoriteVendor"
            >
              <Heart class="w-4 h-4" :class="{ saved: isFavorited }" aria-hidden="true" />
            </button>
            <button type="button" class="hero-btn" aria-label="Store information" @click="showStoreInfo = true">
              <Info class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- Clean white showcase card with optional compact framed banner -->
        <div class="hero-card">
          <div
            v-if="vendor.coverVideo || vendor.video || vendor.banner || vendor.image || (vendor.logo && vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i))"
            class="hero-media"
          >
            <video
              v-if="vendor.coverVideo || vendor.video || (vendor.banner && vendor.banner.match(/\.(mp4|webm|ogg|mov)$/i)) || (vendor.logo && vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i))"
              :src="vendor.coverVideo || vendor.video || vendor.banner || vendor.logo"
              class="hero-img"
              autoplay
              loop
              muted
              playsinline
            />
            <img
              v-else
              :src="vendor.banner || vendor.image"
              class="hero-img"
              alt=""
            />
            <div class="hero-scrim" aria-hidden="true"></div>
            <div v-if="!vendor.isOpen && route.query.schedule !== 'true'" class="hero-dim" aria-hidden="true"></div>
          </div>
          <div v-else class="hero-ribbon" aria-hidden="true"></div>

          <div
            class="hero-body"
            :class="{
              'has-banner': Boolean(
                vendor.coverVideo ||
                  vendor.video ||
                  vendor.banner ||
                  vendor.image ||
                  (vendor.logo && vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i))
              )
            }"
          >
            <div class="id-row">
              <div class="logo">
                <video v-if="vendor.logo && vendor.logo.match(/\.(mp4|webm|ogg|mov)$/i)" :src="vendor.logo" class="logo-img" autoplay loop muted playsinline />
                <img v-else :src="vendor.logo || '/placeholder-store.jpg'" class="logo-img" alt="" />
              </div>

              <div class="id-main">
                <div class="name-line">
                  <h1 class="shop-name">{{ vendorName.main }}<template v-if="vendorName.accent"> <em>{{ vendorName.accent }}</em></template></h1>
                  <span v-if="vendor.preOrderOnly" class="shop-tag">Pre-order only</span>
                </div>

                <div class="meta">
                  <span v-if="vendor.isInsideCampus" class="shop-tag on-campus">On campus</span>
                  <span class="state" :class="vendor.isOpen !== false ? 'open' : 'shut'">
                    <span class="dot" aria-hidden="true"></span>
                    {{ vendor.isOpen !== false ? 'Open now' : 'Closed now' }}
                  </span>

                  <template v-if="(vendor.totalRatings || 0) > 0">
                    <button type="button" class="meta-link" @click="showReviewsModal = true">
                      <Star class="w-3.5 h-3.5" aria-hidden="true" />
                      {{ Number(vendor.rating).toFixed(1) }}
                      <span class="count">({{ vendor.totalRatings }})</span>
                    </button>
                  </template>
                  <span v-else class="meta-plain">New here</span>

                  <span v-if="vendor.preparationTime > 0" class="meta-plain">
                    <Clock class="w-3.5 h-3.5" aria-hidden="true" />
                    {{ vendor.preparationTime }} min
                  </span>
                  <span v-if="lowestProductPrice > 0" class="meta-plain">From ₦{{ lowestProductPrice.toLocaleString() }}</span>
                </div>
              </div>
            </div>

            <div class="shop-actions">
              <button
                type="button"
                class="shop-btn"
                :class="{ on: isGroupOrderActiveForThisVendor }"
                @click="handleStartGroupOrder"
              >
                <Users class="w-4 h-4" aria-hidden="true" />
                {{ isGroupOrderActiveForThisVendor ? `Group ${activeCode}` : 'Group order' }}
              </button>

              <button v-if="isPharmacy" type="button" class="shop-btn pharmacist" @click="showPharmacistChat = true">
                <MessageCircle class="w-4 h-4" aria-hidden="true" />
                Ask a pharmacist
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ============================================ -->
      <!-- PROMO BANNERS (Horizontal Scroll)            -->
      <!-- ============================================ -->
      <div v-if="activeBanners.length" class="max-w-[1400px] mx-auto px-4 md:px-4 mt-6">
        <div class="flex w-full min-w-0 gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
          <div 
            v-for="(banner, idx) in activeBanners" 
            :key="idx"
            class="flex-shrink-0 w-[85%] md:w-[400px] h-[140px] rounded-2xl overflow-hidden relative snap-start group cursor-pointer active:scale-[0.98] transition-transform"
            @click="handleBannerClick(banner)"
          >
            <img :src="banner.image" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div class="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/20 to-transparent flex flex-col justify-end p-4">
              <span class="absolute top-3 right-3 px-2 py-0.5 bg-parentPrimary text-white rounded-md text-[9px] font-medium shadow-sm">Offer</span>
              <h3 class="text-sm font-medium text-white tracking-tight leading-tight">{{ toTitleCase(banner.title) }}</h3>
              <p class="text-sm font-bold text-white/70 mt-0.5 truncate">{{ banner.description }}</p>
              
              <div v-if="banner.endAt" class="flex items-center gap-1 mt-1.5">
                <Clock class="w-3 h-3 text-amber-400" />
                <span class="text-[10px] font-bold text-amber-400">{{ formatCountdown(banner.endAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pre-Order Batch Banner -->
      <div v-if="activeBatch" class="max-w-[1400px] mx-auto px-4 md:px-4 mt-6">
        <div class="bg-gray-900 rounded-2xl p-5 md:p-4 relative overflow-hidden group shadow-sm border border-gray-50">
          <div class="absolute -right-10 -top-10 w-40 h-40 bg-parentPrimary/20 rounded-full blur-[80px]"></div>
          <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-3">
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-xl bg-parentPrimary text-white flex items-center justify-center shadow-sm border border-gray-50">
                  <Calendar class="w-4 h-4" />
                </div>
                <h3 class="text-sm font-medium text-white tracking-wider">{{ activeBatch.windowName }}</h3>
              </div>
              <div class="flex flex-wrap gap-4 text-sm">
                <div>
                  <p class="text-white/40 font-medium mb-0.5">Accepting until</p>
                  <p class="font-medium text-parentPrimary">{{ new Date(activeBatch.deadline).toLocaleString() }}</p>
                </div>
                <div>
                  <p class="text-white/40 font-medium mb-0.5">Delivery on</p>
                  <p class="font-medium text-emerald-400">{{ new Date(activeBatch.deliveryDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) }}</p>
                </div>
              </div>
            </div>
            <span class="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-xl text-[10px] font-medium border border-emerald-500/20 self-start md:self-center">Live &amp; Open</span>
          </div>
        </div>
      </div>

      <!-- ============================================ -->
      <!-- STICKY CATEGORY PILLS                        -->
      <!-- ============================================ -->
      <div 
        class="cat-bar"
        :class="[scrolled ? 'top-[57px] is-stuck' : 'top-0']"
      >
        <div class="cat-bar-inner">
          <div class="max-w-[1400px] mx-auto px-4 md:px-4 py-3 flex flex-col md:flex-row items-center gap-3">
            <!-- Search Bar -->
            <div class="relative w-full md:w-1/2 lg:max-w-md">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search class="h-4 w-4 text-gray-500" aria-hidden="true" />
              </div>
              <input 
                v-model="searchQuery"
                type="text" 
                :placeholder="`Search ${vendor?.storeName || 'Store'}...`"
                class="cat-search"
              />
              <button
                v-if="searchQuery"
                type="button"
                aria-label="Clear search"
                @click="searchQuery = ''"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-700"
              >
                <X class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <!-- Category Tabs (Chowdeck Style) -->
            <div class="flex-1 w-full overflow-x-auto scrollbar-hide flex items-center gap-2 pb-0.5">
              <button 
                @click="scrollToCategory('')"
                class="cat-chip"
                :class="{ on: !activeCategory }"
              >
                All
              </button>
              <button 
                v-if="packs.length > 0 && !isMiniMart"
                @click="scrollToCategory('combos-promos')"
                class="cat-chip"
                :class="{ on: activeCategory === 'combos-promos' }"
              >
                Combos
              </button>
              <template v-for="cat in categories" :key="cat">
                <button
                  v-if="groupedProducts[cat] && groupedProducts[cat].length > 0"
                  @click="scrollToCategory(cat)"
                  class="cat-chip"
                  :class="{ on: activeCategory === cat }"
                >
                  {{ toTitleCase(cat) }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- ============================================ -->
      <!-- MAIN CONTENT AREA                            -->
      <!-- ============================================ -->
      <div class="max-w-[1400px] mx-auto px-4 md:px-4 mt-6">
        
        <!-- LOADING SPINNER -->
        <div v-if="menuLoading" class="flex flex-col items-center justify-center py-24 min-h-[300px]">
          <div class="w-12 h-12 border-4 border-parentPrimary/20 border-t-parentPrimary rounded-full animate-spin mb-4"></div>
          <p class="text-sm font-medium text-gray-500">Loading menu...</p>
        </div>
        
        <template v-else>
        <!-- TOP PICKS FOR MINI-MART -->
        <div v-if="isMiniMart && topPicks.length > 0" class="mb-10">
          <div class="flex items-center gap-3 mb-5">
            <h2 class="text-lg font-bold text-gray-900 tracking-tight">Top Picks</h2>
            <div class="h-px bg-gray-100 flex-1"></div>
            <span class="text-[10px] uppercase font-bold text-parentPrimary tracking-wider bg-parentPrimary/10 px-2 py-0.5 rounded-full">Popular</span>
          </div>
          <div class="flex w-full min-w-0 overflow-x-auto gap-4 pb-4 scrollbar-hide snap-x">
            <div 
              v-for="product in topPicks" 
              :key="'top-' + product._id"
              @click="openProductModal(product)"
              class="w-[140px] md:w-[160px] shrink-0 snap-start bg-white rounded-2xl border border-gray-50 p-3 hover:border-parentPrimary/30 hover:shadow-sm border border-gray-50 transition-all cursor-pointer relative"
            >
              <div class="w-full aspect-square rounded-xl bg-gray-50 mb-3 overflow-hidden">
                <img :src="getMediaItems(product)[0]?.url || '/placeholder-store.jpg'" class="w-full h-full object-cover" />
              </div>
              <h3 class="text-sm font-medium text-gray-900 leading-tight truncate mb-1">{{ product.name }}</h3>
              <p class="text-sm font-bold text-gray-900 mb-2">₦{{ (product.discountPrice || product.pricePerPortion || product.price || 0).toLocaleString() }}</p>
              
              <div v-if="getProductCount(product._id) > 0" class="absolute bottom-3 right-3 flex items-center gap-1.5 bg-gray-100 rounded-xl px-1 py-1 h-8 shadow-sm">
                <button @click.stop="removeFromCart(product)" class="w-6 h-6 flex items-center justify-center rounded-lg bg-white shadow-sm hover:bg-gray-50 active:scale-95 transition-all text-gray-700">
                  <Minus class="w-3 h-3" />
                </button>
                <span class="text-[10px] font-bold w-3 text-center text-gray-900">{{ getProductCount(product._id) }}</span>
                <button @click.stop="quickAddToCart(product)" class="w-6 h-6 flex items-center justify-center rounded-lg bg-parentPrimary shadow-sm hover:brightness-110 active:scale-95 transition-all text-white">
                  <Plus class="w-3 h-3" />
                </button>
              </div>
              <button 
                v-else-if="!isProductOutOfStock(product)"
                @click.stop="handleListAdd(product)"
                class="absolute bottom-3 right-3 w-7 h-7 rounded-full bg-gray-900 text-white flex items-center justify-center hover:bg-parentPrimary transition-colors shadow-sm"
              >
                <Plus class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div class="flex flex-col lg:flex-row gap-8">
          
          <!-- Products Column -->
          <div class="flex-1 space-y-10">
            <!-- Bundles / Packs for Restaurant Layout -->
            <section id="combos-promos" class="scroll-mt-32" v-if="packs.length > 0">
              <div class="mb-5 flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2.5">
                  <span class="h-6 w-1.5 rounded-full bg-parentPrimary"></span>
                  <h2 class="text-xl font-black tracking-tight text-gray-900">Combos &amp; Promos</h2>
                </div>
                <div class="h-px flex-1 bg-gray-100"></div>
                <!-- Desktop Scroll Navigation Arrows -->
                <div class="hidden md:flex items-center gap-1.5">
                  <button 
                    @click="scrollCombos('left')"
                    class="w-8 h-8 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 flex items-center justify-center shadow-xs transition-all active:scale-95 hover:border-gray-300"
                    title="Scroll left"
                    aria-label="Scroll left"
                  >
                    <ChevronLeft class="w-4 h-4" />
                  </button>
                  <button 
                    @click="scrollCombos('right')"
                    class="w-8 h-8 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 flex items-center justify-center shadow-xs transition-all active:scale-95 hover:border-gray-300"
                    title="Scroll right"
                    aria-label="Scroll right"
                  >
                    <ChevronRight class="w-4 h-4" />
                  </button>
                </div>
                <span class="inline-flex items-center rounded-full border border-gray-100 bg-white px-3 py-1 text-xs font-bold text-gray-500 shadow-xs">{{ packs.length }} {{ packs.length === 1 ? 'combo' : 'combos' }}</span>
              </div>
              <div 
                ref="combosScrollContainer"
                class="flex gap-4 overflow-x-auto pb-4 snap-x scroll-smooth select-none custom-desktop-scrollbar cursor-grab active:cursor-grabbing"
                @wheel.passive="handleCombosWheel"
                @mousedown="startCombosDrag"
                @mouseleave="stopCombosDrag"
                @mouseup="stopCombosDrag"
                @mousemove="doCombosDrag"
              >
                <div 
                  v-for="pack in packs" 
                  :key="pack._id"
                  @click="openProductModal(pack)"
                  class="group relative flex w-[300px] md:w-[352px] max-w-[86vw] shrink-0 snap-start cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-parentPrimary/30 hover:shadow-[0_16px_40px_rgba(15,23,42,0.12)]"
                  :class="{ 'opacity-60 grayscale pointer-events-none': isProductOutOfStock(pack) }"
                >
                  <!-- Combo image: pack image first, then component image, then store logo -->
                  <div class="relative h-40 md:h-44 shrink-0 overflow-hidden bg-gray-100">
                    <video
                      v-if="getMediaItems(pack)[0]?.type === 'video'"
                      :src="getMediaItems(pack)[0]?.url"
                      class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      autoplay
                      loop
                      muted
                      playsinline
                    ></video>
                    <img
                      v-else-if="getMediaItems(pack)[0]?.url"
                      :src="getMediaItems(pack)[0]?.url"
                      :alt="pack.name"
                      class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div v-else class="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50">
                      <Package class="h-12 w-12 text-orange-300" />
                    </div>
                    <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent"></div>
                    <div class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-gray-900 shadow-sm backdrop-blur-sm">
                      <Package class="h-3 w-3 text-parentPrimary" /> Combo
                    </div>
                    <div v-if="pack.isPrepaidByPlatform" class="absolute right-3 top-3 rounded-full bg-indigo-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-sm">
                      Promo
                    </div>
                  </div>
                  <div class="flex flex-1 flex-col p-4">
                    <h4 class="line-clamp-2 text-[17px] font-black leading-snug tracking-tight text-gray-900">{{ pack.name }}</h4>
                    <p class="mt-1.5 line-clamp-3 min-h-[3.75rem] text-[13px] font-medium leading-relaxed text-gray-600">{{ pack.description || 'Bundle items' }}</p>
                    <div class="mt-auto flex items-end justify-between gap-3 border-t border-dashed border-gray-100 pt-4">
                      <div>
                        <p class="text-[9px] font-black uppercase tracking-[0.16em] text-gray-400">Combo price</p>
                        <p class="mt-0.5 text-xl font-black tracking-tight text-gray-900">₦{{ (pack.bundlePrice || pack.price || 0).toLocaleString() }}</p>
                      </div>
                      <span v-if="isProductOutOfStock(pack)" class="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-500">Out of stock</span>
                      <span v-else-if="pack.trackStock && pack.stockQuantity <= 5" class="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-600">{{ pack.stockQuantity }} left</span>
                      <button
                        v-else
                        type="button"
                        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white shadow-sm transition-all group-hover:bg-parentPrimary group-hover:scale-105"
                        aria-label="Customize combo"
                        @click.stop="openProductModal(pack)"
                      >
                        <Plus class="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <template v-for="cat in categories" :key="cat">
              <section 
                v-if="groupedProducts[cat] && groupedProducts[cat].length > 0"
                :id="cat.toLowerCase().replace(/\s+/g, '-')"
                class="scroll-mt-32"
              >
              <!-- Category Header -->
              <div class="cat-head">
                <h2 class="cat-title">{{ toTitleCase(cat) }} <em>menu.</em></h2>
                <span class="cat-count">{{ groupedProducts[cat]?.length || 0 }} items</span>
              </div>

              <!-- MOBILE: Horizontal List Cards -->
              <div class="hidden space-y-3">
                <div 
                  v-for="product in (isMiniMart && !expandedCategories[cat] ? groupedProducts[cat].slice(0, 10) : groupedProducts[cat])" 
                  :key="product._id"
                  @click="openProductModal(product)"
                  class="group flex items-center gap-3 p-2.5 bg-white rounded-2xl border border-gray-50 hover:border-parentPrimary/20 hover:shadow-sm transition-all cursor-pointer active:scale-[0.98]"
                  :class="{ 'opacity-60 grayscale': isProductOutOfStock(product) }"
                >
                  <!-- Square Image / Mini Carousel -->
                  <div class="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 shrink-0 relative" @click.stop="getMediaItems(product).length ? openLightbox(getMediaItems(product), 0) : null">
                    <video v-if="getMediaItems(product)[0]?.type === 'video'" :src="getMediaItems(product)[0]?.url" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                    <img v-else :src="getMediaItems(product)[0]?.url || (isFoodVendor ? '/placeholder-food.jpg' : '/placeholder-store.jpg')" class="w-full h-full object-cover" />
                    <!-- Play icon if it's a video -->
                    <div v-if="getMediaItems(product)[0]?.type === 'video'" class="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                      <Play class="w-6 h-6 text-white" fill="currentColor" />
                    </div>
                    <!-- Indicator for multiple media -->
                    <div v-if="getMediaItems(product).length > 1" class="absolute bottom-1 right-1 bg-black/50 text-white rounded px-1 flex items-center justify-center text-[8px] font-bold">
                      +{{ getMediaItems(product).length - 1 }}
                    </div>
                    
                    <div v-if="getProductCount(product._id) > 0" class="absolute top-1 right-1 bg-parentPrimary text-white w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-medium shadow-sm">
                      {{ getProductCount(product._id) }}
                    </div>
                  </div>
                  <!-- Info -->
                  <div class="flex-1 min-w-0 py-0.5">
                    <div class="flex items-center gap-2 mb-0.5">
                      <h3 class="text-sm font-medium text-gray-900 tracking-tight leading-tight truncate">{{ product.name }}</h3>
                      <span v-if="product.isPrepaidByPlatform" class="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded text-[9px] font-bold uppercase tracking-wider shrink-0">Promo</span>
                    </div>
                    <p class="text-[11px] text-gray-400 font-medium line-clamp-1 mt-0.5 leading-relaxed">{{ product.description || defaultProductDescription }}</p>
                    <div class="flex items-center justify-between mt-2">
                      <div>
                        <span v-if="product.discountPrice" class="text-[10px] text-gray-300 line-through mr-1">₦{{ (product.pricePerPortion || product.price || 0).toLocaleString() }}</span>
                        <span class="text-sm font-medium text-gray-900">₦{{ (product.discountPrice || product.pricePerPortion || product.price || 0).toLocaleString() }}</span>
                        <span v-if="product.portionUnit" class="text-[10px] text-gray-500 ml-1">per {{ product.portionUnit }}</span>
                      </div>
                    </div>
                  </div>
                  <!-- Out of Stock / Add Button -->
                  <div v-if="isProductOutOfStock(product)" class="flex flex-col items-center gap-1 shrink-0">
                    <button 
                      @click.stop="notifyRestock(product._id)"
                      class="w-8 h-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-amber-100 hover:text-amber-600 transition-colors shadow-sm"
                      title="Notify when restocked"
                    >
                      <Bell class="w-3.5 h-3.5" />
                    </button>
                    <span class="text-[8px] font-bold text-red-500 uppercase tracking-wider">Out of stock</span>
                  </div>
                  <div v-if="getProductCount(product._id) > 0" class="flex items-center justify-between w-[88px] bg-gray-100 rounded-xl px-1.5 py-1 h-10 shrink-0">
                    <button @click.stop="removeFromCart(product)" class="w-7 h-7 flex items-center justify-center rounded-lg bg-white shadow-sm hover:bg-gray-50 text-gray-700 active:scale-95 transition-transform">
                      <Minus class="w-3 h-3" />
                    </button>
                    <span class="text-[13px] font-bold text-gray-900">{{ getProductCount(product._id) }}</span>
                    <button @click.stop="quickAddToCart(product)" class="w-7 h-7 flex items-center justify-center rounded-lg bg-parentPrimary shadow-sm hover:brightness-110 text-white active:scale-95 transition-transform">
                      <Plus class="w-3 h-3" />
                    </button>
                  </div>
                  <button 
                    v-else-if="!isProductOutOfStock(product)"
                    @click.stop="handleListAdd(product)"
                    class="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center hover:bg-parentPrimary active:scale-90 transition-all shadow-sm border border-gray-50 shrink-0"
                  >
                    <Plus class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- DESKTOP: Grid Cards -->
              <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                <div 
                  v-for="product in (isMiniMart && !expandedCategories[cat] ? groupedProducts[cat].slice(0, 10) : groupedProducts[cat])" 
                  :key="product._id"
                  @click="openProductModal(product)"
                  class="pcard"
                  :class="{ 'opacity-60 grayscale pcard-out': isProductOutOfStock(product) }"
                >
                  <!-- Promo Badge -->
                  <div v-if="product.isPrepaidByPlatform" class="absolute top-3 left-3 z-20 px-2 py-1 bg-indigo-500 text-white border-indigo-600 rounded shadow text-[10px] font-bold uppercase tracking-wider">Promo</div>
                  
                  <!-- Media Carousel (compact & proportional height) -->
                  <div class="pcard-media">
                    <MediaCarousel 
                      :media-items="getMediaItems(product)" 
                      :default-placeholder="isFoodVendor ? '/placeholder-food.jpg' : '/placeholder-store.jpg'"
                      aspect-ratio="h-44 sm:h-48 w-full"
                      :show-arrows="true"
                      :hover-scale="true"
                      @click-media="(idx) => openLightbox(getMediaItems(product), idx)"
                    >
                      <template #overlay="{ item }">
                        <!-- Item Count overlay -->
                        <div v-if="getProductCount(product._id) > 0" class="absolute top-3 right-3 flex items-center gap-1.5 bg-parentPrimary text-white px-2.5 py-1 rounded-lg text-sm font-medium shadow-sm border border-gray-50 z-20">
                          <ShoppingBag class="w-3 h-3" />
                          {{ getProductCount(product._id) }}
                        </div>
                      </template>
                    </MediaCarousel>
                  </div>
                  
                  
                  <!-- Content -->
                  <div class="pcard-body">
                    <div>
                      <div v-if="isPharmacy" class="mb-1.5 flex flex-wrap gap-1">
                        <span v-if="product.requiresPrescription || product.prescriptionType === 'pom' || product.prescriptionType === 'controlled'"
                          class="rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-rose-700">
                          Rx required
                        </span>
                        <span v-if="product.minimumAge" class="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700">
                          {{ product.minimumAge }}+
                        </span>
                        <span v-if="product.isColdChain" class="rounded bg-sky-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-sky-700">
                          Cold chain
                        </span>
                      </div>
                      <h3 class="pcard-name">{{ product.name }}</h3>
                      <p class="pcard-desc">{{ product.description || defaultProductDescription }}</p>
                    </div>
                    
                    <div class="pcard-foot">
                      <div>
                        <span v-if="product.discountPrice" class="text-sm text-gray-300 line-through block mb-0.5">₦{{ (product.pricePerPortion || product.price || 0).toLocaleString() }}</span>
                        <div class="flex items-baseline gap-1">
                          <span class="text-base font-medium text-gray-900">₦{{ (product.discountPrice || product.pricePerPortion || product.price || 0).toLocaleString() }}</span>
                          <span v-if="product.portionUnit" class="text-[10px] text-gray-500">per {{ product.portionUnit }}</span>
                        </div>
                      </div>
                      
                      <div v-if="isProductOutOfStock(product)" class="flex flex-col items-end gap-1">
                        <span class="text-[9px] font-bold text-red-500 uppercase tracking-wider">Out of stock</span>
                        <button 
                          @click.stop="notifyRestock(product._id)"
                          class="pcard-notify-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-amber-100 hover:text-amber-700 transition-colors"
                          :aria-label="`Notify me when ${product.name} is back in stock`"
                        >
                          <Bell class="w-3 h-3" />
                          <span class="pcard-notify-label text-[10px] font-medium">Notify me</span>
                        </button>
                      </div>
                      <div v-if="getProductCount(product._id) > 0" class="pcard-qty-wrap flex items-center gap-2 bg-gray-100 rounded-xl px-1.5 h-10 shadow-inner shrink-0">
                        <button @click.stop="removeFromCart(product)" class="pcard-qty-btn w-7 h-7 flex items-center justify-center rounded-lg bg-white shadow-sm hover:bg-gray-50 active:scale-95 transition-all text-gray-700">
                          <Minus class="w-3.5 h-3.5" />
                        </button>
                        <span class="text-sm font-bold w-4 text-center text-gray-900">{{ getProductCount(product._id) }}</span>
                        <button @click.stop="quickAddToCart(product)" class="pcard-qty-btn w-7 h-7 flex items-center justify-center rounded-lg bg-parentPrimary shadow-sm hover:brightness-110 active:scale-95 transition-all text-white">
                          <Plus class="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button 
                        v-else-if="!isProductOutOfStock(product)"
                        @click.stop="handleListAdd(product)"
                        class="pcard-add-btn w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center hover:bg-parentPrimary hover:scale-105 active:scale-95 transition-all shadow-sm border border-gray-50 hover:shadow-parentPrimary/30 shadow-black/5 shrink-0"
                      >
                        <Plus class="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Mini-mart Expand Category Button -->
              <div v-if="isMiniMart && !expandedCategories[cat] && groupedProducts[cat].length > 10" class="mt-4 flex justify-center">
                <button 
                  @click="expandedCategories[cat] = true"
                  class="px-5 py-2.5 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-xl text-sm font-bold border border-gray-25 transition-all active:scale-[0.98]"
                >
                  See all {{ groupedProducts[cat].length }} items
                </button>
              </div>

            </section>
            </template>

            <!-- Empty state when vendor has no items listed -->
            <div v-if="!menuLoading && categories.length === 0 && topPicks.length === 0 && packs.length === 0" class="py-16 text-center bg-gray-50/60 rounded-2xl border border-dashed border-gray-200 p-8 my-6">
              <div class="w-14 h-14 bg-white shadow-sm border border-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">🏪</div>
              <h3 class="text-base font-bold text-gray-900 mb-1">Catalog Coming Soon</h3>
              <p class="text-sm text-gray-500 max-w-sm mx-auto">This vendor has not added any items yet. Check back shortly!</p>
            </div>
          </div>


          <!-- ============================================ -->
          <!-- SERVICES COLUMN                              -->
          <!-- ============================================ -->
          <div v-if="vendorServices.length > 0" class="flex-1 space-y-10 mt-10 lg:mt-0">
            <section id="services" class="scroll-mt-32">
              <div class="flex items-center gap-3 mb-5">
                <h2 class="text-lg font-medium text-gray-900 tracking-tight">Services</h2>
                <div class="h-px bg-gray-100 flex-1"></div>
              </div>
              <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div 
                  v-for="service in vendorServices" 
                  :key="service._id"
                  class="group relative bg-white rounded-2xl border border-gray-50 hover:border-parentPrimary/20 hover:shadow-sm border border-gray-50 transition-all cursor-pointer overflow-hidden flex flex-col"
                >
                  <div class="w-full aspect-[4/3] overflow-hidden bg-gray-50 relative">
                    <img :src="service.image || '/placeholder-service.jpg'" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div class="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 class="text-sm font-medium text-gray-900 mb-1">{{ service.name }}</h3>
                      <p class="text-[11px] text-gray-400 line-clamp-2">{{ service.description }}</p>
                    </div>
                    <div class="flex items-end justify-between mt-4 pt-3 border-t border-gray-50">
                      <div>
                        <span class="text-base font-medium text-gray-900">₦{{ service.price.toLocaleString() }}</span>
                        <span class="text-sm text-gray-500 block">{{ service.durationInMinutes }} mins</span>
                      </div>
                      <button 
                        @click.stop="openBookingModal(service)"
                        class="px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-parentPrimary transition-all shadow-sm border border-gray-50"
                      >
                        Book
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- ============================================ -->
          <!-- DESKTOP CART SIDEBAR                         -->
          <!-- ============================================ -->
          <aside class="hidden lg:block lg:w-[360px] xl:w-[400px] shrink-0">
            <div class="sticky top-24 space-y-6">
              
              <!-- Group Participants -->
              <div v-if="groupOrder && groupOrder.participants" class="bg-white rounded-2xl border border-gray-50 shadow-sm overflow-hidden">
                <div class="flex items-center justify-between px-5 py-4 bg-gray-50/50 border-b border-gray-100">
                  <h3 class="group-title">Participants ({{ groupOrder.participants?.length || 0 }})</h3>
                  <button v-if="isHost" @click="copyInviteLink" class="text-[10px] font-medium text-parentPrimary hover:underline">Copy Link</button>
                </div>
                <div class="p-3 space-y-2">
                  <div v-for="p in groupOrder.participants" :key="p.user?._id || p.user" class="p-3 bg-gray-50 rounded-xl flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-medium text-sm text-gray-500 overflow-hidden shrink-0">
                      <img v-if="p.user?.avatar" :src="p.user.avatar" class="w-full h-full object-cover" />
                      <span v-else>{{ p.user?.firstName?.[0] || 'G' }}</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-medium text-gray-900 truncate">{{ p.user?.firstName || 'Guest' }} {{ p.user?.lastName || '' }}</p>
                        <span v-if="p.user?._id === groupOrder.host?._id || p.user === groupOrder.host" class="px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded text-[8px] font-medium">Host</span>
                      </div>
                      <p class="text-[10px] font-bold text-gray-400">{{ p.items?.length || 0 }} items · ₦{{ (p.total || 0).toLocaleString() }}</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                      <div :class="p.isReady ? 'bg-emerald-500' : 'bg-gray-200'" class="w-1.5 h-1.5 rounded-full"></div>
                      <span class="text-[9px] font-medium" :class="p.isReady ? 'text-emerald-600' : 'text-gray-400'">{{ p.isReady ? 'Ready' : 'Carting' }}</span>
                    </div>
                  </div>
                  <!-- Group Actions -->
                  <div class="pt-2 flex flex-col gap-2.5">
                    <!-- When User is Ready -->
                    <div v-if="getMyStatus?.isReady" class="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80 flex flex-col gap-2.5">
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                          <div class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Check class="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                          <div>
                            <p class="text-xs font-bold text-emerald-950 leading-tight">You're Marked as Ready</p>
                            <p class="text-[10px] text-emerald-700 font-medium mt-0.5">Your items are locked in for the host</p>
                          </div>
                        </div>
                        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800">
                          Ready
                        </span>
                      </div>
                      <button 
                        @click="toggleReady(false)"
                        class="w-full py-2 rounded-lg text-xs font-semibold transition-all bg-white hover:bg-gray-50 active:scale-[0.98] text-gray-700 border border-emerald-200 shadow-2xs flex items-center justify-center gap-1.5"
                      >
                        <RotateCcw class="w-3 h-3 text-gray-500" />
                        Need changes? Switch back to Carting
                      </button>
                      <p class="text-[10px] text-emerald-700/80 text-center leading-tight">
                        You can adjust your items or switch back to carting any time before the host pays.
                      </p>
                    </div>

                    <!-- When User is Still Carting -->
                    <div v-else class="flex flex-col gap-1.5">
                      <button 
                        @click="toggleReady(true)"
                        class="w-full py-2.5 rounded-xl text-sm font-bold transition-all bg-white hover:bg-emerald-50 active:scale-[0.98] text-emerald-700 border border-emerald-300 hover:border-emerald-400 shadow-2xs flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 class="w-4 h-4 text-emerald-600" />
                        Mark Order as Ready
                      </button>
                      <p class="text-[10px] text-gray-500 leading-tight text-center px-1">
                        Click when done adding items so the host knows they can proceed to checkout.
                      </p>
                    </div>

                    <button 
                      v-if="isHost && groupOrder.status === 'open'"
                      @click="goToGroupCheckout"
                      :disabled="!canCheckout"
                      class="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-parentPrimary transition-all shadow-sm border border-gray-50 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <ShoppingCart class="w-4 h-4" />
                      Review & Pay for Group Order
                    </button>
                    <p v-if="isHost && groupOrder.status === 'open'" class="text-[10px] text-gray-400 text-center leading-tight">Next: review the group cart and choose who pays.</p>
                    <NuxtLink
                      :to="activeCode ? `/vendors?group=${activeCode}` : '/vendors'"
                      class="w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold transition-all border border-gray-200 flex items-center justify-center gap-1.5"
                    >
                      <Store class="w-3.5 h-3.5 text-parentPrimary" />
                      + Add Items From Other Stores
                    </NuxtLink>
                    <button @click="showLeaveConfirmationModal = true" class="w-full py-1.5 text-[10px] font-medium text-rose-400 hover:text-rose-600 transition-all text-center">
                      Leave Group
                    </button>
                  </div>
                </div>
              </div>

              <!-- Cart Summary Card -->
              <div class="packs-card bg-white rounded-2xl border border-gray-50 shadow-sm overflow-hidden">
                <div class="flex items-center justify-between px-5 py-4 bg-gray-50/50 border-b border-gray-100">
                  <h3 class="packs-title text-sm font-medium text-gray-900 tracking-tight">Your {{ packsTerm }}</h3>
                  <ShoppingCart class="w-4 h-4 text-parentPrimary" />
                </div>

                <div v-if="cart.getVendorStats(vendor._id).itemCount > 0" class="p-5 space-y-4">
                  <div v-for="(pack, pIndex) in cart.getVendorStats(vendor._id).packs" :key="pack.id" class="space-y-3">
                    <!-- Pack Header -->
                    <div v-if="isFoodVendor" class="flex items-center justify-between">
                      <span class="text-xs font-semibold bg-gray-900 text-white px-3 py-1 rounded-lg">{{ pack.name || `${packTerm} ${pIndex + 1}` }}</span>
                      <div class="flex items-center gap-1">
                        <button @click="duplicatePack(vendor._id, pack)" class="p-1.5 text-gray-400 hover:text-parentPrimary transition-all" :title="`Duplicate ${packTerm.toLowerCase()}`">
                          <Copy class="w-4 h-4" />
                        </button>
                        <button @click="cart.removePack(vendor._id, pack.id)" class="p-1.5 text-gray-400 hover:text-rose-500 transition-all" :title="`Remove ${packTerm.toLowerCase()}`">
                          <Trash2 class="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <!-- Desktop Pack Size Selector -->
                    <div v-if="vendor.packs && vendor.packs.length > 0 && vendor.requiresTakeawayPack" class="mt-2 relative">
                      <div
                        @click="openPackDropdowns[pack.id + 'desktop'] = !openPackDropdowns[pack.id + 'desktop']"
                        class="w-full bg-gray-50/70 text-xs py-2 px-3 rounded-lg border border-gray-200/80 cursor-pointer flex items-center justify-between hover:border-parentPrimary/50 transition-colors"
                      >
                        <span class="font-medium text-gray-700 truncate pr-2">
                          {{ pack.packType?.name || pack.name }} · ₦{{ pack.packType?.price?.toLocaleString() || vendor.packs.find((p: any) => p.name === (pack.packType?.name || pack.name))?.price?.toLocaleString() }}
                        </span>
                        <ChevronDown class="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      </div>
                      <div v-if="openPackDropdowns[pack.id + 'desktop']" class="absolute z-10 w-full mt-1 bg-white border border-gray-100 rounded-lg shadow-md overflow-hidden">
                        <div
                          v-for="(vp, vpIdx) in vendor.packs.filter((p: any) => p.isActive !== false)"
                          :key="vpIdx"
                          @click="cart.setPackType(vendor._id, pack.id, { name: vp.name, price: vp.price }); openPackDropdowns[pack.id + 'desktop'] = false"
                          class="px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                          :class="{ 'bg-parentPrimary/5 text-parentPrimary': (pack.packType?.name || pack.name) === vp.name }"
                        >
                          <span>{{ vp.name }}</span>
                          <span class="text-gray-400">₦{{ vp.price?.toLocaleString() }}</span>
                        </div>
                      </div>
                    </div>
                    <!-- Pack Items -->
                    <div class="space-y-3">
                      <div v-for="(item, iIndex) in pack.items" :key="item.productId + iIndex" class="flex items-start gap-3">
                        <div class="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 relative">
                          <video v-if="item.image && item.image.match(/\.(mp4|webm|ogg|mov)/i)" :src="item.image" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
                          <img v-else :src="item.image || (isFoodVendor ? '/placeholder-food.jpg' : '/placeholder-store.jpg')" class="w-full h-full object-cover" />
                        </div>
                        <div class="flex-1 min-w-0">
                          <p class="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">{{ toTitleCase(item.name) }}</p>
                          <div v-if="item.customizations && item.customizations.length > 0" class="mt-0.5 space-y-0.5">
                            <p v-for="(c, cIdx) in item.customizations" :key="cIdx" class="text-xs font-medium text-gray-400 leading-snug line-clamp-1">
                              + {{ c.name }} <span v-if="c.price > 0">(₦{{ c.price.toLocaleString() }})</span>
                            </p>
                          </div>
                        </div>
                        <div class="shrink-0 flex flex-col items-end gap-1.5">
                          <p class="text-sm font-semibold text-parentPrimary whitespace-nowrap">₦{{ ((item.subtotal || item.price || 0) / (item.quantity || 1)).toLocaleString() }}</p>
                          <div class="flex items-center gap-1 bg-gray-50 rounded-lg p-1 border border-gray-100">
                            <button @click="cart.updateItemQuantity(vendor._id, pack.id, iIndex, item.quantity - 1)" class="w-6 h-6 rounded-md bg-white text-gray-500 flex items-center justify-center hover:text-rose-500 transition-all text-sm font-bold shadow-sm">−</button>
                            <span class="text-xs font-semibold min-w-[18px] text-center">{{ item.quantity }}</span>
                            <button @click="cart.updateItemQuantity(vendor._id, pack.id, iIndex, item.quantity + 1)" class="w-6 h-6 rounded-md bg-white text-gray-500 flex items-center justify-center hover:text-parentPrimary transition-all text-sm font-bold shadow-sm">+</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Add Pack -->
                  <button v-if="isFoodVendor" @click="addNewPack(vendor._id)" class="w-full py-3 border border-dashed border-gray-200 rounded-xl text-sm font-medium text-gray-400 hover:border-parentPrimary hover:text-parentPrimary transition-all flex items-center justify-center gap-2">
                    <Plus class="w-3.5 h-3.5" /> New {{ packTerm }}
                  </button>
                  
                  <!-- Leave Note (Desktop) -->
                  <div class="pt-4 mt-4 border-t border-gray-100">
                    <button @click="openVendorNoteModal" class="w-full flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
                      <div class="flex items-center gap-3 text-left flex-1 min-w-0">
                        <FileText class="w-5 h-5 text-gray-600 stroke-[2] shrink-0" />
                        <div class="flex-1 min-w-0">
                          <p class="text-sm font-bold text-gray-900 mb-0.5">Leave a note</p>
                          <p class="text-xs font-medium text-gray-400 truncate">{{ cart.vendorNotes.value[vendor._id] || 'Any requests, instructions...' }}</p>
                        </div>
                      </div>
                      <ChevronRight class="w-4 h-4 text-gray-400 shrink-0" />
                    </button>
                  </div>

                  <!-- Checkout -->
                  <div class="pt-4 border-t border-gray-100 space-y-4 mt-4">
                    <div class="packs-subtotal flex justify-between items-center">
                      <span class="text-sm font-medium text-gray-400 tracking-wider">Subtotal</span>
                      <span class="text-xl font-medium text-gray-900 tracking-tighter">₦{{ (cart.getVendorStats(vendor._id).subtotal + cart.getVendorStats(vendor._id).packagingFee).toLocaleString() }}</span>
                    </div>
                    <NuxtLink 
                      v-if="vendor.isOpen !== false || route.query.schedule === 'true'"
                      :to="canProceedToCheckout ? (isGroupOrderActiveForThisVendor ? `/cart?group=${activeCode}` : '/cart') : ''" 
                      @click="!canProceedToCheckout ? $event.preventDefault() : null"
                      :class="!canProceedToCheckout ? 'opacity-50 cursor-not-allowed' : 'hover:bg-parentPrimary/90 active:scale-[0.98] shadow-sm border border-gray-50 shadow-parentPrimary/20'"
                      class="packs-cta block w-full py-4 bg-parentPrimary text-white rounded-2xl text-center text-sm font-medium tracking-wider transition-all"
                    >
                      {{ isGroupOrderActiveForThisVendor ? 'Finalize Order' : 'View cart' }}
                    </NuxtLink>
                  </div>
                </div>
                
                <!-- Empty Cart at this vendor -->
                <div v-else class="p-5 text-center space-y-3">
                  <div class="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-2 text-2xl">🛒</div>
                  <template v-if="isGroupOrderActiveForThisVendor && globalItemCount > 0">
                    <p class="text-sm font-medium text-gray-900">No items from {{ vendor.storeName }} yet</p>
                    <p class="text-xs font-medium text-gray-500">You already have {{ globalItemCount }} item{{ globalItemCount === 1 ? '' : 's' }} from other stores in this group order.</p>
                    <NuxtLink
                      :to="`/cart?group=${activeCode}`"
                      class="block w-full py-3 bg-parentPrimary text-white rounded-xl text-center text-sm font-semibold hover:bg-parentPrimary/90 transition-all"
                    >
                      View Group Cart ({{ totalGroupItems }})
                    </NuxtLink>
                  </template>
                  <template v-else>
                    <p class="text-sm font-medium text-gray-900 mb-1">Your cart is empty</p>
                    <p class="text-sm font-medium text-gray-400">Tap + on any item to start your order</p>
                  </template>
                </div>
              </div>
            </div>
          </aside>
        </div>
        </template>
      </div>
    </div>

    <!-- Media Lightbox Modal -->
    <MediaLightbox 
      :is-open="isLightboxOpen" 
      :media-items="lightboxMediaItems" 
      :initial-index="lightboxInitialIndex" 
      @close="isLightboxOpen = false" 
    />

    <!-- ============================================ -->
    <!-- MOBILE CART DRAWER (Bottom Sheet)            -->
    <!-- ============================================ -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-transform duration-300 ease-out"
        enter-from-class="translate-y-full"
        enter-to-class="translate-y-0"
        leave-active-class="transition-transform duration-200 ease-in"
        leave-from-class="translate-y-0"
        leave-to-class="translate-y-full"
      >
        <div v-if="showMobileCartDrawer" class="sheet-full cart-drawer lg:hidden">
          <!-- Header -->
          <div class="drawer-head">
            <div class="flex items-center justify-between px-3.5 py-3">
              <button @click="showMobileCartDrawer = false" class="w-10 h-10 bg-parentPrimary rounded-full flex items-center justify-center text-white shrink-0 hover:bg-parentPrimary/90 active:scale-95 transition-all">
                <ArrowLeft class="w-5 h-5"/>
              </button>
              <div class="text-center">
                <p class="cart-from">Your cart from</p>
                <h2 class="text-[17px] font-bold text-gray-900 leading-none">{{ vendor.storeName }}</h2>
              </div>
              <button @click="showMobileCartDrawer = false" class="w-10 h-10 bg-gray-50 hover:bg-gray-100 transition-colors rounded-full flex items-center justify-center text-gray-400 shrink-0 active:scale-95">
                <X class="w-4 h-4"/>
              </button>
            </div>
          </div>
          
          <div class="flex-1 flex flex-col">
            <!-- Group Participants (if in group) -->
            <div v-if="groupOrder" class="p-5 space-y-3 border-b border-gray-50">
              <h3 class="group-title">Participants ({{ groupOrder.participants?.length || 0 }})</h3>
              <div v-for="p in groupOrder.participants" :key="p.user?._id || p.user" class="p-3 bg-gray-50 rounded-xl flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-medium text-sm text-gray-500 overflow-hidden shrink-0">
                  <img v-if="p.user?.avatar" :src="p.user?.avatar" class="w-full h-full object-cover" />
                  <span v-else>{{ p.user?.firstName?.[0] || 'G' }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-900 truncate">{{ p.user?.firstName || 'Guest' }} {{ p.user?.lastName || '' }}</p>
                  <p class="text-[10px] font-bold text-gray-400">{{ p.items?.length || 0 }} items · ₦{{ (p.total || 0).toLocaleString() }}</p>
                </div>
                <div :class="p.isReady ? 'bg-emerald-500' : 'bg-gray-200'" class="w-2 h-2 rounded-full"></div>
              </div>
              <div class="flex flex-col gap-2.5 pt-1">
                <!-- When User is Ready -->
                <div v-if="getMyStatus?.isReady" class="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80 flex flex-col gap-2.5">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <div class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Check class="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                      <div>
                        <p class="text-xs font-bold text-emerald-950 leading-tight">You're Marked as Ready</p>
                        <p class="text-[10px] text-emerald-700 font-medium mt-0.5">Your items are locked in for the host</p>
                      </div>
                    </div>
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800">
                      Ready
                    </span>
                  </div>
                  <button 
                    @click="toggleReady(false)"
                    class="w-full py-2 rounded-lg text-xs font-semibold transition-all bg-white hover:bg-gray-50 active:scale-[0.98] text-gray-700 border border-emerald-200 shadow-2xs flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw class="w-3 h-3 text-gray-500" />
                    Need changes? Switch back to Carting
                  </button>
                  <p class="text-[10px] text-emerald-700/80 text-center leading-tight">
                    You can adjust your items or switch back to carting any time before the host pays.
                  </p>
                </div>

                <!-- When User is Still Carting -->
                <div v-else class="flex flex-col gap-1.5">
                  <button 
                    @click="toggleReady(true)"
                    class="w-full py-2.5 rounded-xl text-sm font-bold transition-all bg-white hover:bg-emerald-50 active:scale-[0.98] text-emerald-700 border border-emerald-300 hover:border-emerald-400 shadow-2xs flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 class="w-4 h-4 text-emerald-600" />
                    Mark Order as Ready
                  </button>
                  <p class="text-[10px] text-gray-500 leading-tight text-center px-1">
                    Click when done adding items so the host knows they can proceed to checkout.
                  </p>
                </div>

                <button 
                  v-if="isHost && groupOrder.status === 'open'" 
                  @click="goToGroupCheckout" 
                  :disabled="!canCheckout" 
                  class="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-parentPrimary transition-all border border-gray-50 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <ShoppingCart class="w-4 h-4" />
                  Review & Pay for Group Order
                </button>
                <p v-if="isHost && groupOrder.status === 'open'" class="text-[10px] text-gray-400 text-center leading-tight">Next: review the group cart and choose who pays.</p>
                <NuxtLink
                  :to="activeCode ? `/vendors?group=${activeCode}` : '/vendors'"
                  @click="showMobileCartDrawer = false"
                  class="w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold transition-all border border-gray-200 flex items-center justify-center gap-1.5"
                >
                  <Store class="w-3.5 h-3.5 text-parentPrimary" />
                  + Add Items From Other Stores
                </NuxtLink>
                <button @click="showLeaveConfirmationModal = true; showMobileCartDrawer = false" class="w-full py-1.5 text-[10px] font-medium text-rose-400 text-center">Leave Group</button>
              </div>
            </div>

            <!-- Pack Items -->
            <div v-if="cart.getVendorStats(vendor._id).itemCount > 0" class="flex-1 flex flex-col">
              <div class="p-3.5 space-y-4 flex-1">
                <div v-for="(pack, pIndex) in cart.getVendorStats(vendor._id).packs" :key="pack.id" class="bg-white border border-gray-100 rounded-2xl overflow-hidden flex flex-col">
                  <!-- Pack Header -->
                  <div class="flex items-center justify-between px-3.5 py-3 bg-gray-50 border-b border-gray-100">
                    <div class="flex items-center gap-2">
                      <div class="pack-icon">
                        <Package class="w-4 h-4" />
                      </div>
                      <span class="text-sm font-bold text-gray-900">{{ pack.name || `Pack ${pIndex + 1}` }}</span>
                    </div>
                    <button @click="cart.removePack(vendor._id, pack.id)" class="w-8 h-8 bg-white hover:bg-red-50 text-red-500 rounded-lg flex items-center justify-center border border-gray-25 hover:border-red-100 transition-colors">
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                  
                  <!-- Pack Size Selector -->
                  <div v-if="vendor.packs && vendor.packs.length > 0 && vendor.requiresTakeawayPack" class="px-3.5 py-2.5 bg-amber-50/60 border-b border-amber-100/50 relative z-10">
                    <p class="pack-label">Pack size</p>
                    <div
                      @click="openPackDropdowns[pack.id + 'mobile'] = !openPackDropdowns[pack.id + 'mobile']"
                      class="w-full bg-white text-sm p-2.5 rounded-xl border border-amber-200 cursor-pointer flex items-center justify-between hover:border-parentPrimary/50 transition-colors"
                    >
                      <span class="font-medium text-gray-700">
                        {{ pack.packType?.name || pack.name }} · ₦{{ pack.packType?.price?.toLocaleString() || vendor.packs.find((p: any) => p.name === (pack.packType?.name || pack.name))?.price?.toLocaleString() }}
                      </span>
                      <ChevronDown class="w-4 h-4 text-gray-400" />
                    </div>
                    <div v-if="openPackDropdowns[pack.id + 'mobile']" class="absolute z-20 left-3.5 right-3.5 mt-1 bg-white border border-gray-100 rounded-xl overflow-hidden">
                      <div
                        v-for="(vp, vpIdx) in vendor.packs.filter((p: any) => p.isActive !== false)"
                        :key="vpIdx"
                        @click="cart.setPackType(vendor._id, pack.id, { name: vp.name, price: vp.price }); openPackDropdowns[pack.id + 'mobile'] = false"
                        class="px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer flex justify-between items-center border-b border-gray-50 last:border-0"
                        :class="{ 'bg-parentPrimary/5 text-parentPrimary': (pack.packType?.name || pack.name) === vp.name }"
                      >
                        <span>{{ vp.name }}</span>
                        <span class="text-gray-400 font-bold">₦{{ vp.price?.toLocaleString() }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Items inside Pack -->
                  <div class="p-3 space-y-0 flex-1">
                    <div v-for="(item, iIndex) in pack.items" :key="item.productId + iIndex" class="flex gap-3 border-b border-gray-100/60 py-3 last:border-0 last:pb-1 first:pt-1">
                      <div class="flex-1 min-w-0">
                        <div class="flex justify-between items-start gap-3">
                          <!-- Left: Name & Customizations -->
                          <div class="flex-1 min-w-0 pr-1">
                            <p class="text-sm font-bold text-gray-900 leading-tight">{{ toTitleCase(item.name) }}</p>
                            
                            <div v-if="item.customizations && item.customizations.length > 0" class="mt-1 space-y-0.5">
                              <p v-for="(c, cIdx) in getGroupedCustomizations(item.customizations)" :key="cIdx" class="text-[11px] font-medium text-gray-500 leading-tight">
                                <span class="truncate">{{ c.quantity > 1 ? c.quantity + 'x ' : '' }}{{ c.name }}</span>
                                <span v-if="c.price > 0" class="text-gray-400 shrink-0">+₦{{ c.price.toLocaleString() }}</span>
                              </p>
                              <button @click="editCartItem(vendor._id, pack.id, iIndex, item)" class="text-[10px] font-bold text-parentPrimary hover:underline mt-1 pt-0.5 block">Edit</button>
                            </div>
                          </div>
                          
                          <!-- Right: Price & Quantity Pill -->
                          <div class="flex flex-col items-end gap-2 shrink-0">
                            <p class="text-sm font-bold text-gray-900 shrink-0">₦{{ ((item.subtotal || item.price || 0) / (item.quantity || 1)).toLocaleString() }}</p>
                            
                            <!-- Compact Quantity Control -->
                            <div class="flex items-center bg-gray-50 border border-gray-25 rounded-full overflow-hidden">
                              <button @click="cart.updateItemQuantity(vendor._id, pack.id, iIndex, item.quantity - 1)" class="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors">
                                <Minus class="w-3 h-3" />
                              </button>
                              <span class="text-[13px] font-bold text-gray-900 w-6 text-center select-none">{{ item.quantity }}</span>
                              <button @click="cart.updateItemQuantity(vendor._id, pack.id, iIndex, item.quantity + 1)" class="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors">
                                <Plus class="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Pack Actions -->
                  <div v-if="isFoodVendor" class="px-3.5 pb-3.5 pt-2.5 bg-gray-50/30 flex items-center gap-2.5">
                    <button @click="cart.setActivePack(vendor._id, pack.id); showMobileCartDrawer = false" class="flex-1 py-2 bg-parentPrimary/10 text-parentPrimary rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-parentPrimary/20 transition-colors">
                      <Plus class="w-3.5 h-3.5" /> Add Item
                    </button>
                    <button @click="cart.duplicatePack(vendor._id, pack.id)" class="flex-1 py-2.5 bg-white border border-gray-25 text-gray-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
                      <Copy class="w-4 h-4" /> Duplicate
                    </button>
                  </div>
                </div>

                <!-- Global Cart Actions -->
                <div class="flex items-center gap-2 pt-1 mb-3 relative z-30">
                  <button @click="showMobileCartDrawer = false" class="flex-1 py-3 bg-gray-100 text-gray-900 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors active:scale-[0.98]">
                    <Plus class="w-4 h-4" /> Add More
                  </button>
                  <button @click="cart.clearCart(vendor._id)" class="flex-1 py-3 bg-red-50 text-red-500 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors active:scale-[0.98]">
                    <Trash2 class="w-4 h-4" /> Clear Cart
                  </button>
                </div>
              </div>
              
              <!-- Leave Note -->
              <div class="border-y border-gray-100 bg-white relative z-30 mb-4">
                <button @click="openVendorNoteModal" class="w-full flex items-center justify-between px-3.5 py-3.5 hover:bg-gray-50 transition-colors">
                  <div class="flex items-center gap-3 text-left">
                    <FileText class="w-[22px] h-[22px] text-gray-900 stroke-[2]" />
                    <div>
                      <p class="text-[15px] font-bold text-gray-900 mb-0.5">Leave a note for the vendor</p>
                      <p class="text-[13px] font-medium text-gray-400 truncate max-w-[260px]">{{ cart.vendorNotes.value[vendor._id] || 'Any requests, special vendor instructions etc.' }}</p>
                    </div>
                  </div>
                  <ChevronRight class="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <!-- Fixed Bottom Bar -->
              <div class="p-3.5 bg-white space-y-3 sticky bottom-0 border-t border-gray-100 z-40">
                <div class="flex justify-between items-center px-1 mb-2">
                  <span class="text-[15px] font-medium text-gray-900">Subtotal</span>
                  <span class="text-lg font-bold text-gray-900 tracking-tight">₦{{ (cart.getVendorStats(vendor._id).subtotal + cart.getVendorStats(vendor._id).packagingFee).toLocaleString() }}</span>
                </div>
                <!-- The store being closed hid this button entirely, so a customer with a full
                     cart saw a subtotal and nothing to press. It stays visible and offers the
                     schedule route instead of vanishing. -->
                <NuxtLink
                  v-if="vendor.isOpen !== false || route.query.schedule === 'true'"
                  :to="canProceedToCheckout ? (isGroupOrderActiveForThisVendor ? `/cart?group=${activeCode}` : '/cart') : ''"
                  @click="!canProceedToCheckout ? $event.preventDefault() : null"
                  :class="!canProceedToCheckout ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#FF5C1A] active:scale-[0.98]'"
                  class="w-full h-14 bg-parentPrimary text-white rounded-[14px] font-bold text-base transition-colors flex items-center justify-center"
                >
                  {{ isGroupOrderActiveForThisVendor ? 'Finalize Order' : 'Continue to checkout' }}
                </NuxtLink>

                <template v-else>
                  <button
                    class="w-full h-14 bg-parentPrimary text-white rounded-[14px] font-bold text-base transition-colors hover:bg-[#FF5C1A] active:scale-[0.98] flex items-center justify-center gap-2"
                    @click="scheduleThisOrder"
                  >
                    <Clock class="h-4 w-4" /> Schedule this order
                  </button>
                  <p class="text-center text-[11px] font-medium text-gray-400">
                    {{ vendor.storeName }} is closed now. Schedule it and they will prepare it when they open.
                  </p>
                </template>
              </div>
            </div>
            
            <div v-else class="flex-1 flex flex-col items-center justify-center p-5 text-center min-h-[50vh]">
              <div class="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🛒</div>
              <template v-if="isGroupOrderActiveForThisVendor && (globalItemCount > 0 || totalGroupItems > 0)">
                <p class="text-lg font-bold text-gray-900 mb-2">No items from this store yet</p>
                <p class="text-[14px] font-medium text-gray-500 mb-6 max-w-[260px]">
                  Your group basket currently has {{ totalGroupItems }} item{{ totalGroupItems === 1 ? '' : 's' }}. Tap any item here to add from {{ vendor?.storeName }}, or view the full group cart.
                </p>
                <div class="flex flex-col gap-2.5 w-full max-w-[260px]">
                  <NuxtLink :to="`/cart?group=${activeCode}`" @click="showMobileCartDrawer = false" class="px-5 h-12 bg-parentPrimary text-white rounded-[14px] font-bold text-[15px] flex items-center justify-center">
                    View Group Cart ({{ totalGroupItems }})
                  </NuxtLink>
                  <button @click="showMobileCartDrawer = false" class="px-5 h-11 bg-gray-100 text-gray-800 rounded-[14px] font-bold text-[14px]">
                    Browse {{ vendor?.storeName }}
                  </button>
                </div>
              </template>
              <template v-else>
                <p class="text-lg font-bold text-gray-900 mb-2">Your cart is empty</p>
                <p class="text-[15px] font-medium text-gray-400 mb-8 max-w-[220px]">Tap + on any item to start building your order.</p>
                <button @click="showMobileCartDrawer = false" class="px-5 h-12 bg-parentPrimary text-white rounded-[14px] font-bold text-[15px] hover:bg-parentPrimary/90 transition-all active:scale-[0.98]">
                  Browse Menu
                </button>
              </template>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ============================================ -->
    <!-- FLOATING CART BAR (Mobile)                   -->
    <!-- ============================================ -->
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="translate-y-full opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-full opacity-0"
    >
      <div 
        v-if="(cart.getVendorStats(vendor._id).itemCount > 0 || groupOrder) && !showMobileCartDrawer"
        class="mobile-packs-bar fixed bottom-24 lg:bottom-6 left-0 right-0 z-[50] max-w-2xl mx-auto px-4"
        :class="{ 'lg:hidden': !isMiniMart }"
      >
        <button 
          @click="showMobileCartDrawer = true"
          class="w-full flex items-center justify-between bg-parentPrimary text-white rounded-2xl pl-5 pr-[72px] py-4 border border-gray-50 shadow-parentPrimary/30 active:scale-[0.97] transition-all"
        >
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-white text-sm font-medium">
              {{ groupOrder ? totalGroupItems : cart.getVendorStats(vendor._id).itemCount }}
            </div>
            <div class="text-left">
              <div class="flex items-center gap-2">
                <p class="text-sm font-medium tracking-tight">Your packs</p>
                <span v-if="groupOrder" class="px-1.5 py-0.5 bg-white/20 rounded text-[9px] font-bold text-white whitespace-nowrap">
                  👥 Group Order
                </span>
              </div>
              <p v-if="isFoodVendor" class="text-[10px] font-bold text-white/70">{{ cart.getVendorStats(vendor._id).packs.length }} {{ cart.getVendorStats(vendor._id).packs.length > 1 ? packsTerm.toLowerCase() : packTerm.toLowerCase() }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-lg font-medium tracking-tighter">
              ₦{{ 
                groupOrder 
                  ? (groupOrder.participants?.reduce((sum, p) => sum + (p.total || 0), 0) || 0).toLocaleString() 
                  : (cart.getVendorStats(vendor._id).subtotal + cart.getVendorStats(vendor._id).packagingFee).toLocaleString() 
              }}
            </p>
          </div>
        </button>
      </div>
    </Transition>

    <!-- ============================================ -->
    <!-- STORE INFO MODAL                             -->
    <!-- ============================================ -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="showStoreInfo" class="sheet-overlay" @click.self="showStoreInfo = false">
          <div class="sheet md:max-w-lg">
            <!-- Banner -->
            <div class="relative h-44">
              <video v-if="(vendor.banner || vendor.logo) && (vendor.banner || vendor.logo).match(/\\.(mp4|webm|ogg|mov)$/i)" :src="vendor.banner || vendor.logo" class="w-full h-full object-cover" autoplay loop muted playsinline></video>
              <img v-else :src="vendor.banner || vendor.logo || '/placeholder-store.jpg'" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
              <button @click="showStoreInfo = false" class="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all">
                <X class="w-5 h-5" />
              </button>
              <div class="absolute bottom-4 left-6 right-6">
                <h2 class="text-xl font-medium text-white tracking-tight">{{ toTitleCase(vendor.storeName) }}</h2>
                <p class="text-sm font-bold text-white/70 mt-1 flex items-center gap-2">
                  {{ vendorCategoryLabel }}
                  <span v-if="isMobileService" class="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Comes to you
                  </span>
                </p>
              </div>
            </div>
            <!-- Info -->
            <div class="p-4 md:p-5 space-y-6 max-h-[50vh] overflow-y-auto">
              <div>
                <h3 class="text-[10px] font-medium text-gray-400  mb-2">About</h3>
                <p class="text-sm text-gray-600 leading-relaxed font-medium">{{ vendor.description || 'No description available.' }}</p>
              </div>
              <div class="grid grid-cols-2 gap-6">
                <div>
                  <div class="flex items-center gap-2 text-[10px] font-medium text-gray-400  mb-2">
                    <Clock class="w-3 h-3" /> Hours
                  </div>
                  <div class="space-y-0.5">
                    <p v-for="(hours, day) in vendor.availability" :key="day" class="text-sm font-bold text-gray-900">
                      <span class="text-gray-400 w-14 inline-block">{{ day }}:</span> {{ hours }}
                    </p>
                    <p v-if="!vendor.availability" class="text-sm font-bold text-gray-900">Open 24/7</p>
                  </div>
                </div>
                <div>
                  <div class="flex items-center gap-2 text-[10px] font-medium text-gray-400  mb-2">
                    <MapPin class="w-3 h-3" /> Location
                  </div>
                  <p class="text-sm font-bold text-gray-900 leading-relaxed">{{ vendor.address || 'University Main Campus' }}</p>
                </div>
              </div>
              <button @click="showStoreInfo = false" class="w-full py-3.5 bg-gray-900 text-white rounded-2xl font-medium text-sm hover:bg-parentPrimary transition-all border border-gray-50 active:scale-[0.98]">
                Got it
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ============================================ -->
    <!-- APPOINTMENT BOOKING MODAL                    -->
    <!-- ============================================ -->
    <AppointmentBookingModal 
      :isOpen="showBookingModal" 
      :service="selectedServiceToBook" 
      :vendorId="vendor._id"
      @close="showBookingModal = false"
      @booked="fetchAppointmentsOrSomething"
    />

    <!-- ============================================ -->
    <!-- GROUP ORDER NAMING MODAL                     -->
    <!-- ============================================ -->
    <UiModal :isOpen="showGroupNamingModal" @close="showGroupNamingModal = false" title="Start a Group Order">
      <div class="space-y-4">
        <p class="text-sm text-gray-500">Give your group order a name so friends know what they're joining.</p>
        <UiAnimatedInput v-model="groupName" label="Group Name"  />
        <button 
          @click="confirmStartGroupOrder"
          :disabled="!groupName.trim() || groupLoading"
          class="w-full py-4 bg-gray-900 text-white rounded-xl text-sm font-bold border border-gray-50 hover:bg-parentPrimary hover:shadow-sm border border-gray-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Loader2 v-if="groupLoading" class="w-4 h-4 animate-spin" />
          <span v-else>Create Group Order</span>
        </button>
      </div>
    </UiModal>

    <!-- HOST INSTRUCTIONS MODAL -->
    <UiModal :isOpen="showHostInstructionsModal" @close="showHostInstructionsModal = false" title="Group Order Created! 🎉">
      <div class="space-y-6 text-center pt-2">
        <div class="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
          <Users class="w-8 h-8 text-emerald-500" />
        </div>
        <div>
          <h3 class="text-lg font-bold text-gray-900 mb-2">You're the Host!</h3>
          <p class="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
            Your group order <span class="font-bold text-gray-900">"{{ groupOrder?.name }}"</span> is live. Share the invite link with your friends so they can add items to the cart. 
            <br><br>
            Once everyone is ready, you will pay for the combined order and checkout!
          </p>
        </div>
        <div class="p-4 bg-gray-50 border border-gray-50 rounded-xl flex items-center justify-between gap-3">
          <div class="flex flex-col items-start truncate">
            <span class="text-[10px] font-bold text-gray-400 tracking-wider">Invite Code</span>
            <span class="text-sm font-bold text-gray-900 ">{{ activeCode }}</span>
          </div>
          <button @click="copyInviteLink" class="px-4 py-2 bg-white border border-gray-25 rounded-lg text-sm font-bold text-gray-700 hover:text-parentPrimary hover:border-parentPrimary transition-colors flex items-center gap-2 shrink-0">
            <Copy class="w-3.5 h-3.5" /> Copy Link
          </button>
        </div>
        <button 
          @click="showHostInstructionsModal = false"
          class="w-full py-4 bg-gray-900 text-white rounded-xl text-sm font-bold border border-gray-50 hover:bg-parentPrimary hover:shadow-sm border border-gray-50 transition-all"
        >
          Start Adding Items
        </button>
      </div>
    </UiModal>

    <!-- GUEST INSTRUCTIONS MODAL -->
    <UiModal :isOpen="showGuestInstructionsModal" @close="showGuestInstructionsModal = false" title="You've Joined the Group! 🎊">
      <div class="space-y-6 text-center pt-2">
        <div class="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto border border-blue-100">
          <ShoppingBag class="w-8 h-8 text-blue-500" />
        </div>
        <div>
          <h3 class="text-lg font-bold text-gray-900 mb-2">Welcome to "{{ groupOrder?.name }}"</h3>
          <p class="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
            You are now shopping together with your friends starting at <span class="font-bold text-gray-900">{{ vendor?.storeName }}</span>.
            <br><br>
            Add items from this store or tap <strong>+ Add Items From Other Stores</strong> to mix items across campus. Your cart automatically syncs with the host for final checkout!
          </p>
        </div>
        <button 
          @click="showGuestInstructionsModal = false"
          class="w-full py-4 bg-gray-900 text-white rounded-xl text-sm font-bold border border-gray-50 hover:bg-parentPrimary hover:shadow-sm border border-gray-50 transition-all"
        >
          START SHOPPING
        </button>
      </div>
    </UiModal>

    <!-- ============================================ -->
    <!-- LEAVE CONFIRMATION MODAL                     -->
    <!-- ============================================ -->
    <UiModal :isOpen="showLeaveConfirmationModal" @close="!isLeaving && (showLeaveConfirmationModal = false)" title="Leave Group Order?" size="sm">
      <div class="space-y-6 pt-2">
        <div class="text-center">
          <div class="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto border border-rose-100 mb-4">
            <LogOut class="w-8 h-8 text-rose-500" />
          </div>
          <h3 class="text-lg font-bold text-gray-900 mb-2">Are you sure?</h3>
          <p class="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
            You are about to leave this group order. All your cart items will be removed from the host's cart. This action cannot be undone.
          </p>
        </div>
        <div class="flex gap-3 pt-2">
          <button 
            @click="showLeaveConfirmationModal = false"
            :disabled="isLeaving"
            class="flex-1 py-3.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            @click="confirmLeaveGroup"
            :disabled="isLeaving"
            class="flex-1 py-3.5 bg-rose-500 text-white rounded-xl text-sm font-bold border border-gray-50 hover:bg-rose-600 hover:shadow-sm border border-gray-50 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span v-if="isLeaving" class="w-4 h-4 border border-white/20 border-t-white rounded-full animate-spin"></span>
            {{ isLeaving ? 'Leaving...' : 'Leave Group' }}
          </button>
        </div>
      </div>
    </UiModal>

    <!-- ============================================ -->
    <!-- SHARE MODAL                                  -->
    <!-- ============================================ -->
    <ShareModal v-model:isOpen="isShareModalOpen" :vendor="vendor" />

    <!-- REVIEWS MODAL                                -->
    <VendorReviewsModal 
      :isOpen="showReviewsModal" 
      :vendor="vendor" 
      @close="showReviewsModal = false" 
      @review-added="fetchVendorDetails"
    />

    <GlobalCartModal :isOpen="showGlobalCartModal" @close="showGlobalCartModal = false" />

    <!-- ============================================ -->
    <!-- PRODUCT DETAIL MODAL                         -->
    <!-- ============================================ -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="selectedProduct" class="sheet-overlay tall" @click.self="selectedProduct = null; editingCartItem = null">
          <div class="sheet product-detail-sheet md:max-w-md" role="dialog" aria-modal="true" :aria-label="selectedProduct.name">
            <!-- Product Media Carousel -->
            <div class="h-60 md:h-64 relative group shrink-0">
              <div 
                class="w-full h-full flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                v-if="getMediaItems(selectedProduct).length > 1"
              >
                <div 
                  v-for="(media, idx) in getMediaItems(selectedProduct)" 
                  :key="'media-'+idx" 
                  class="w-full h-full flex-shrink-0 snap-center relative"
                  :class="media.type === 'video' ? 'bg-black flex items-center justify-center' : ''"
                >
                  <video v-if="media.type === 'video'" :src="media.url" class="w-full h-full object-cover" controls playsinline></video>
                  <img v-else :src="media.url" class="w-full h-full object-cover" />
                </div>
              </div>
              <div v-else class="w-full h-full relative flex items-center justify-center bg-black">
                <template v-if="getMediaItems(selectedProduct).length === 1">
                  <video v-if="getMediaItems(selectedProduct)[0].type === 'video'" :src="getMediaItems(selectedProduct)[0].url" class="w-full h-full object-cover" controls playsinline></video>
                  <img v-else :src="getMediaItems(selectedProduct)[0].url" class="w-full h-full object-cover" />
                </template>
                <img v-else :src="isFoodVendor ? '/placeholder-food.jpg' : '/placeholder-store.jpg'" class="w-full h-full object-cover" />
              </div>
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
              <button
                type="button"
                aria-label="Close product details"
                @click="selectedProduct = null; editingCartItem = null"
                class="product-sheet-close absolute top-4 right-4 w-9 h-9 bg-black/40 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-black/60 transition-all border border-white/20 z-10"
              >
                <X class="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <!-- Scrollable Content -->
            <div class="product-sheet-body p-4 md:p-5 space-y-5 flex-1 overflow-y-auto">
              <!-- Chowdeck style header -->
              <div class="flex flex-col space-y-1 pb-4 border-b border-gray-100">
                <h2 class="text-xl font-bold text-gray-900">{{ selectedProduct.name }}</h2>
                <span class="text-sm text-gray-400 font-medium">{{ selectedProduct.category?.name || selectedProduct.category }}</span>
                <div class="mt-2">
                  <span class="text-sm font-bold text-gray-900">₦{{ (selectedProduct.discountPrice || selectedProduct.pricePerPortion || selectedProduct.bundlePrice || selectedProduct.price || 0).toLocaleString() }}</span>
                  <span v-if="selectedProduct.portionUnit || isFoodVendor" class="text-sm text-gray-900 font-bold ml-1">{{ selectedProduct.portionUnit ? `per ${selectedProduct.portionUnit}` : (selectedProduct.bundlePrice ? 'per pack' : 'per portion') }}</span>
                </div>
              </div>

              <p v-if="selectedProduct.description || defaultProductDescription" class="text-gray-500 font-medium text-sm leading-relaxed">
                {{ selectedProduct.description || defaultProductDescription }}
              </p>

              <!-- CUSTOMIZATIONS -->
              <div class="space-y-6 mt-4">
                <!-- Modifiers -->
                <div v-for="mod in selectedProduct.modifiers" :key="mod._id" class="space-y-3">
                  <div class="flex items-center justify-between">
                    <h4 class="text-sm font-bold text-gray-900">{{ mod.name }}</h4>
                    <span v-if="mod.isRequired" class="text-[10px] font-bold px-2 py-1 bg-amber-50 text-amber-600 rounded-md uppercase tracking-wider">Required</span>
                    <span v-else class="text-[10px] font-medium text-gray-500">Select 1</span>
                  </div>
                  
                  <div class="space-y-2">
                    <div 
                      v-for="item in mod.options" 
                      :key="item.name" 
                      @click="handleCustomizationChange(mod, item, true, true)"
                      class="flex items-center justify-between p-4 border rounded-xl transition-all cursor-pointer select-none"
                      :class="selectedCustomizations[mod._id]?.[item.name] ? 'border-parentPrimary bg-parentPrimary/5 ring-1 ring-parentPrimary/20' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'"
                    >
                      <div class="flex flex-col">
                        <span class="text-sm font-medium text-gray-700" :class="selectedCustomizations[mod._id]?.[item.name] ? 'text-gray-900 font-bold' : ''">{{ item.name }}</span>
                        <span v-if="formatModifierPrice(item, mod, selectedProduct)" class="text-sm mt-0.5" :class="selectedCustomizations[mod._id]?.[item.name] ? 'text-parentPrimary font-bold' : 'text-gray-500'">{{ formatModifierPrice(item, mod, selectedProduct) }}</span>
                      </div>
                      
                      <div class="w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0" :class="selectedCustomizations[mod._id]?.[item.name] ? 'border-parentPrimary' : 'border-gray-200'">
                        <div v-if="selectedCustomizations[mod._id]?.[item.name]" class="w-2.5 h-2.5 bg-parentPrimary rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Add Ons -->
                <div v-for="addon in selectedProduct.addOnGroupIds" :key="addon._id" class="space-y-3">
                  <div class="flex items-center justify-between">
                    <h4 class="text-sm font-bold text-gray-900">{{ addon.name }}</h4>
                    <span v-if="addon.selectionType === 'single'" class="text-[10px] font-medium text-gray-500">Select 1</span>
                    <span v-else-if="addon.minSelect > 0" class="text-[10px] font-bold px-2 py-1 bg-amber-50 text-amber-600 rounded-md uppercase tracking-wider">Required</span>
                    <span v-else-if="addon.maxSelect > 1" class="text-[10px] font-medium text-gray-500">Select up to {{ addon.maxSelect }}</span>
                  </div>
                  
                  <div class="space-y-2">
                    <div 
                      v-for="item in addon.options" 
                      :key="item.name" 
                      @click="addon.selectionType === 'single' ? handleCustomizationChange(addon, item, true, false) : (!selectedCustomizations[addon._id]?.[item.name] ? handleCustomizationChange(addon, item, true, false) : null)"
                      class="flex items-center justify-between p-4 border rounded-xl transition-all cursor-pointer select-none"
                      :class="selectedCustomizations[addon._id]?.[item.name] ? 'border-parentPrimary bg-parentPrimary/5 ring-1 ring-parentPrimary/20' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'"
                    >
                      <div class="flex flex-col">
                        <span class="text-sm font-medium text-gray-700" :class="selectedCustomizations[addon._id]?.[item.name] ? 'text-gray-900 font-bold' : ''">{{ item.name }}</span>
                        <span v-if="formatModifierPrice(item, addon, selectedProduct)" class="text-sm mt-0.5" :class="selectedCustomizations[addon._id]?.[item.name] ? 'text-parentPrimary font-bold' : 'text-gray-500'">{{ formatModifierPrice(item, addon, selectedProduct) }}</span>
                      </div>
                      
                      <!-- Single Select Radio -->
                      <div v-if="addon.selectionType === 'single'" class="w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0" :class="selectedCustomizations[addon._id]?.[item.name] ? 'border-parentPrimary' : 'border-gray-200'">
                        <div v-if="selectedCustomizations[addon._id]?.[item.name]" class="w-2.5 h-2.5 bg-parentPrimary rounded-full"></div>
                      </div>

                      <!-- Multi Select Controls -->
                      <div v-else class="flex items-center gap-3 shrink-0">
                        <button v-if="selectedCustomizations[addon._id]?.[item.name]" @click.stop="handleCustomizationChange(addon, item, false, false)" class="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-600 border border-gray-50 hover:bg-gray-50 transition-colors active:scale-95">
                          <Minus class="w-4 h-4" />
                        </button>
                        
                        <span v-if="selectedCustomizations[addon._id]?.[item.name]" class="text-sm font-bold w-5 text-center text-gray-900">
                          {{ selectedCustomizations[addon._id][item.name].quantity }}
                        </span>
                        
                        <button @click.stop="handleCustomizationChange(addon, item, true, false)" class="w-8 h-8 flex items-center justify-center rounded-full transition-colors active:scale-95" :class="selectedCustomizations[addon._id]?.[item.name] ? 'bg-parentPrimary text-white shadow-parentPrimary/30' : 'bg-parentPrimary/10 text-parentPrimary hover:bg-parentPrimary hover:text-white'">
                          <Plus class="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Product Note / Special Instructions -->
              <div class="mt-6 border-t border-gray-100 pt-6 pb-2">
                <h4 class="text-sm font-bold text-gray-900 mb-2">Special Instructions</h4>
                <textarea 
                  v-model="productNote" 
                  rows="2" 
                  class="w-full px-3 py-2 border border-gray-25 rounded-xl bg-gray-50 text-base focus:outline-none focus:ring-1 focus:ring-parentPrimary focus:bg-white transition-all resize-none placeholder-gray-400"
                  :placeholder="isFoodVendor ? 'E.g. No onions, extra spicy...' : 'E.g. Specific color, custom message...'"
                ></textarea>
                <p class="text-sm text-gray-600 mt-1">Special requests are subject to the vendor's approval and may incur extra charges.</p>
              </div>
            </div>

            <!-- Docked Footer: Quantity & Add -->
            <div class="product-sheet-footer flex items-center justify-between px-4 md:px-5 py-3.5 border-t border-gray-100 bg-white shrink-0 z-10" :class="{ 'is-oos': isProductOutOfStock(selectedProduct) }">
              <div class="product-sheet-total">
                <p class="text-[10px] font-medium text-gray-400 tracking-wider mb-1">Total Price</p>
                <div>
                  <span v-if="selectedProduct.discountPrice && dynamicPrice === selectedProduct.discountPrice" class="text-sm text-gray-300 line-through">₦{{ selectedProduct.price.toLocaleString() }}</span>
                  <div class="product-sheet-price flex items-baseline gap-1">
                    <span class="text-2xl font-medium text-gray-900 tracking-tighter">₦{{ dynamicPrice.toLocaleString() }}</span>
                    <span v-if="selectedProduct.portionUnit || isFoodVendor" class="text-sm text-gray-500 font-medium">{{ selectedProduct.portionUnit ? `per ${selectedProduct.portionUnit}` : 'per portion' }}</span>
                  </div>
                </div>
              </div>
              
              <div v-if="isProductOutOfStock(selectedProduct)" class="product-sheet-oos-actions">
                <span class="product-sheet-oos-label text-sm font-bold text-red-500 uppercase tracking-wider">Out of stock</span>
                <button 
                  @click="notifyRestock(selectedProduct._id)"
                  class="product-sheet-notify-btn h-12 px-5 bg-gray-100 hover:bg-amber-100 text-gray-700 hover:text-amber-700 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Bell class="w-5 h-5" /> <span>Notify Me</span>
                </button>
              </div>
              <button 
                v-else
                :disabled="!isProductModalValid"
                @click="addToCart(selectedProduct)"
                class="h-12 px-5 bg-gray-900 hover:bg-parentPrimary text-white rounded-xl font-bold transition-all border border-gray-50 active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus class="w-5 h-5" /> {{ editingCartItem ? 'Update Cart' : 'Add to cart' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
    <!-- ============================================ -->
    <!-- VENDOR NOTE MODAL                            -->
    <!-- ============================================ -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="showVendorNoteModal" class="sheet-overlay" @click.self="showVendorNoteModal = false">
          <div class="sheet sm:max-w-md">
            <!-- Close button floating -->
            <div class="px-4 pb-4 pt-3 flex flex-col gap-3">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h3 class="text-[17px] font-bold text-gray-900">Vendor instruction</h3>
                  <p class="mt-0.5 text-[11.5px] font-medium text-gray-400">This note travels with your order.</p>
                </div>
                <button @click="showVendorNoteModal = false" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors" aria-label="Close">
                  <X class="h-4 w-4" />
                </button>
              </div>

              <label for="vendor-instruction" class="text-[11px] font-bold uppercase tracking-wider text-gray-400">Instructions for vendor</label>
              <textarea
                id="vendor-instruction"
                v-model="tempVendorNote"
                rows="4"
                placeholder="Example: Please add extra pepper"
                class="min-h-[104px] w-full resize-none rounded-xl border border-gray-100 bg-gray-50 px-3.5 py-3 text-[14px] font-medium text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-parentPrimary focus:bg-white"
              ></textarea>

              <label for="saveForLater" class="flex cursor-pointer select-none items-center gap-2.5 py-1">
                <input
                  id="saveForLater"
                  v-model="saveNoteForLater"
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300 text-parentPrimary focus:ring-parentPrimary/20"
                />
                <span class="text-[13px] font-semibold text-gray-700">Save this note for next time</span>
              </label>

              <button
                @click="saveVendorNote"
                class="mt-1 flex h-12 w-full items-center justify-center rounded-xl bg-[#FF5C1A] text-[14px] font-bold text-white transition-colors hover:bg-[#e6511a] active:scale-[0.99]"
              >
                Add instructions
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Service providers are booked, not browsed. A shop grid of products is the wrong
         shape for a fumigation crew, so the page states how it works and gives one action. -->
    <div
      v-if="isServiceVendor"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-gray-100 bg-white/95 px-4 py-3 pb-safe backdrop-blur-xl md:hidden"
    >
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-bold text-gray-900">
            {{ isMobileService ? 'We come to you' : 'Book an appointment' }}
          </p>
          <p class="truncate text-[11px] font-medium text-gray-500">
            {{ isMobileService ? 'Booked and paid in the app, then we visit your room.' : 'Choose a time that suits you.' }}
          </p>
        </div>
        <button
          type="button"
          class="shrink-0 rounded-full bg-[#FF5C1A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E54D12] active:scale-95"
          @click="scrollToBooking"
        >
          Book
        </button>
      </div>
    </div>
  </div>

  <!-- Loading State -->
  <div v-else class="min-h-screen bg-white flex items-center justify-center">
    <div class="flex flex-col items-center gap-4">
      <div class="w-10 h-10 border border-gray-25 border-t-parentPrimary rounded-full animate-spin"></div>
      <p class="text-sm font-bold text-gray-400">Loading store...</p>
    </div>
  </div>
  <!-- Pharmacist question sheet -->
  <Teleport to="body">
    <div v-if="showPharmacistChat" class="sheet-overlay">
      <div class="absolute inset-0 bg-[var(--overlay)]" aria-hidden="true" @click="showPharmacistChat = false" />

      <div class="sheet sm:max-w-md p-5">
        <div class="mb-3 flex items-start justify-between">
          <div>
            <h3 class="text-lg font-black tracking-tight text-gray-900">Ask a pharmacist</h3>
          </div>
          <button class="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100" @click="showPharmacistChat = false">
            <X class="h-4 w-4" />
          </button>
        </div>

        <p class="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
          A pharmacist at {{ vendor?.storeName }} answers this. Tell them what you already take if you are unsure about mixing.
        </p>

        <textarea
          v-model="pharmacistQuestion"
          rows="3"
          placeholder="e.g. Is ibuprofen safe with my malaria medication?"
          class="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
        />

        <button
          class="mt-3 w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white disabled:opacity-50"
          :disabled="pharmacistSending"
          @click="askPharmacist()"
        >
          {{ pharmacistSending ? 'Sending…' : 'Send to pharmacist' }}
        </button>

        <p class="mt-2 text-center text-[10px] text-gray-400">
          Not for emergencies. If someone is unwell now, go to a hospital.
        </p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { 
  Share2, Heart, ShoppingCart, ShoppingBag, ArrowLeft, ArrowRight, Clock, Star, MapPin, Search, Info, ChevronLeft, ChevronRight, ChevronDown, Users, Calendar, Copy, Trash2, X, Bike, Plus, Minus, Loader2, LogOut, Bell, FileText, RefreshCw, Lock, CheckCircle2, RotateCcw, Check, Store, MessageCircle, Package
} from 'lucide-vue-next';
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

const openPackDropdowns = ref<Record<string, boolean>>({});

import { useRoute, useHead, navigateTo, useRouter } from '#imports';
import { useNow, onClickOutside } from '@vueuse/core';
import { useCart } from '@/composables/modules/cart';
import { useUser } from '@/composables/modules/auth/user';
import { useGroupOrder } from '@/composables/modules/group-order';
import { useFavorites } from '@/composables/modules/favorites';
import { vendors_api } from '@/api_factory/modules/vendors';
import { products_api } from '@/api_factory/modules/products';
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config';
import { menu_items_api } from '@/api_factory/modules/menu-items';
import { services_api } from '@/api_factory/modules/services';
import AnimatedInput from '@/components/ui/AnimatedInput.vue';
import ShareModal from "@/components/ui/ShareModal.vue";
import UiModal from '@/components/ui/UiModal.vue';
import MediaCarousel from '@/components/ui/MediaCarousel.vue';
import MediaLightbox from '@/components/ui/MediaLightbox.vue';
import AppointmentBookingModal from '@/components/vendors/AppointmentBookingModal.vue';
import VendorReviewsModal from '@/components/vendors/VendorReviewsModal.vue';
import GlobalCartModal from '@/components/GlobalCartModal.vue';

const isShareModalOpen = ref(false);
import { useToast } from '@/composables/useToast';

definePageMeta({
  layout: false
})

const route = useRoute();
const router = useRouter();
const cart = useCart();
const { itemCount: globalItemCount } = cart;
const { user } = useUser();
const { 
  groupOrder, activeCode, isLoading: groupLoading, createGroupOrder, 
  joinGroupOrder, fetchGroupOrder, syncWithCart, leaveGroupOrder,
  toggleReady, checkout, isHost, cleanupEventListeners, totalGroupItems
} = useGroupOrder();
const { showToast } = useToast();

const scrolled = ref(false);
const showMobileCartDrawer = ref(false);
const showGlobalCartModal = ref(false);
const props = defineProps<{ vendor: any }>();
const vendor = computed(() => props.vendor);

/**
 * Theme tokens, as CSS variables the rest of the page already consumes.
 *
 * tailwind.config maps `parentPrimary` to var(--color-parent-primary), so overriding that one
 * variable re-skins every accent-coloured element without editing a single class.
 */
const themeStyle = computed(() => {
  const theme: any = (props.vendor as any)?.storefrontTheme || {};
  const accent = theme.accent || (props.vendor as any)?.brandColor || '';
  const style: Record<string, string> = {};

  if (accent) style['--color-parent-primary'] = accent;

  // Radius and density are opt-in: only applied when a theme actually set them, so existing
  // stores keep their current shape.
  if (theme.radius) style['--storefront-radius'] = theme.radius;
  if (theme.density === 'compact') style['--storefront-gap'] = '0.75rem';
  if (theme.density === 'airy') style['--storefront-gap'] = '1.5rem';

  return style;
});

// ─── Pharmacy ────────────────────────────────────────────────────
// A pharmacy is not a shop with capsules in it: some items cannot be sold without a
// prescription, some have an age limit, and the customer may need to ask a human a clinical
// question before they buy.
// A closed store still needs a way forward from a full cart.
const scheduleThisOrder = () => {
  if (isGroupOrderActiveForThisVendor.value && activeCode.value) {
    // The group schedule belongs to the host's checkout so everyone inherits one slot.
    router.push({ path: '/cart', query: { group: activeCode.value } });
    return;
  }
  // One tap takes a closed-store basket to the checkout step, where the date and
  // time controls live. The old query-only swap left customers staring at the
  // same sheet with a second button they had to discover.
  if (typeof window !== 'undefined') {
    localStorage.setItem('errandr_open_schedule_checkout', '1');
  }
  router.push({ path: '/cart' });
};

const isPharmacy = computed(() => {
  const vt = String(vendor.value?.vendorType || '').toLowerCase();
  const cat = String(vendor.value?.category || '').toLowerCase();
  return vt === 'pharmacy' || cat === 'pharmacy';
});

const showPharmacistChat = ref(false);
const pharmacistQuestion = ref('');
const pharmacistSending = ref(false);

const askPharmacist = async (product?: any) => {
  const text = pharmacistQuestion.value.trim();
  if (text.length < 5) {
    showToast({ title: 'Add a little detail', message: 'Tell the pharmacist what you are taking or what you want to know.', toastType: 'info' } as any);
    return;
  }
  pharmacistSending.value = true;
  try {
    await api.post('/pharmacy-chat', {
      vendorId: vendor.value?._id,
      productId: product?._id,
      message: text,
    });
    showToast({ title: 'Sent', message: 'A pharmacist will reply. You will be notified.', toastType: 'success' } as any);
    pharmacistQuestion.value = '';
    showPharmacistChat.value = false;
  } catch (e: any) {
    showToast({ title: 'Could not send', message: e?.response?.data?.message || 'Try again', toastType: 'error' } as any);
  } finally {
    pharmacistSending.value = false;
  }
};

const handleBack = () => {
  if (process.client && window.history.length > 1) {
    router.back();
  } else {
    router.push('/');
  }
};

const isFoodVendor = computed(() => {
  const vType = (vendor.value?.vendorType || '').toLowerCase();
  const type = (vendor.value?.businessType || vendor.value?.storeType || '').toLowerCase();
  const category = (vendor.value?.category || '').toLowerCase();
  
  if (vType === 'restaurant' || vType === 'mini-mart') return true;
  const foodCategories = ['restaurant', 'eatery', 'snacks', 'drinks', 'bakery', 'food', 'mini-mart', 'groceries', 'provisions'];
  return foodCategories.includes(category) || type === 'food' || type === 'restaurant' || type === 'mini-mart';
});

const isMiniMart = computed(() => {
  const cat = (vendor.value?.category || '').toLowerCase();
  const type = (vendor.value?.vendorType || '').toLowerCase();
  return type === 'mini-mart' || 
         cat === 'mini-mart' || 
         cat === 'groceries' || 
         cat === 'provisions' ||
         cat.includes('mini-mart') ||
         cat.includes('minimart') ||
         vendor.value?.tags?.some((t: string) => ['mini-mart', 'groceries', 'provisions'].includes(t.toLowerCase()));
});

const packTerm = computed(() => isFoodVendor.value ? 'Pack' : 'Cart');
const packsTerm = computed(() => isFoodVendor.value ? 'Packs' : 'Carts');

const isGroupOrderActive = computed(() => {
  return Boolean(activeCode.value && groupOrder.value && groupOrder.value.status === 'open');
});
const isGroupOrderActiveForThisVendor = isGroupOrderActive;

const products = ref<any[]>([]);
const topPicks = ref<any[]>([]);
const packs = ref<any[]>([]);
const menuLoading = ref(true);
const expandedCategories = ref<Record<string, boolean>>({});
const showFullStore = ref(true);
const anythingElseNote = ref('');
const searchQuery = ref('');
const vendorServices = ref<any[]>([]);
const showBookingModal = ref(false);
const showReviewsModal = ref(false);
const isLightboxOpen = ref(false);
const lightboxMediaItems = ref<any[]>([]);
const lightboxInitialIndex = ref(0);

const getMediaItems = (product: any) => {
  const items = [];
  const isVideo = (url: string) => url && typeof url === 'string' && !!url.match(/\.(mp4|webm|ogg|mov)/i);
  
  if (product.videos && product.videos.length > 0) {
    items.push(...product.videos.map((url: string) => ({ type: 'video', url })));
  }
  if (product.images && product.images.length > 0) {
    items.push(...product.images.map((url: string) => ({ type: isVideo(url) ? 'video' : 'image', url })));
  } else if (product.imageUrl) {
    items.push({ type: isVideo(product.imageUrl) ? 'video' : 'image', url: product.imageUrl });
  } else if (product.image) {
    items.push({ type: isVideo(product.image) ? 'video' : 'image', url: product.image });
  } else if (product.components?.[0]?.itemId?.image) {
    items.push({ type: 'image', url: product.components[0].itemId.image });
  }

  // Fallback to vendor logo or banner for combos
  if (items.length === 0 && vendor.value) {
    if (vendor.value.logo) items.push({ type: isVideo(vendor.value.logo) ? 'video' : 'image', url: vendor.value.logo });
    else if (vendor.value.banner || vendor.value.bannerUrl) {
      const bannerUrl = vendor.value.banner || vendor.value.bannerUrl;
      items.push({ type: isVideo(bannerUrl) ? 'video' : 'image', url: bannerUrl });
    }
  }
  
  return items;
};

const lowestProductPrice = computed(() => {
  if (!products.value || products.value.length === 0) return 0;
  return Math.min(...products.value.map((p: any) => p.discountPrice || p.price));
});

const openLightbox = (mediaItems: any[], index: number = 0) => {
  lightboxMediaItems.value = mediaItems;
  lightboxInitialIndex.value = index;
  isLightboxOpen.value = true;
};
const selectedServiceToBook = ref<any>(null);

const openBookingModal = (service: any) => {
  selectedServiceToBook.value = service;
  showBookingModal.value = true;
};
const categories = computed(() => Object.keys(groupedProducts.value));
const activeCategory = ref('');
const isFavorited = ref(false);

const showMenuCatDropdown = ref(false);
const menuCatDropdownRef = ref(null);
onClickOutside(menuCatDropdownRef, () => {
  showMenuCatDropdown.value = false;
});
const activeBatch = computed(() => {
  if (!vendor.value?.batchSchedule) return null;
  return vendor.value.batchSchedule.find((b: any) => b.isActive && new Date(b.deadline) > new Date());
});
const showStoreInfo = ref(false);
const showGroupNamingModal = ref(false);
const showHostInstructionsModal = ref(false);
const showGuestInstructionsModal = ref(false);
const showLeaveConfirmationModal = ref(false);
const showVendorNoteModal = ref(false);
const tempVendorNote = ref('');
const saveNoteForLater = ref(false);
const vendorNoteStorageKey = () => `errandr_vendor_note_${props.vendor?._id || ''}`;
const isLeaving = ref(false);
const groupName = ref('');
const selectedProduct = ref<any>(null);
const editingCartItem = ref<{ vendorId: string; packId: string; itemIndex: number; quantity: number } | null>(null);
const selectedCustomizations = ref<Record<string, Record<string, { price: number; quantity: number; name: string; groupName: string }>>>({});
const productNote = ref('');

const openProductModal = (product: any) => {
  selectedProduct.value = product;
  selectedCustomizations.value = {};
  productNote.value = '';
  
  // Pre-select defaults for required options
  if (product.modifiers && product.modifiers.length > 0) {
    product.modifiers.forEach((mod: any) => {
      if (mod.isRequired && mod.options && mod.options.length > 0) {
        handleCustomizationChange(mod, mod.options[0], true, true);
      }
    });
  }
  
  if (product.addOnGroupIds && product.addOnGroupIds.length > 0) {
    product.addOnGroupIds.forEach((addon: any) => {
      if (addon.minSelect > 0 && addon.options && addon.options.length > 0) {
        // Pre-select the minimum required amount
        for (let i = 0; i < Math.min(addon.minSelect, addon.options.length); i++) {
          handleCustomizationChange(addon, addon.options[i], true, false);
        }
      } else if (addon.selectionType === 'single' && addon.options && addon.options.length > 0) {
        // If it's a single selection add-on, it's often meant to be required, but 
        // we'll stick to explicitly required add-ons only based on minSelect.
      }
    });
  }
};

const handleListAdd = (product: any) => {
  const hasOptions = (product.modifiers && product.modifiers.length > 0) || 
                     (product.addOnGroupIds && product.addOnGroupIds.length > 0);
  
  if (hasOptions) {
    openProductModal(product);
  } else {
    quickAddToCart(product);
  }
};

const getBasePrice = (product: any) => {
  if (!product) return 0;
  return product.discountPrice || product.pricePerPortion || product.bundlePrice || product.price || 0;
};

const getExplicitOptionPrice = (option: any): number => {
  if (!option) return 0;
  const raw = option.price ?? option.priceDelta ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
};

/**
 * Matches options whose label itself is a standalone Naira amount (e.g. "400", "700", "₦1,000"),
 * while rejecting sizes/quantities with units ("500ml", "2 wraps", "10pcs").
 */
const parseNumericPriceLabel = (name?: string): number | null => {
  const raw = String(name || '').trim();
  const match = raw.match(/^(?:₦|ngn\s*)?\s*(\d{2,6}(?:,\d{3})*)(?:\.00)?$/i);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(value) && value >= 50 ? value : null;
};

const isNamedPriceGroup = (group: any, product: any): boolean => {
  const opts = group?.options;
  if (!Array.isArray(opts) || opts.length < 2 || !product) return false;
  const parsed = opts.map((opt: any) => parseNumericPriceLabel(opt?.name));
  if (parsed.some((v: number | null) => v === null)) return false;

  const explicitPrices = opts.map((opt: any) => getExplicitOptionPrice(opt));
  const allZero = explicitPrices.every((p: number) => p === 0);
  const matchesAnyLabelPrice = opts.some((opt: any, idx: number) => {
    const exp = explicitPrices[idx];
    return exp > 0 && exp === parsed[idx] && exp >= getBasePrice(product);
  });
  if (!allZero && !matchesAnyLabelPrice) return false;

  const base = getBasePrice(product);
  const distinctValues = new Set(parsed).size;
  return base === 0 || parsed.includes(base) || (distinctValues >= 2 && parsed.every((v: number | null) => (v ?? 0) >= 100));
};

const isAbsolutePricingGroup = (group: any, product: any): boolean => {
  const opts = group?.options;
  if (!Array.isArray(opts) || opts.length === 0 || !product) return false;
  if (isNamedPriceGroup(group, product)) return true;

  const base = getBasePrice(product);
  if (base === 0) return false;
  const prices = opts.map((opt: any) => getExplicitOptionPrice(opt));
  const distinct = new Set(prices).size;
  return distinct >= 2 && prices.some((p: number) => p === base) && prices.every((p: number) => p >= base);
};

const getResolvedAbsolutePrice = (option: any, group: any, product: any): number => {
  if (isNamedPriceGroup(group, product)) {
    const labelPrice = parseNumericPriceLabel(option?.name);
    if (labelPrice !== null) return labelPrice;
  }
  return getExplicitOptionPrice(option);
};

const getModifierPriceDelta = (option: any, group: any, product: any): number => {
  if (isAbsolutePricingGroup(group, product)) {
    return getResolvedAbsolutePrice(option, group, product) - getBasePrice(product);
  }
  return getExplicitOptionPrice(option);
};

const formatModifierPrice = (option: any, group: any, product: any): string => {
  if (isAbsolutePricingGroup(group, product)) {
    const resolved = getResolvedAbsolutePrice(option, group, product);
    const delta = resolved - getBasePrice(product);
    return delta > 0
      ? `₦${resolved.toLocaleString()} (+₦${delta.toLocaleString()})`
      : `₦${resolved.toLocaleString()}`;
  }
  const p = getExplicitOptionPrice(option);
  return p > 0 ? `+₦${p.toLocaleString()}` : '';
};

const handleCustomizationChange = (group: any, option: any, isAdd: boolean, isModifier: boolean = false) => {
  if (!selectedCustomizations.value[group._id]) {
    selectedCustomizations.value[group._id] = {};
  }
  
  const currentSelections = selectedCustomizations.value[group._id];
  const optionName = option.name;
  
  if (isAdd) {
    const totalInGroup = Object.values(currentSelections).reduce((sum: number, item: any) => sum + item.quantity, 0);
    const isSingleSelect = isModifier || group.selectionType === 'single';
    const maxSel = isSingleSelect ? 1 : (group.maxSelect || 99);
    
    if (totalInGroup >= maxSel) {
      if (isSingleSelect) {
        selectedCustomizations.value[group._id] = {};
        selectedCustomizations.value[group._id][optionName] = { price: getModifierPriceDelta(option, group, selectedProduct.value), quantity: 1, name: optionName, groupName: group.name };
        return;
      }
      showToast(`You can only select up to ${maxSel} for ${group.name}`, 'error');
      return;
    }
    
    if (!currentSelections[optionName]) {
      currentSelections[optionName] = { price: getModifierPriceDelta(option, group, selectedProduct.value), quantity: 1, name: optionName, groupName: group.name };
    } else {
      currentSelections[optionName].quantity += 1;
    }
  } else {
    if (currentSelections[optionName]) {
      currentSelections[optionName].quantity -= 1;
      if (currentSelections[optionName].quantity <= 0) {
        delete currentSelections[optionName];
      }
    }
  }
};

const dynamicPrice = computed(() => {
  if (!selectedProduct.value) return 0;
  let basePrice = selectedProduct.value.discountPrice || selectedProduct.value.pricePerPortion || selectedProduct.value.bundlePrice || selectedProduct.value.price || 0;
  let extras = 0;
  Object.values(selectedCustomizations.value).forEach(group => {
    Object.values(group).forEach((item: any) => {
      extras += item.price * item.quantity;
    });
  });
  return basePrice + extras;
});

const isProductModalValid = computed(() => {
  if (!selectedProduct.value) return false;
  
  // Check required modifiers
  const modifiers = selectedProduct.value.modifiers || [];
  for (const mod of modifiers) {
    if (mod.isRequired) {
      const selected = selectedCustomizations.value[mod._id] || {};
      const totalSelected = Object.values(selected).reduce((sum: number, i: any) => sum + i.quantity, 0);
      if (totalSelected < 1) return false;
    }
  }
  
  // Check required add-ons
  const addOns = selectedProduct.value.addOnGroupIds || [];
  for (const addOn of addOns) {
    if (addOn.minSelect > 0) {
      const selected = selectedCustomizations.value[addOn._id] || {};
      const totalSelected = Object.values(selected).reduce((sum: number, i: any) => sum + i.quantity, 0);
      if (totalSelected < addOn.minSelect) return false;
    }
  }
  
  return true;
});

const openVendorNoteModal = () => {
  let saved = '';
  try {
    saved = localStorage.getItem(vendorNoteStorageKey()) || '';
  } catch {
    /* storage can be blocked */
  }
  tempVendorNote.value = cart.vendorNotes.value[props.vendor._id] || saved;
  saveNoteForLater.value = Boolean(saved) && !cart.vendorNotes.value[props.vendor._id];
  showVendorNoteModal.value = true;
};

const saveVendorNote = () => {
  cart.vendorNotes.value[props.vendor._id] = tempVendorNote.value;
  try {
    if (saveNoteForLater.value && tempVendorNote.value.trim()) {
      localStorage.setItem(vendorNoteStorageKey(), tempVendorNote.value.trim());
    } else {
      localStorage.removeItem(vendorNoteStorageKey());
    }
  } catch {
    /* storage can be blocked */
  }
  showVendorNoteModal.value = false;
};

// A service provider is not a restaurant with an empty menu. Driving the label from
// businessType stops an unset category defaulting to the word "Restaurant".
const isServiceVendor = computed(() => props.vendor?.businessType === 'service_provider');
const isMobileService = computed(
  () => isServiceVendor.value && props.vendor?.serviceLocation === 'mobile_operator',
);
const vendorCategoryLabel = computed(() => {
  const category = String(props.vendor?.category || '').trim();
  if (category) return toTitleCase(category.replace(/_/g, ' '));
  return isServiceVendor.value ? 'Service provider' : 'Campus vendor';
});

// Sends the customer to whatever this vendor actually sells: services if they have them,
// otherwise the first section of the page.
const scrollToBooking = () => {
  if (typeof document === 'undefined') return;
  const target =
    document.getElementById('vendor-services') ||
    document.getElementById('vendor-products') ||
    document.querySelector('main');
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const hasMultipleMedia = (product: any) => {
  if (!product) return false;
  const imageCount = product.images?.length || 1;
  const videoCount = product.videos?.length || 0;
  return (imageCount + videoCount) > 1;
};

const getAllMedia = (product: any) => {
  if (!product) return [];
  const imgs = product.images?.length ? product.images : [product.image || (isFoodVendor.value ? '/placeholder-food.jpg' : '/placeholder-store.jpg')];
  const vids = product.videos || [];
  return [...imgs, ...vids];
};

const getMyStatus = computed(() => {
  if (!groupOrder.value) return null;
  const userId = user.value?._id;
  const guestId = typeof window !== 'undefined' ? localStorage.getItem('errandr_guest_id') : null;
  return groupOrder.value.participants?.find((p: any) => {
    const pId = p.user?._id || p.user;
    return (userId && pId === userId) || (guestId && pId === guestId);
  });
});

const canCheckout = computed(() => {
  if (!groupOrder.value) return false;
  return groupOrder.value.participants?.some((p: any) => (p.items?.length || 0) > 0) || false;
});

const canProceedToCheckout = computed(() => {
  if (!vendor.value) return false;
  const stats = cart.getVendorStats(vendor.value._id);
  if (isGroupOrderActiveForThisVendor.value) {
    if (stats.itemCount === 0 && globalItemCount.value === 0 && totalGroupItems.value === 0) return false;
    if (stats.itemCount > 0 && vendor.value.requiresTakeawayPack && vendor.value.packs && vendor.value.packs.length > 0) {
      return stats.packs.every((p: any) => p.packType && p.packType.name);
    }
    return true;
  }
  if (stats.itemCount === 0) return false;
  if (vendor.value.requiresTakeawayPack && vendor.value.packs && vendor.value.packs.length > 0) {
    return stats.packs.every((p: any) => p.packType && p.packType.name);
  }
  return true;
});

watch(() => vendor.value ? cart.getVendorStats(vendor.value._id)?.packs : null, (packs) => {
  if (vendor.value?.packs?.length > 0 && vendor.value.requiresTakeawayPack && packs) {
    packs.forEach((pack: any) => {
      if (!pack.packType || (!pack.packType.name && !pack.name)) {
        const defaultPack = vendor.value.packs[0];
        if (defaultPack) {
          cart.setPackType(vendor.value._id, pack.id, { name: defaultPack.name || 'Pack', price: defaultPack.price });
        }
      }
    });
  }
}, { deep: true, immediate: true });

const getVendorColor = (name: string) => {
  if (!name) return 'bg-gray-400';
  const colors = ['bg-indigo-600', 'bg-rose-500', 'bg-emerald-500', 'bg-orange-500', 'bg-parentPrimary', 'bg-red-600', 'bg-blue-600', 'bg-amber-600', 'bg-purple-600'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const now = useNow();

const formatCountdown = (endAt: Date | string) => {
  if (!endAt) return '';
  const end = new Date(endAt).getTime();
  const diff = end - now.value.getTime();
  if (diff <= 0) return 'Expired';
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / 1000 / 60) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  
  if (days > 0) return `Ends in ${days}d ${hours}h`;
  if (hours > 0) return `Ends in ${hours}h ${mins}m`;
  return `Ends in ${mins}m ${secs}s`;
};

const activeBanners = computed(() => {
  if (!vendor.value?.banners) return [];
  return vendor.value.banners.filter((b: any) => {
    if (b.isActive === false) return false;
    const now = new Date();
    if (b.startAt && new Date(b.startAt) > now) return false;
    if (b.endAt && new Date(b.endAt) < now) return false;
    return true;
  });
});

const getInitials = (name: string) => {
  if (!name) return '??';
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
};

const getProductCount = (productId: string) => {
  if (!vendor.value) return 0;
  const vendorCart = cart.carts.value[vendor.value._id];
  if (!vendorCart) return 0;
  const activePack = vendorCart.packs.find(p => p.id === vendorCart.activePackId);
  if (!activePack) return 0;
  const item = activePack.items.find(i => i.productId === productId);
  return item?.quantity || 0;
};

const toTitleCase = (str: string) => {
  if (!str) return '';
  return str.split(' ').map(word => {
    if (!word) return '';
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }).join(' ');
};

const vendorName = computed(() => {
  const raw = String(vendor.value?.storeName || 'Store').replace(/\s*\(demo\)\s*/i, '').trim();
  const title = raw.split(/\s+/).filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
  if (title.length <= 1) return { main: title[0] || 'Store', accent: '' };
  return { main: title.slice(0, -1).join(' '), accent: title[title.length - 1] };
});

const groupedProducts = computed(() => {
  const groups: Record<string, any[]> = {};
  
  // Filter products by search query
  const filteredProducts = products.value.filter(p => {
    if (!searchQuery.value) return true;
    const query = searchQuery.value.toLowerCase();
    const nameMatch = (p.name || '').toLowerCase().includes(query);
    const descMatch = (p.description || '').toLowerCase().includes(query);
    return nameMatch || descMatch;
  });

  filteredProducts.forEach(p => {
    let cat = 'Other';
    
    // Explicitly check for isAddOn and use categoryId.name
    if (p.isAddOn) {
       cat = p.categoryId?.name || 'Add-ons';
    } else if (p.categoryId) {
       cat = typeof p.categoryId === 'object' ? (p.categoryId.name || 'Other') : 'Other';
    } else if (p.category) {
       cat = typeof p.category === 'object' ? (p.category.name || 'Other') : p.category;
    }
    
    // Capitalize category name for consistency
    cat = toTitleCase(cat);

    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(p);
  });
  return groups;
});

const removeFromCart = (product: any) => {
  if (!vendor.value) return;
  const vendorId = vendor.value._id;
  const vendorCart = cart.carts.value[vendorId];
  if (!vendorCart) return;
  const packId = vendorCart.activePackId;
  const pack = vendorCart.packs.find(p => p.id === packId);
  if (!pack) return;
  const targetId = typeof product === 'string' ? product : product?._id;
  const itemIndex = pack.items.findIndex(i => i.productId === targetId);
  if (itemIndex > -1) {
    const item = pack.items[itemIndex];
    if (item.quantity > 1) {
      cart.updateItemQuantity(vendorId, packId, itemIndex, item.quantity - 1);
    } else {
      cart.removeItemFromPack(vendorId, packId, itemIndex);
    }
  }
  if (isGroupOrderActiveForThisVendor.value) {
    setTimeout(() => syncWithCart(vendorId), 100);
  }
};

const addToCart = (product: any) => {
  if (!isProductModalValid.value) {
    showToast('Please select all required options', 'error');
    return;
  }
  
  // Add-ons the vendor included free with this item. The rule lives on the item, not on
  // the add-on, so the sauce still costs money when ordered on its own.
  const freeRules = (product.freeAddOns || []).map((rule: any) => ({
    groupId: String(rule.groupId?._id || rule.groupId || ''),
    optionName: rule.optionName,
    maxFree: rule.maxFree ?? 1,
  }));
  const freeUsed: Record<string, number> = {};

  const customItems: any[] = [];
  Object.entries(selectedCustomizations.value).forEach(([groupId, group]) => {
    Object.values(group as Record<string, any>).forEach((item: any) => {
      const rule = freeRules.find(
        (r: any) => r.groupId === String(groupId) && r.optionName === item.name,
      );

      for (let i = 0; i < item.quantity; i++) {
        const key = `${groupId}|${item.name}`;
        const used = freeUsed[key] || 0;
        // Cap by maxFree so two plates do not hand over two free sauces.
        const included = Boolean(rule) && used < rule.maxFree;
        if (included) freeUsed[key] = used + 1;

        customItems.push({
          name: included ? `${item.name} (included)` : item.name,
          price: included ? 0 : item.price,
          selected: item.groupName,
        });
      }
    });
  });

  // Buying the item on its own still includes what the vendor made free — Ofada rice
  // comes with sauce whether or not the customer thinks to tick it.
  for (const rule of freeRules) {
    const key = `${rule.groupId}|${rule.optionName}`;
    const used = freeUsed[key] || 0;
    while (used < rule.maxFree) {
      customItems.push({
        name: `${rule.optionName} (included)`,
        price: 0,
        selected: 'Included',
      });
      freeUsed[key] = (freeUsed[key] || 0) + 1;
      break;
    }
  }

  if (editingCartItem.value) {
    const { vendorId, packId, itemIndex, quantity } = editingCartItem.value;
    const vendorCart = cart.carts.value[vendorId];
    if (vendorCart) {
      const pack = vendorCart.packs.find(p => p.id === packId);
      if (pack && pack.items[itemIndex]) {
        pack.items[itemIndex].customizations = customItems;
        pack.items[itemIndex].note = productNote.value;
        const customTotal = customItems.reduce((s, c) => s + c.price, 0);
        pack.items[itemIndex].subtotal = (pack.items[itemIndex].price + customTotal) * pack.items[itemIndex].quantity;
        cart.saveToStorage();
        if (isGroupOrderActiveForThisVendor.value) {
          setTimeout(() => syncWithCart(vendor.value?._id), 100);
        }
        if (typeof (window as any).showToast === 'function') (window as any).showToast('Item updated', 'success');
      }
    }
    editingCartItem.value = null;
    selectedProduct.value = null;
    showMobileCartDrawer.value = true;
    return;
  }

  cart.addItem({
    productId: product._id,
    vendorId: vendor.value._id,
    vendorName: vendor.value?.storeName || '',
    name: product.name,
    price: product.discountPrice || product.pricePerPortion || product.bundlePrice || product.price || 0,
    image: getMediaItems(product)[0]?.url || product.image,
    quantity: 1,
    customizations: customItems,
    note: productNote.value,
    isPrepaidByPlatform: !!product.isPrepaidByPlatform,
    isPackagingFeeIncluded: !!product.isPackagingFeeIncluded
  });
  
  if (isGroupOrderActiveForThisVendor.value) {
    setTimeout(() => syncWithCart(vendor.value._id), 100);
  }
  
  selectedProduct.value = null;
};

const quickAddToCart = (product: any) => {
  if (!vendor.value) return;
  cart.addItem({
    productId: product._id,
    vendorId: vendor.value._id,
    vendorName: vendor.value?.storeName || '',
    name: product.name,
    price: product.discountPrice || product.pricePerPortion || product.bundlePrice || product.price || 0,
    image: getMediaItems(product)[0]?.url || product.image,
    quantity: 1,
    customizations: [],
    note: '',
    isPrepaidByPlatform: !!product.isPrepaidByPlatform,
    isPackagingFeeIncluded: !!product.isPackagingFeeIncluded
  });
  
  if (isGroupOrderActiveForThisVendor.value) {
    setTimeout(() => syncWithCart(vendor.value._id), 100);
  }
};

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

const editCartItem = (vendorId: string, packId: string, itemIndex: number, item: any) => {
  const originalProduct = products.value.find(p => p._id === item.productId);
  if (!originalProduct) return;
  
  editingCartItem.value = { vendorId, packId, itemIndex, quantity: item.quantity };
  
  selectedCustomizations.value = {};
  productNote.value = item.note || '';
  if (item.customizations && item.customizations.length > 0) {
    item.customizations.forEach((c: any) => {
      const groupName = c.selected;
      let matchedGroup = null;
      originalProduct.modifiers?.forEach((m: any) => { if (m.name === groupName) matchedGroup = m; });
      originalProduct.addOnGroupIds?.forEach((m: any) => { if (m.name === groupName) matchedGroup = m; });
      
      if (matchedGroup) {
        if (!selectedCustomizations.value[matchedGroup._id]) {
          selectedCustomizations.value[matchedGroup._id] = {};
        }
        if (!selectedCustomizations.value[matchedGroup._id][c.name]) {
          selectedCustomizations.value[matchedGroup._id][c.name] = { price: c.price, quantity: 1, name: c.name, groupName: groupName };
        } else {
          selectedCustomizations.value[matchedGroup._id][c.name].quantity += 1;
        }
      }
    });
  }
  
  selectedProduct.value = originalProduct;
  showMobileCartDrawer.value = false;
  // Trigger modal visibility via selectedProduct
};

const { toggleFavorite, fetchFavorites: checkFavs, isFavorited: checkIsFav } = useFavorites();

const toggleFavoriteVendor = async () => {
  if (!user.value) {
    showToast('Please log in to save favorites', 'error');
    return;
  }
  const success = await toggleFavorite({ vendorId: vendor.value._id });
  if (success) {
    isFavorited.value = !isFavorited.value;
    showToast(isFavorited.value ? 'Saved to favorites ❤️' : 'Removed from favorites', 'success');
  } else {
    showToast('Could not update favorites', 'error');
  }
};

const checkIfFavorited = async () => {
  if (!user.value) return;
  await checkFavs();
  isFavorited.value = checkIsFav(vendor.value?._id);
};

const handleBannerClick = (banner: any) => {
  const productsToProcess = banner.products && banner.products.length > 0 
    ? banner.products 
    : (banner.productId ? [banner.productId] : []);

  if (productsToProcess && productsToProcess.length > 0) {
    let addedCount = 0;
    productsToProcess.forEach((p: any) => {
      const productObj = typeof p === 'string' || (p && !p.name) 
        ? products.value.find(prod => prod._id === p || prod._id === p?.toString()) 
        : p;
        
      if (productObj) {
        addToCart(productObj);
        addedCount++;
      }
    });
    
    if (addedCount > 0) {
      showToast(`${addedCount} item${addedCount > 1 ? 's' : ''} from ${banner.title} added to cart!`, 'success');
      showMobileCartDrawer.value = true;
    } else {
      showToast(`${banner.title} — ${banner.description}`, 'success');
    }
  } else if (banner.link) {
    navigateTo(banner.link, { external: true });
  } else {
    showToast(`${banner.title} — ${banner.description}`, 'success');
  }
};

const addNewPack = (vendorId: string) => {
  cart.addPack(vendorId);
  showToast(`New ${packTerm.value.toLowerCase()} added`, 'success');
};

const duplicatePack = (vendorId: string, pack: any) => {
  cart.duplicatePack(vendorId, pack.id);
  showToast(`${packTerm.value} duplicated`, 'success');
};

const scrollToCategory = (cat: string) => {
  activeCategory.value = cat;
  if (!cat) {
    window.scrollTo({ top: 350, behavior: 'smooth' });
    return;
  }
  const element = document.getElementById(cat.toLowerCase().replace(/\s+/g, '-'));
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const handleStartGroupOrder = () => {
  if (isGroupOrderActiveForThisVendor.value) {
    if (isHost.value) {
      showHostInstructionsModal.value = true;
    } else {
      showGuestInstructionsModal.value = true;
    }
  } else {
    groupName.value = '';
    showGroupNamingModal.value = true;
  }
};

const confirmStartGroupOrder = async () => {
  if (!groupName.value.trim() || groupLoading.value) return;
  try {
    await createGroupOrder(vendor.value._id, groupName.value);
    showGroupNamingModal.value = false;
    showHostInstructionsModal.value = true;
    syncWithCart(vendor.value._id);
  } catch (e) {
    console.error('Failed to start group order', e);
    showToast('Failed to start group order', 'error');
  }
};

const copyInviteLink = () => {
  const host = window.location.host;
  let baseUrl = window.location.origin;
  if (!host.includes('localhost') && !host.includes('127.0.0.1')) {
    baseUrl = 'https://www.erranders.org';
  }
  const vendorTarget = vendor.value?._id || route.params.id;
  const link = `${baseUrl}/vendors/${vendorTarget}?group=${activeCode.value}`;
  navigator.clipboard.writeText(link);
  showToast('Invite link copied to clipboard! Friends can add items from any store.', 'success');
};

const confirmLeaveGroup = async () => {
  if (isLeaving.value) return;
  isLeaving.value = true;
  try {
    await leaveGroupOrder();
    showToast('You have successfully left the group order', 'success');
    showLeaveConfirmationModal.value = false;
  } catch (e: any) {
    showToast(e.response?.data?.message || 'Failed to leave the group order', 'error');
  } finally {
    isLeaving.value = false;
  }
};

const isProductOutOfStock = (product: any) => {
  return product.isAvailable === false || (product.trackStock && (product.stockQuantity || product.inStock || 0) <= 0) || product.publishItem === false;
};

const notifyRestock = async (productId: string) => {
  if (!user.value) {
    showToast('Please log in to receive restock notifications', 'error');
    return;
  }
  try {
    const res = await menu_items_api.notifyRestock(productId);
    showToast(res?.data?.message || 'We will notify you when this is restocked', 'success');
  } catch (err: any) {
    showToast(err?.response?.data?.message || 'Failed to set restock notification', 'error');
  }
};

const handleScroll = () => {
  scrolled.value = window.scrollY > 200;
  
  const sections = categories.value.map(cat => ({
    id: cat,
    el: document.getElementById(cat.toLowerCase().replace(/\s+/g, '-'))
  }));
  const scrollPosition = window.scrollY + 180;
  for (const section of sections) {
    if (section.el && section.el.offsetTop <= scrollPosition && (section.el.offsetTop + section.el.offsetHeight) > scrollPosition) {
      activeCategory.value = section.id;
      break;
    }
  }
};

onMounted(async () => {
  cart.initCart();
  menuLoading.value = true;
  try {
    const paramId = route.params.id as string;
    let productsRes: any = { data: [] };
    let topPicksRes: any = { data: [] };
    let packsRes: any = { data: [] };

    if (isFoodVendor.value) {
      try {
        productsRes = await menu_items_api.getByVendor(vendor.value._id);
        topPicksRes = await menu_items_api.getTopPicks(vendor.value._id);
      } catch (e) {
        console.error('Failed to fetch menu items', e);
      }
      
      try {
        const addOnsRes = await menu_items_api.getAddOns(vendor.value._id);
        if (addOnsRes && addOnsRes.data && Array.isArray(addOnsRes.data)) {
          addOnsRes.data.forEach((group: any) => {
            if (group.options && Array.isArray(group.options)) {
              group.options.forEach((opt: any) => {
                if (!productsRes.data) productsRes.data = [];
                productsRes.data.push({
                  _id: opt._id,
                  name: opt.name,
                  price: opt.price,
                  categoryId: { name: group.name },
                  isAvailable: opt.isAvailable !== false,
                  image: '/placeholder-food.jpg',
                  description: `Add-on from ${group.name}`,
                  isAddOn: true
                });
              });
            }
          });
        }
      } catch (e) {
        console.error('Failed to fetch add-ons', e);
      }
      
      try {
        packsRes = await menu_items_api.getPacks(vendor.value._id);
      } catch (e) {
        console.error('Failed to fetch packs', e);
      }

      // Fallback: If no products found via menu_items_api, try products_api
      if (!productsRes?.data || productsRes.data.length === 0) {
        try {
          const fallbackRes = await products_api.getByVendor(vendor.value._id);
          if (fallbackRes?.data && fallbackRes.data.length > 0) {
            productsRes = fallbackRes;
            const fbTopPicks = await products_api.getTopPicks(vendor.value._id);
            if (fbTopPicks?.data) topPicksRes = fbTopPicks;
            const fbPacks = await products_api.getPacks(vendor.value._id);
            if (fbPacks?.data) packsRes = fbPacks;
          }
        } catch (_) {}
      }
      
    } else {
      try {
        productsRes = await products_api.getByVendor(vendor.value._id);
        topPicksRes = await products_api.getTopPicks(vendor.value._id);
        packsRes = await products_api.getPacks(vendor.value._id);
      } catch (e) {
        console.error('Failed to fetch products', e);
      }

      // Fallback: If no products found via products_api, try menu_items_api
      if (!productsRes?.data || productsRes.data.length === 0) {
        try {
          const fallbackRes = await menu_items_api.getByVendor(vendor.value._id);
          if (fallbackRes?.data && fallbackRes.data.length > 0) {
            productsRes = fallbackRes;
            const fbTopPicks = await menu_items_api.getTopPicks(vendor.value._id);
            if (fbTopPicks?.data) topPicksRes = fbTopPicks;
            const fbPacks = await menu_items_api.getPacks(vendor.value._id);
            if (fbPacks?.data) packsRes = fbPacks;
          }
        } catch (_) {}
      }
    }
    products.value = productsRes.data || [];
    topPicks.value = topPicksRes.data || [];
    packs.value = packsRes?.data || [];
    const uniqueCats = [...new Set(products.value.map((p: any) => {
      if (p.isAddOn) return p.categoryId?.name ? toTitleCase(p.categoryId.name) : 'Add-ons';
      const catObj = p.categoryId || p.category;
      let catName = 'Other';
      if (typeof catObj === 'object' && catObj !== null) {
        catName = catObj.name || 'Other';
      } else if (catObj) {
        catName = catObj;
      }
      return toTitleCase(catName);
    }).filter(Boolean))];
    // categories are now computed dynamically
    if (uniqueCats.length > 0) activeCategory.value = uniqueCats[0] as string;
    
    // Auto-open product or pack modal if query param is present (for landing page promos)
    if (route.query.packId) {
      const pId = route.query.packId as string;
      const foundPack = packs.value.find((p: any) => p._id === pId);
      if (foundPack) {
        setTimeout(() => openProductModal(foundPack), 300);
      }
    } else if (route.query.productId) {
      const pId = route.query.productId as string;
      const foundProd = products.value.find((p: any) => p._id === pId) || topPicks.value.find((p: any) => p._id === pId);
      if (foundProd) {
        setTimeout(() => openProductModal(foundProd), 300);
      }
    }
    window.addEventListener('scroll', handleScroll);
    checkIfFavorited();
    if (route.query.group) {
      await handleJoinGroup(route.query.group as string);
    } else if (activeCode.value && (!groupOrder.value || groupOrder.value.inviteCode !== activeCode.value)) {
      try {
        await fetchGroupOrder(activeCode.value);
      } catch (e) {
        console.error('Failed to fetch active group order', e);
      }
    }

    // Clean up the URL visually if loaded via subdomain
    if (process.client && paramId) {
      const host = window.location.hostname;
      const parts = host.split('.');
      if (parts.length >= 3 && parts[0] === paramId) {
        window.history.replaceState(window.history.state, '', '/');
      }
    }
  } catch (e) {
    console.error('API Error in Detail page', e);
    products.value = products.value.length ? products.value : [];
  } finally {
    menuLoading.value = false;
  }
});

const handleJoinGroup = async (code: string) => {
  const alreadyJoined = Boolean(
    groupOrder.value?.inviteCode === code &&
    (getMyStatus.value || isHost.value)
  );
  try {
    await joinGroupOrder(code);
    if (!alreadyJoined && !isHost.value) {
      showGuestInstructionsModal.value = true;
    }
    // Only push a real local cart into the group. An empty local cart here is
    // usually just "this device has not added anything yet" — pushing it clears
    // the items this participant already added from another device/create flow.
    if (globalItemCount.value > 0) {
      syncWithCart(vendor.value?._id);
    }
  } catch (e) {
    console.error('Failed to join group order', e);
    showToast('Failed to join group order. Invalid or expired code.', 'error');
  }
};

let vendorCartSyncTimer: any = null;
watch(
  () => cart.carts.value,
  () => {
    if (isGroupOrderActiveForThisVendor.value) {
      clearTimeout(vendorCartSyncTimer);
      vendorCartSyncTimer = setTimeout(() => {
        syncWithCart(vendor.value?._id);
      }, 250);
    }
  },
  { deep: true }
);

const goToGroupCheckout = () => {
  if (!canCheckout.value) return;
  // Follow the normal flow into the group cart first so the host reviews the
  // group's items before entering Checkout, just like a solo basket.
  router.push({ path: '/cart', query: { group: activeCode.value } });
};

const handleCheckoutGroupOrder = () => {
  goToGroupCheckout();
};

// shareStore has been replaced by the ShareModal

// Combos & Promos Horizontal Scroll Handling for Desktop
const combosScrollContainer = ref<HTMLElement | null>(null);

const scrollCombos = (direction: 'left' | 'right') => {
  if (!combosScrollContainer.value) return;
  const scrollAmount = 340;
  combosScrollContainer.value.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth'
  });
};

const handleCombosWheel = (e: WheelEvent) => {
  if (!combosScrollContainer.value) return;
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    const maxScroll = combosScrollContainer.value.scrollWidth - combosScrollContainer.value.clientWidth;
    if (maxScroll > 0) {
      combosScrollContainer.value.scrollLeft += e.deltaY * 0.9;
    }
  }
};

let isCombosDragging = false;
let combosStartX = 0;
let combosScrollStart = 0;

const startCombosDrag = (e: MouseEvent) => {
  if (!combosScrollContainer.value) return;
  isCombosDragging = true;
  combosStartX = e.pageX - combosScrollContainer.value.offsetLeft;
  combosScrollStart = combosScrollContainer.value.scrollLeft;
};

const stopCombosDrag = () => {
  isCombosDragging = false;
};

const doCombosDrag = (e: MouseEvent) => {
  if (!isCombosDragging || !combosScrollContainer.value) return;
  e.preventDefault();
  const x = e.pageX - combosScrollContainer.value.offsetLeft;
  const walk = (x - combosStartX) * 1.5;
  combosScrollContainer.value.scrollLeft = combosScrollStart - walk;
};

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  cleanupEventListeners();
});


</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

.custom-desktop-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.4) transparent;
}
.custom-desktop-scrollbar::-webkit-scrollbar {
  height: 6px;
}
.custom-desktop-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-desktop-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.4);
  border-radius: 9999px;
}
.custom-desktop-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: rgba(156, 163, 175, 0.8);
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.animate-slide-up-mobile {
  animation: slideUpMobile 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes slideUpMobile {
  from { opacity: 0; transform: translateY(100%); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-zoom-in {
  animation: zoomIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes zoomIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
</style>

<style scoped>
/* STOREFRONT — clean white-first direction. Palette comes from assets/css/theme.css. */

.vendor-profile-page {
  --vp-bg: #ffffff;
  --vp-surface: #ffffff;
  --vp-soft: #f8fafc;
  --vp-line: #e5e7eb;
  --vp-control-border: #d1d5db;
  --vp-ink: #111827;
  --vp-mute: #57534e;
  background: var(--vp-bg);
  color: var(--vp-ink);
  scroll-padding-top: 132px;
}

:global(html.dark) .vendor-profile-page {
  --vp-bg: var(--bg);
  --vp-surface: var(--card);
  --vp-soft: #26221f;
  --vp-line: var(--line);
  --vp-control-border: var(--line);
  --vp-ink: var(--ink);
  --vp-mute: var(--mute);
}

.vendor-shell {
  background: var(--vp-bg);
  color: var(--vp-ink);
  overflow-anchor: none;
}

/* Category headers: chunky and tight, with the count as information rather than decoration. */
:deep(section h2) {
  font-weight: 800;
  letter-spacing: -0.025em;
}

/* Search and category chips share one shape. */
:deep(input[type='text']),
:deep(input[type='search']) {
  border-color: var(--vp-control-border);
  background: var(--vp-surface);
  color: var(--vp-ink);
}

/* Product cards: one border, one radius, one hover. */
:deep(.grid > div.group),
:deep(.space-y-3 > div.group) {
  border-color: var(--vp-line);
  background: var(--vp-surface);
  border-radius: 16px;
}

:deep(.grid > div.group:hover),
:deep(.space-y-3 > div.group:hover) {
  border-color: var(--accent);
}

/* The cart panel reads as a card, not a floating sheet. */
:deep(.lg\:col-span-4 > div) {
  border-color: var(--vp-line);
  background: var(--vp-surface);
}

/* ─── Hero ───
   Crisp white header wrapper with high-contrast controls above the framed vendor showcase. */
.hero {
  max-width: 1400px;
  margin: 0 auto;
  padding: 12px 16px 10px;
  background: var(--vp-bg);
}

.hero-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.hero-nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--vp-control-border);
  background: var(--vp-surface);
  color: var(--vp-ink);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.hero-nav-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.hero-actions-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hero-btn {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 1px solid var(--vp-control-border);
  background: var(--vp-surface);
  color: var(--vp-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.hero-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.hero-btn .saved {
  fill: #e11d48;
  color: #e11d48;
}

.hero-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  display: grid;
  place-items: center;
  padding: 0 4px;
  border: 2px solid var(--vp-surface);
}

.hero-card {
  position: relative;
  border-radius: 20px;
  border: 1px solid var(--vp-line);
  background: var(--vp-surface);
  overflow: hidden;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 8px 24px -14px rgba(15, 23, 42, 0.08);
}

.hero-media {
  position: relative;
  height: 116px;
  overflow: hidden;
  background: var(--vp-soft);
}

@media (min-width: 768px) {
  .hero-media {
    height: 156px;
  }
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    var(--vp-surface) 0%,
    color-mix(in srgb, var(--vp-surface) 35%, transparent) 24%,
    transparent 60%
  );
}

.hero-dim {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, var(--vp-surface) 45%, transparent);
}

.hero-ribbon {
  height: 44px;
  background: linear-gradient(
    120deg,
    color-mix(in srgb, var(--accent) 10%, var(--vp-surface)) 0%,
    var(--vp-surface) 58%,
    var(--vp-soft) 100%
  );
  border-bottom: 1px solid var(--vp-line);
}

.hero-body {
  position: relative;
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: var(--vp-surface);
}

.hero-body.has-banner {
  padding-top: 10px;
}

@media (min-width: 768px) {
  .hero-body {
    padding: 18px 24px 20px;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
  }

  .hero-body.has-banner {
    padding-top: 14px;
  }
}

.id-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  min-width: 0;
  flex: 1;
}

.logo {
  position: relative;
  width: 60px;
  height: 60px;
  margin-top: -28px;
  border-radius: 16px;
  overflow: hidden;
  flex: none;
  border: 3px solid var(--vp-surface);
  background: var(--vp-surface);
  box-shadow: 0 4px 12px -2px rgba(15, 23, 42, 0.12), 0 0 0 1px var(--vp-line);
}

@media (min-width: 768px) {
  .logo {
    width: 68px;
    height: 68px;
    margin-top: -34px;
    border-radius: 18px;
  }
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.id-main {
  min-width: 0;
  flex: 1;
}

.name-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.shop-name {
  margin: 0;
  font-size: clamp(20px, 2.8vw, 26px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--vp-ink);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin-top: 7px;
}

.state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
}

.state.open {
  background: #dcfce7;
  color: #166534;
}

:global(html.dark) .state.open {
  background: var(--green-soft);
  color: #86efac;
}

.state.shut {
  background: var(--vp-soft);
  color: var(--vp-mute);
  border: 1px solid var(--vp-line);
}

.state .dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: currentColor;
}

.meta-link,
.meta-plain {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--vp-mute);
}

.meta-link {
  border: 0;
  background: transparent;
  cursor: pointer;
  padding: 0;
  color: var(--vp-ink);
  font-weight: 700;
}

.meta-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.meta-link .count {
  color: var(--vp-mute);
  font-weight: 600;
}

.meta-link svg {
  color: #d97706;
  fill: #d97706;
}

.shop-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-line);
}

@media (min-width: 768px) {
  .shop-actions {
    flex: none;
    padding-top: 0;
    border-top: 0;
  }
}

.shop-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  border-radius: 12px;
  border: 1px solid var(--vp-control-border);
  background: var(--vp-surface);
  color: var(--vp-ink);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.shop-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 5%, var(--vp-surface));
}

.shop-btn.on {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.shop-btn.pharmacist {
  border-color: #bbf7d0;
  background: #dcfce7;
  color: #166534;
}

.shop-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--vp-line);
  color: var(--vp-mute);
  font-size: 12px;
  font-weight: 700;
  background: var(--vp-soft);
}

/* ─── Category chips ─── */
.cat-chip {
  flex: none;
  padding: 8px 15px;
  border-radius: 999px;
  border: 1px solid var(--vp-control-border);
  background: var(--vp-surface);
  color: var(--vp-mute);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.cat-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.cat-chip.on {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
  box-shadow: 0 3px 10px -2px color-mix(in srgb, var(--accent) 35%, transparent);
}

/* ─── Category headers ─── */
.cat-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.cat-title {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.cat-count {
  font-size: 14px;
  font-weight: 650;
  color: var(--mute);
}

/* ─── Product card ─── */
.pcard {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--card);
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.pcard:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.pcard-media {
  position: relative;
  width: 100%;
  height: 176px;
  overflow: hidden;
  background: var(--bg);
}

@media (min-width: 640px) {
  .pcard-media {
    height: 192px;
  }
}

.pcard-body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
  padding: 14px;
}

.pcard-name {
  margin: 0 0 4px;
  font-size: 15.5px;
  font-weight: 750;
  line-height: 1.25;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pcard-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--mute);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pcard-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

/* ─── Sticky category bar (state-aware progressive enhancement + clean white surface) ─── */
.cat-bar {
  position: sticky;
  z-index: 30;
  container-type: scroll-state;
  container-name: vendor-cat-bar;
}

.cat-bar-inner {
  background: color-mix(in srgb, var(--vp-bg) 96%, transparent);
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--vp-line);
  border-bottom: 1px solid var(--vp-line);
  transition: box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

@container vendor-cat-bar scroll-state(stuck: top) {
  .cat-bar-inner {
    background: var(--vp-bg);
    box-shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.14);
  }
}

.cat-bar.is-stuck .cat-bar-inner {
  background: var(--vp-bg);
  box-shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.12);
}

.cat-search {
  display: block;
  width: 100%;
  padding: 10px 36px 10px 38px;
  border-radius: 12px;
  border: 1px solid var(--vp-control-border);
  background: var(--vp-soft);
  color: var(--vp-ink);
  font-size: 14.5px;
  outline: none;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.cat-search::placeholder {
  color: var(--vp-mute);
}

.cat-search:focus {
  border-color: var(--accent);
  background: var(--vp-surface);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16);
}

/* ─── Overlay shell ───
   Every modal and drawer uses this, so they cannot drift apart: one scrim, one radius, one close
   affordance, one scroll area. */
.sheet-overlay {
  position: fixed;
  inset: 0;
  z-index: 110;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: var(--overlay);
  backdrop-filter: blur(4px);
  overflow: hidden;
  overscroll-behavior: contain;
}

@media (min-width: 768px) {
  .sheet-overlay {
    align-items: center;
    padding: 16px;
  }
}

.sheet-overlay.tall {
  align-items: stretch;
  padding: 0;
}

@media (min-width: 768px) {
  .sheet-overlay.tall {
    align-items: center;
    padding: 16px;
  }
}

.sheet {
  position: relative;
  width: 100%;
  max-height: 90dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 20px 20px 0 0;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
}

@media (min-width: 768px) {
  .sheet {
    border-radius: 20px;
    max-height: 86dvh;
  }
}

/* Full-height sheet for the phone cart. */
.sheet-full {
  position: fixed;
  inset: 0;
  z-index: 101;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: var(--card);
  color: var(--ink);
}

/* ─── Cart panel and group card ───
   Same surface, same border, same type as the rest of the app. */
.cart-from {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 700;
  color: var(--mute);
}

.group-title {
  margin: 0;
  font-size: 15px;
  font-weight: 750;
  color: var(--ink);
}

/* ─── Mobile cart drawer ───
   Explicit surfaces, so dark mode is a hierarchy rather than one flat grey. */
.cart-drawer {
  background: var(--card);
  color: var(--ink);
}

.drawer-head {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--card);
  border-bottom: 1px solid var(--line);
}

.pack-label {
  margin: 0 0 8px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--mute);
}

/* The close button in the drawer head. */
.cart-drawer .drawer-head + * {
  background: transparent;
}

.cart-drawer :deep(.bg-gray-50\/50) {
  background: color-mix(in srgb, var(--card) 88%, var(--ink));
}

/* Product details modal: full-screen on mobile (<768px) with docked footer; centered auto-height dialog on md+. */
.sheet-overlay.tall .product-detail-sheet {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  overscroll-behavior: contain;
}

.product-sheet-body {
  overscroll-behavior: contain;
}

.product-sheet-footer {
  background: var(--card);
  border-color: var(--line);
  gap: 12px;
}
.product-sheet-total { min-width: 0; flex: 1 1 auto; }
.product-sheet-price { flex-wrap: nowrap; white-space: nowrap; }
.product-sheet-oos-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex: 0 0 auto; }
.product-sheet-oos-label { white-space: nowrap; }
.product-sheet-notify-btn { white-space: nowrap; flex: none; }
@media (max-width: 480px) {
  .product-sheet-footer.is-oos { flex-wrap: wrap; align-items: stretch; gap: 10px; }
  .product-sheet-footer.is-oos .product-sheet-total { flex: 1 1 100%; width: 100%; }
  .product-sheet-footer.is-oos .product-sheet-oos-actions { flex: 1 1 100%; width: 100%; justify-content: space-between; }
  .product-sheet-footer.is-oos .product-sheet-notify-btn { flex: 1 1 auto; }
}

@media (max-width: 767px) {
  .sheet-overlay.tall {
    align-items: stretch;
    padding: 0;
  }

  .sheet-overlay.tall .product-detail-sheet {
    width: 100%;
    height: 100dvh;
    min-height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
    border: 0;
  }

  .product-sheet-close {
    top: max(16px, env(safe-area-inset-top));
  }

  /* The add-to-cart bar sits cleanly above the home indicator without any gap underneath. */
  .product-sheet-footer {
    padding-bottom: calc(14px + env(safe-area-inset-bottom));
  }
}

@media (min-width: 768px) {
  .sheet-overlay.tall .product-detail-sheet {
    height: auto;
    max-height: 88dvh;
    border-radius: 20px;
    border: 1px solid var(--line);
  }
}

/* ─── Hero on a phone ─── */
@media (max-width: 640px) {
  .hero {
    padding: 10px 12px 8px;
  }

  .hero-topbar {
    margin-bottom: 10px;
  }

  .hero-btn,
  .hero-nav-btn {
    height: 36px;
    border-radius: 10px;
  }

  .hero-btn {
    width: 36px;
  }

  .hero-card {
    border-radius: 18px;
  }

  .hero-media {
    height: 104px;
  }

  .hero-ribbon {
    height: 36px;
  }

  .hero-body {
    padding: 14px;
    gap: 12px;
  }

  .hero-body.has-banner {
    padding-top: 8px;
  }

  .logo {
    width: 52px;
    height: 52px;
    margin-top: -24px;
    border-radius: 14px;
  }

  .shop-name {
    font-size: 19px;
    line-height: 1.18;
  }

  /* State, rating and time wrap cleanly rather than being squeezed. */
  .meta {
    gap: 6px 10px;
    margin-top: 6px;
  }

  .state,
  .meta-link,
  .meta-plain {
    font-size: 12.5px;
  }

  .shop-actions {
    gap: 8px;
    padding-top: 10px;
  }

  .shop-btn {
    flex: 1 1 auto;
    justify-content: center;
    padding: 10px 12px;
    font-size: 13.5px;
  }
}

/* The pack badge: an icon that cannot disappear into a white square. */
.pack-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: var(--orsoft);
  color: var(--accent);
  flex: none;
}

.pack-icon :deep(svg) {
  color: var(--accent) !important;
  stroke: var(--accent) !important;
}


/* ===== Store menu redesign ===== */
.vendor-profile-page { background-color: #fdf6ef; background-image: radial-gradient(rgba(105,72,38,.13) 1px, transparent 1px); background-size: 22px 22px; --vp-bg: transparent; --vp-surface: #fffdf9; --vp-soft: #f7eee4; --vp-line: #e8ded2; --vp-control-border: #e4d8ca; --vp-ink: #17110c; --vp-mute: #827365; }
.vendor-shell { background: transparent; }
.vendor-profile-page :deep(.max-w-\[1400px\]) { max-width: 1260px !important; }
.vendor-profile-page { padding-top: 18px; }
/* The product column must be allowed to shrink beside the cart aside; otherwise the
   horizontal packs rail forces the whole main column to its content width on desktop. */
.vendor-profile-page .flex-1.space-y-10 { min-width: 0; }
.hero { max-width: 1260px; margin: 0 auto; padding: 0 16px 10px; background: transparent; }
.hero-topbar { max-width: 1260px; margin: 0 auto 16px; padding: 0; }
.hero-nav-btn { height: 38px; padding: 0 15px; border: 1px solid #e4d8ca; border-radius: 999px; background: #fffdf9; color: #17110c; font-size: 11px; font-weight: 800; }
.hero-actions-right { gap: 6px; }
.hero-btn { width: 40px; height: 40px; border: 0; border-radius: 999px; background: #17110c; color: #fff; }
.hero-btn:hover { background: #33261b; }
.hero-badge { top: -3px; right: -3px; min-width: 18px; height: 18px; border: 2px solid #fdf6ef; background: #f26a2e; color: #17110c; font-size: 8px; font-weight: 900; }
.hero-card { border: 1px solid #e9dfd2; border-radius: 23px; background: #fffdf9; box-shadow: 0 8px 24px rgba(50,30,12,.06); }
.hero-media { height: 218px; background: #f1e8dc; }
.hero-body { padding: 14px 20px 16px; background: #fffdf9; }
.hero-body.has-banner { padding-top: 12px; }
.id-row { align-items: flex-start; gap: 14px; }
.logo { width: 78px; height: 78px; margin-top: -39px; border: 4px solid #fffdf9; border-radius: 18px; background: #fff; box-shadow: 0 8px 18px rgba(50,30,12,.08); }
.shop-name { margin: 0; color: #17110c; font-size: clamp(30px, 3.2vw, 42px); line-height: .95; font-weight: 900; letter-spacing: -.06em; }
.shop-name em { color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; letter-spacing: -.04em; }
.name-line { gap: 8px; align-items: center; }
.shop-tag { border: 1px solid #f4d7c4; border-radius: 999px; background: #fff1e7; padding: 5px 10px; color: #7d3d20; font-size: 9px; font-weight: 800; }
.shop-tag:first-of-type { background: #fffdf9; border-color: #eadfd2; color: #3e3329; }
.meta { margin-top: 8px; gap: 7px 9px; }
.state { padding: 5px 10px; font-size: 9px; font-weight: 900; }
.state.open { background: #e5f8ec; color: #22854d; }
.meta-link, .meta-plain { font-size: 10px; font-weight: 800; color: #746657; }
.meta-link { color: #17110c; }
.shop-actions { padding-top: 10px; gap: 8px; }
.shop-btn { border: 1px solid #e2d6c8; border-radius: 999px; background: #fffdf9; padding: 9px 14px; color: #17110c; font-size: 10px; font-weight: 900; }
.kicker, .hero-kicker { color: #f26a2e; }
.cat-bar-inner { border: 0; background: transparent; backdrop-filter: none; }
.cat-bar.is-stuck .cat-bar-inner, .cat-bar-inner { background: color-mix(in srgb, #fdf6ef 94%, transparent); box-shadow: none; }
.cat-search { height: 42px; border: 1px solid #e7ddd1; border-radius: 14px; background: #fffdf9; color: #17110c; font-size: 11px; font-weight: 700; }
.cat-chip { border: 1px solid #e7ddd1; background: #fffdf9; padding: 8px 14px; color: #6f6154; font-size: 11px; font-weight: 800; }
.cat-chip.on { border-color: #f26a2e; background: #f26a2e; color: #fff; }
.cat-head { margin-bottom: 16px; }
.cat-title { color: #17110c; font-size: clamp(27px, 3vw, 36px); line-height: .95; font-weight: 900; letter-spacing: -.06em; }
.cat-title em { color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; letter-spacing: -.04em; }
.cat-count { color: #8e7f71; font-size: 10px; font-weight: 700; }
.vendor-profile-page aside { width: 360px !important; position: sticky; top: 78px; align-self: flex-start; }
@media (min-width: 1280px) {
  .vendor-profile-page aside { width: 400px !important; }
}
.packs-card { border: 1px solid #e8ded2 !important; border-radius: 18px !important; background: #fffdf9 !important; box-shadow: 0 7px 20px rgba(50,30,12,.05) !important; }
.packs-card > div:first-child { background: #fffdf9 !important; border-bottom-color: #eee4d8 !important; padding: 16px 20px !important; }
.packs-title { color: #8f7f70 !important; font-size: 11px !important; font-weight: 900 !important; letter-spacing: .12em; text-transform: uppercase; }
.packs-cta { background: #f26a2e !important; border: 0 !important; border-radius: 12px !important; color: #fff !important; font-size: 12px !important; font-weight: 900 !important; padding: 13px !important; }
.pcard { border: 1px solid #e8ded2; border-radius: 17px; background: #fff; box-shadow: 0 6px 17px rgba(50,30,12,.04); }
.pcard-media { height: 188px; background: #f1e8dc; }
.pcard-body { padding: 12px 12px 13px; }
.pcard-name { margin-bottom: 0; font-size: 15px; font-weight: 900; letter-spacing: -.025em; color: #17110c; }
.pcard-desc { display: none; }
.pcard-foot { margin-top: 9px; padding-top: 0; border-top: 0; align-items: flex-end; }
.pcard-foot .pcard-qty-btn, .pcard-foot .pcard-add-btn { width: 34px !important; height: 34px !important; border: 0 !important; border-radius: 999px !important; background: #17110c !important; color: #fff !important; }
.pcard-foot .pcard-qty-btn:hover, .pcard-foot .pcard-add-btn:hover { background: #f26a2e !important; }
.pcard-foot .pcard-notify-btn { width: auto !important; height: 34px !important; border: 0 !important; border-radius: 999px !important; background: #f1e9e1 !important; color: #5c4d40 !important; padding: 0 12px !important; white-space: nowrap; }
.pcard-foot .pcard-notify-btn:hover { background: #fff0df !important; color: #b34612 !important; }
.pcard-foot .pcard-notify-label { display: inline !important; margin: 0 !important; color: inherit !important; font-size: 10px !important; font-weight: 700 !important; }
.pcard-out .pcard-foot { align-items: flex-start; }
.pcard-out .pcard-foot > div:first-child { flex: 1 1 auto; min-width: 0; }
.pcard-out .pcard-foot > div:last-child { flex: 0 0 auto; }
.pcard-media :deep(img), .pcard-media :deep(video) { width: 100%; height: 100%; object-fit: cover; }
.mobile-packs-bar button { border: 0 !important; border-radius: 14px !important; background: #f26a2e !important; color: #fff !important; box-shadow: 0 12px 26px rgba(242,106,46,.24) !important; }
.mobile-packs-bar button p { color: #fff !important; }
.mobile-packs-bar button .text-white\/70 { color: rgba(255,255,255,.78) !important; }
.mobile-packs-bar button .bg-white\/20 { background: rgba(255,255,255,.2) !important; color: #fff !important; }
@media (min-width: 768px) {
  .hero-body { padding: 14px 20px 17px; }
  .pcard-media { height: 202px; }
}
@media (max-width: 767px) {
  .vendor-profile-page { padding-top: 10px; }
  .hero { padding: 0 12px 8px; }
  .hero-topbar { margin-bottom: 9px; }
  .hero-nav-btn { height: 36px; padding: 0 13px; background: #fffdf9; }
  .hero-btn { width: 37px; height: 37px; }
  .hero-card { border-radius: 19px; }
  .hero-media { height: 184px; }
  .hero-body { padding: 11px 13px 14px; gap: 11px; }
  .logo { width: 65px; height: 65px; margin-top: -32px; border-width: 3px; border-radius: 15px; }
  .shop-name { font-size: 31px; }
  .name-line { gap: 6px; }
  .shop-tag { padding: 4px 8px; font-size: 8px; }
  .meta { gap: 6px 8px; margin-top: 7px; }
  .meta-link, .meta-plain { font-size: 9px; }
  .shop-actions { padding-top: 10px; }
  .shop-btn { width: 100%; justify-content: center; padding: 10px 14px; font-size: 10px; }
  .vendor-profile-page aside { width: 100% !important; position: static; }
  .vendor-profile-page .cat-bar { top: 0 !important; }
  .cat-bar-inner { border: 0; }
  .cat-search { height: 41px; font-size: 11px; }
  .cat-chip { padding: 8px 12px; font-size: 10px; }
  .cat-title { font-size: 28px; }
  .cat-count { font-size: 9px; }
  .pcard { border-radius: 15px; }
  .pcard-media { height: 126px; }
  .pcard-body { padding: 9px 9px 10px; }
  .pcard-name { font-size: 11.5px; }
  .pcard-foot { margin-top: 7px; }
  .pcard-foot .pcard-qty-btn, .pcard-foot .pcard-add-btn { width: 29px !important; height: 29px !important; }
  .mobile-packs-bar { bottom: 20px !important; padding: 0 12px !important; }
  .mobile-packs-bar button { padding: 13px 17px !important; border-radius: 13px !important; }
}


/* Name spacing and mobile title fit (matches reference) */
.shop-name em { margin-left: .08em; }
.meta .shop-tag.on-campus { border: 1px solid #f0d8c7; background: #fff5ec; color: #7b4225; padding: 4px 9px; font-size: 8px; font-weight: 800; }
@media (max-width: 767px) {
  .hero-body { padding-top: 10px; }
  .id-row { gap: 10px; }
  .shop-name { font-size: 27px; line-height: .96; letter-spacing: -.065em; }
  .shop-name em { margin-left: .04em; }
}


/* Dotted subtotal leader in the packs panel */
.packs-subtotal { position: relative; padding: 3px 0; }
.packs-subtotal::before { content: ''; position: absolute; left: 0; right: 0; bottom: 6px; border-bottom: 2px dotted #d8c9ba; z-index: 0; }
.packs-subtotal > span { position: relative; z-index: 1; background: #fffdf9; padding-right: 9px; }
.packs-subtotal > span:last-child { padding: 0 0 0 9px; }


/* Keep quantity controls inside narrow mobile product cards */
@media (max-width: 767px) {
  .pcard-foot { flex-wrap: wrap; gap: 6px 4px; align-items: center; }
  .pcard-foot > div:first-child { flex: 1 1 70px; min-width: 0; }
  .pcard-foot > div:last-child { margin-left: auto; flex: 0 1 auto; min-width: 0; max-width: 100%; }
  .pcard-foot .pcard-qty-wrap { gap: 2px !important; height: 32px !important; padding-left: 3px !important; padding-right: 3px !important; }
  .pcard-foot .pcard-qty-wrap button { width: 24px !important; height: 24px !important; flex: none; }
  .pcard-foot .pcard-qty-wrap span { width: 12px !important; min-width: 12px !important; font-size: 11px !important; }
}
</style>
