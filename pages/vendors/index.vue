<template>
  <div class="stores">
    <!-- Sticky app-style header -->
    <header class="s-top">
      <div class="s-topbar">
        <button type="button" class="s-icon s-back" aria-label="Back" @click="routerBack()">
          <ArrowLeft class="w-5 h-5" aria-hidden="true" />
        </button>
        <div class="s-top-title">
          <b>{{ directoryLabel }} at {{ campusName }}</b>
          <small v-if="activeDirectoryTab === 'stores'">{{ openCount }} open now, {{ closedCount }} closed</small>
          <small v-else>Verified providers</small>
        </div>
        <div class="search s-search" role="search">
          <Search class="search-icon" aria-hidden="true" />
          <input v-model="activeSearchQuery" type="search" class="search-input" :placeholder="searchPlaceholder" :aria-label="searchAriaLabel" />
        </div>
        <NuxtLink :to="activeGroupCode ? `/cart?group=${activeGroupCode}` : '/cart'" class="s-icon s-cart" aria-label="Cart">
          <ShoppingBag class="w-5 h-5" aria-hidden="true" />
          <span v-if="cartCount > 0" class="cart-dot">{{ cartCount }}</span>
        </NuxtLink>
        <NuxtLink to="/dashboard" class="s-avatar" aria-label="Your account">
          <img v-if="user?.avatar" :src="user.avatar" alt="" />
          <span v-else>{{ (user?.firstName || 'E').charAt(0).toUpperCase() }}</span>
        </NuxtLink>
      </div>
      <div class="s-mobile-search">
        <div class="search" role="search">
          <Search class="search-icon" aria-hidden="true" />
          <input v-model="activeSearchQuery" type="search" class="search-input" :placeholder="searchPlaceholder" :aria-label="searchAriaLabel" />
        </div>
      </div>
    </header>

    <main class="inner">
      <section class="s-hero">
        <p class="s-eyebrow">DELIVERING TO {{ campusName }}</p>
        <div class="s-hero-row">
          <h1>{{ directoryLabel }} at <em>{{ campusName }}.</em></h1>
          <div class="s-switch" role="tablist" aria-label="Directory view">
            <button type="button" class="s-switch-btn" :class="{ on: activeDirectoryTab === 'stores' }" role="tab" :aria-selected="activeDirectoryTab === 'stores'" @click="activeDirectoryTab = 'stores'">
              <Store class="h-4 w-4" aria-hidden="true" /> Stores
            </button>
            <button type="button" class="s-switch-btn" :class="{ on: activeDirectoryTab === 'services' }" role="tab" :aria-selected="activeDirectoryTab === 'services'" @click="activeDirectoryTab = 'services'">
              <Sparkles class="h-4 w-4" aria-hidden="true" /> Services
            </button>
          </div>
        </div>
        <p v-if="activeDirectoryTab === 'stores'" class="s-hero-sub"><span class="s-live-dot" /> {{ openCount }} open now <span>·</span> {{ closedCount }} closed</p>
      </section>

      <ServicesShowcase
        v-if="activeDirectoryTab === 'services'"
        :search-query="serviceSearchQuery"
        @reset-search="serviceSearchQuery = ''"
      />

      <template v-else>
        <!-- One row of categories, one sort menu. -->
        <div class="controls s-controls">
          <div class="chips" role="tablist" aria-label="Categories">
            <button
              v-for="cat in categories"
              :key="cat.key"
              type="button"
              role="tab"
              :aria-selected="selectedCategory === cat.key"
              class="chip"
              :class="{ on: selectedCategory === cat.key }"
              @click="selectedCategory = cat.key"
            >
              {{ cat.label }}
            </button>
          </div>

          <div class="sort-wrap" ref="sortDropdownRef">
            <button type="button" class="sort-btn" :aria-expanded="showSortDropdown" @click="showSortDropdown = !showSortDropdown">
              {{ sortLabel }}
              <ChevronDown class="w-4 h-4" aria-hidden="true" />
            </button>
            <div v-if="showSortDropdown" class="sort-menu">
              <button v-for="opt in sortOptions" :key="opt.value" type="button" class="sort-item" :class="{ on: sortBy === opt.value }" @click="sortBy = opt.value; showSortDropdown = false">
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>

      <div v-if="loading" class="grid">
          <div v-for="i in 6" :key="i" class="skel" />
        </div>

        <template v-else>
          <div v-if="openVendors.length" class="grid">
            <article v-for="vendor in openVendors" :key="vendor._id" class="card s-card">
              <button type="button" class="card-hit" @click="handleVendorClick(vendor)">
                <div class="card-media s-card-media" :class="{ 'is-mark': !vendor.banner && !!vendor.logo }">
                  <video v-if="isVideo(vendor.banner)" :src="vendor.banner" class="card-img" autoplay loop muted playsinline />
                  <img v-else-if="!vendor.banner && vendor.logo" :src="vendor.logo" class="card-mark" :alt="vendor.storeName" loading="lazy" />
                  <img v-else-if="vendor.banner" :src="vendor.banner" class="card-img" alt="" loading="lazy" />
                  <div v-else class="s-photo-fallback">Store photo</div>
                  <span class="s-new-badge">New</span>
                  <span class="open-tag"><i /> Open now</span>
                  <span v-if="vendor.preOrderOnly" class="floating-tag">Pre-order</span>
                </div>
                <div class="card-body s-card-body">
                  <p class="card-name">{{ cleanName(vendor.storeName) }}</p>
                  <p class="card-meta">{{ (vendor.category || 'Store').toString().toLowerCase() }} <span aria-hidden="true">·</span> <Clock class="inline h-3 w-3" aria-hidden="true" /> {{ vendor.preparationTime || 15 }} min</p>
                </div>
              </button>
              <button type="button" class="heart s-heart" :aria-pressed="isVendorFavorited(vendor._id)" aria-label="Save store" @click="toggleFavorite(vendor._id)">
                <Heart class="w-4 h-4" :class="{ filled: isVendorFavorited(vendor._id) }" aria-hidden="true" />
              </button>
            </article>
          </div>

          <div v-else class="empty">
            <p class="empty-title">Nothing open in {{ activeCategoryLabel }}</p>
            <p class="empty-body">
              {{ closedCount > 0 ? 'Everything in this category is closed right now. You can still order ahead.' : (isPharmacyCategory ? 'No pharmacy is taking orders on this campus yet. You can still send a rider for your drugs.' : 'No store matches this yet. Try another category.') }}
            </p>
            <button v-if="isPharmacyCategory" type="button" class="empty-pharmacy-cta" @click="requestDrugsInstead">
              Request drugs with a rider
            </button>
          </div>

          <section v-if="closedVendors.length" class="s-closed">
            <div class="s-closed-head">
              <h2>Closed <em>right now.</em></h2>
              <p>Back soon</p>
            </div>
            <div class="s-closed-grid">
              <article v-for="vendor in closedVendors" :key="vendor._id" class="s-closed-card">
                <button type="button" class="s-closed-hit" @click="handleVendorClick(vendor)">
                  <div class="s-closed-media">
                    <img v-if="!vendor.banner && vendor.logo" :src="vendor.logo" :alt="vendor.storeName" loading="lazy" />
                    <img v-else-if="vendor.banner" :src="vendor.banner" alt="" loading="lazy" />
                    <span v-else>Photo</span>
                  </div>
                  <div class="s-closed-copy">
                    <h3>{{ cleanName(vendor.storeName) }}</h3>
                    <p>{{ (vendor.category || 'Store').toString().toLowerCase() }}</p>
                  </div>
                  <span class="s-opens">Opens {{ openTimeOf(vendor) }}</span>
                </button>
              </article>
            </div>
          </section>
        </template>
      </template>
    </main>

    <!-- Closed Store Modal -->
    <VendorClosedModal 
      :isOpen="isClosedModalOpen" 
      :vendor="selectedVendorForModal" 
      @close="isClosedModalOpen = false" 
      @schedule="handleScheduleVendor"
      @notify="handleNotifyVendor"
    />

    <!-- Share Modal -->
    <UiShareModal 
      v-model:isOpen="isShareModalOpen" 
      :vendor="selectedVendorForShare" 
    />

    <!-- ============================================ -->
    <!-- FILTERS BOTTOM SHEET                         -->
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
        <div v-if="showMobileFilters" class="fixed inset-0 z-[110] flex justify-end bg-black/50 backdrop-blur-sm" @click.self="showMobileFilters = false">
          <div class="bg-white w-full max-w-sm h-full overflow-y-auto shadow-sm border border-gray-50 animate-slide-in-right p-4 space-y-6 flex flex-col">
            
            <div class="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 class="text-lg font-medium text-gray-900 tracking-tight">Refine Options</h3>
              <button @click="showMobileFilters = false" class="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X class="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <!-- Offers & Quick Delivery toggles -->
            <div class="space-y-3">
              <p class="text-[10px] font-medium uppercase  text-gray-400">Quick Filters</p>
              <div class="grid grid-cols-2 gap-3">
                <button
                  @click="showOnlyOffers = !showOnlyOffers"
                  class="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border transition-all text-sm font-medium"
                  :class="showOnlyOffers ? 'bg-parentPrimary text-white border-parentPrimary shadow-sm border border-gray-50' : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'"
                >
                  <Tag class="w-3.5 h-3.5" />
                  Special Offers
                </button>

                <button
                  @click="showQuickDelivery = !showQuickDelivery"
                  class="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border transition-all text-sm font-medium"
                  :class="showQuickDelivery ? 'bg-parentPrimary text-white border-parentPrimary shadow-sm border border-gray-50' : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'"
                >
                  <Clock class="w-3.5 h-3.5" />
                  Under 30 min
                </button>
              </div>
            </div>

            <!-- Rating Selector -->
            <div class="space-y-2">
              <p class="text-[10px] font-medium uppercase  text-gray-400">Minimum Rating</p>
              <UiSelectInput 
                v-model="minRating" 
                :options="ratingOptions"
              />
            </div>

            <!-- Delivery Fee slider -->
            <div class="space-y-3">
              <div class="flex justify-between text-[10px] font-medium uppercase  text-gray-400">
                <span>Max Delivery Fee</span>
                <span class="text-parentPrimary">₦{{ maxDeliveryFee }}</span>
              </div>
              <input 
                v-model="maxDeliveryFee" 
                type="range" 
                min="0" 
                max="1000" 
                step="50" 
                class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-parentPrimary"
              />
            </div>

            <!-- Actions -->
            <div class="pt-4 mt-auto border-t border-gray-100 flex gap-3">
              <button 
                @click="resetAllFilters" 
                class="flex-1 py-3.5 border border-gray-25 text-gray-700 rounded-xl text-sm font-medium uppercase tracking-wider hover:bg-gray-50 active:scale-95"
              >
                Reset All
              </button>
              <button 
                @click="showMobileFilters = false" 
                class="flex-1 py-3.5 bg-parentPrimary text-white rounded-xl text-sm font-medium uppercase tracking-wider hover:bg-parentPrimary/90 active:scale-95 shadow-sm border border-gray-50 shadow-parentPrimary/10"
              >
                Apply
              </button>
            </div>

          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- NOTIFY MODAL -->
    <VendorNotifyModal
      :is-open="isNotifyModalOpen"
      :vendor="selectedVendorForNotify"
      @close="isNotifyModalOpen = false"
    />

  </div>
</template>

<script setup lang="ts">

import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useHead } from '#imports';
import { Search, Tag, Clock, Star, Heart, Filter, X, Share2, Bell, SlidersHorizontal, ChevronDown, Lock, Store, Sparkles, ArrowLeft, ShoppingBag } from 'lucide-vue-next';
import { onClickOutside } from '@vueuse/core';
import VendorNotifyModal from '@/components/vendors/VendorNotifyModal.vue';
import { useFavorites } from '@/composables/modules/favorites';
import { useUser } from '@/composables/modules/auth/user';
import { useGroupOrder } from '@/composables/modules/group-order';
import UiSelectInput from '@/components/ui/SelectInput.vue';
import VendorClosedModal from '@/components/VendorClosedModal.vue';
import ServicesShowcase from '@/components/services/ServicesShowcase.vue';

import { useGlobalFilter } from '@/composables/core/useGlobalFilter';

definePageMeta({
  layout: false
})

const route = useRoute();
const { activeCode } = useGroupOrder();
const activeGroupCode = computed(() => String(route.query.group || activeCode.value || '').trim());
const activeDirectoryTab = ref<'stores' | 'services'>((route.query.tab as string) === 'services' ? 'services' : 'stores');
const directoryLabel = computed(() => (activeDirectoryTab.value === 'services' ? 'Services' : 'Stores'));

watch(() => route.query.tab, (t) => {
  if (t === 'services') activeDirectoryTab.value = 'services';
  else if (t === 'stores') activeDirectoryTab.value = 'stores';
});
const { globalFilter, setFilter, globalFiltersList } = useGlobalFilter();

const loading = ref(true);
const vendors = ref<any[]>([]);
const initialDirectoryQuery = String(route.query.q || globalFilter.value || '');
const searchQuery = ref(initialDirectoryQuery);
// Each directory keeps its own query, so switching tabs never carries store words into services (or vice versa).
const serviceSearchQuery = ref(activeDirectoryTab.value === 'services' ? initialDirectoryQuery : '');
const activeSearchQuery = computed({
  get: () => (activeDirectoryTab.value === 'services' ? serviceSearchQuery.value : searchQuery.value),
  set: (value: string) => {
    if (activeDirectoryTab.value === 'services') serviceSearchQuery.value = value;
    else searchQuery.value = value;
  },
});
const searchPlaceholder = computed(() => (activeDirectoryTab.value === 'services' ? 'Search services' : 'Search stores or food'));
const searchAriaLabel = computed(() => (activeDirectoryTab.value === 'services' ? 'Search services' : 'Search stores'));
const selectedCategory = ref(route.query.category as string || 'all');
const showOnlyOffers = ref(false);
const showQuickDelivery = ref(false);
const showMobileFilters = ref(false);
const maxDeliveryFee = ref(1000);
const minRating = ref('0');
const sortBy = ref('latest');
const { favoriteVendorIds, fetchFavorites, toggleFavorite, isVendorFavorited } = useFavorites();
const { user } = useUser();

const showCategoryDropdown = ref(false);
const categoryDropdownRef = ref(null);
const showSortDropdown = ref(false);
const sortDropdownRef = ref(null);

onClickOutside(categoryDropdownRef, () => {
  showCategoryDropdown.value = false;
});

onClickOutside(sortDropdownRef, () => {
  showSortDropdown.value = false;
});

watch(globalFilter, (newVal) => {
  searchQuery.value = newVal;
});

watch(() => route.query.q, (newQ) => {
  const next = String(newQ || '');
  if (activeDirectoryTab.value === 'services') {
    if (next !== serviceSearchQuery.value) serviceSearchQuery.value = next;
  } else if (next !== searchQuery.value) {
    searchQuery.value = next;
  }
});

const ratingOptions = [
  { label: 'All ratings', value: '0' },
  { label: '3.0+', value: '3' },
  { label: '3.5+', value: '3.5' },
  { label: '4.0+', value: '4' },
  { label: '4.5+', value: '4.5' },
  { label: '5.0 Only', value: '5' }
];

const isClosedModalOpen = ref(false);
const selectedVendorForModal = ref<any>(null);

// Add logic to handle notify click
const isNotifyModalOpen = ref(false)
const selectedVendorForNotify = ref<any>(null)

const handleNotifyVendor = (vendor: any) => {
  isClosedModalOpen.value = false;
  selectedVendorForNotify.value = vendor
  isNotifyModalOpen.value = true
}

const isPharmacyCategory = computed(() => String(selectedCategory.value || '').toLowerCase() === 'pharmacy')

/** No pharmacy taking orders? A rider can still buy what you need, so say so rather than leaving a dead end. */
const requestDrugsInstead = () => {
  navigateTo({
    path: '/errands/custom',
    query: {
      custom: 'Buy drugs from a pharmacy',
    },
  })
}

const isPharmacy = (vendor: any) =>
  typeof vendor === 'object' &&
  (vendor?.vendorType === 'pharmacy' || vendor?.category === 'pharmacy')

const handleVendorClick = (vendor: any) => {
  const vendorId = typeof vendor === 'string' ? vendor : vendor?._id || vendor?.id;
  if (!vendorId) return;

  if (typeof vendor === 'object' && vendor.isOpen === false && vendor.statusMessage !== 'open') {
    selectedVendorForModal.value = vendor;
    isClosedModalOpen.value = true;
    return;
  }

  /*
   * A pharmacy is not a shop. Sending students to the generic store page hid the prescription upload, the pharmacist
   * consult and the Rx checks, so the only pharmacy on the platform could never actually be ordered from.
   */
  const groupQuery = activeGroupCode.value ? { group: activeGroupCode.value } : undefined;
  if (isPharmacy(vendor)) {
    navigateTo({ path: `/pharmacy/${vendorId}`, query: groupQuery });
    return;
  }

  navigateTo({ path: `/vendors/${vendorId}`, query: groupQuery });
}

const handleScheduleVendor = (vendor: any) => {
  isClosedModalOpen.value = false;
  const vendorId = typeof vendor === 'string' ? vendor : vendor?._id || vendor?.id;
  if (!vendorId) return;
  navigateTo({ path: `/vendors/${vendorId}`, query: { schedule: 'true' } });
};

const isShareModalOpen = ref(false);
const selectedVendorForShare = ref<any>(null);

const handleShareVendor = (vendor: any) => {
  selectedVendorForShare.value = vendor;
  isShareModalOpen.value = true;
};




// ─── Listing helpers ───
const routerBack = () => {
  if (typeof window !== 'undefined' && window.history.length > 1) window.history.back();
  else navigateTo('/dashboard');
};

const { itemCount } = useCart();
const cartCount = computed(() => itemCount?.value ?? 0);
const openTimeOf = (vendor: any) => {
  const raw = vendor?.openingTime || vendor?.opensAt || vendor?.businessHours?.open || vendor?.openTime || '';
  const match = String(raw).match(/(\d{1,2}:\d{2})/);
  return match ? match[1].padStart(5, '0') : 'later';
};

const campusName = computed(() => {
  try {
    const { institution } = useInstitution();
    return institution.value?.shortName || institution.value?.name || 'your campus';
  } catch {
    return 'your campus';
  }
});

const openVendors = computed(() => filteredVendors.value.filter((v: any) => v?.isOpen !== false));
const closedVendors = computed(() => filteredVendors.value.filter((v: any) => v?.isOpen === false));
const openCount = computed(() => openVendors.value.length);
const closedCount = computed(() => closedVendors.value.length);
const showClosed = ref(false);

const categories = [
  { key: 'all', label: 'All' },
  { key: 'food', label: 'Food' },
  { key: 'mini-mart', label: 'Mini-Mart' },
  { key: 'snacks', label: 'Snacks' },
  { key: 'pharmacy', label: 'Pharmacy' },
  { key: 'services', label: 'Services' },
];

/** Mini-marts can be saved with the legacy groceries/provisions labels; keep them in one directory chip. */
const matchesDirectoryCategory = (vendor: any, key: string) => {
  const wanted = String(key || '').toLowerCase();
  const category = String(vendor?.category || '').toLowerCase();
  const vendorType = String(vendor?.vendorType || '').toLowerCase();
  const tags = Array.isArray(vendor?.tags) ? vendor.tags.map((t: any) => String(t).toLowerCase()) : [];
  if (wanted === 'mini-mart') {
    return vendorType === 'mini-mart'
      || ['mini-mart', 'minimart', 'mini mart', 'groceries', 'provisions'].includes(category)
      || tags.some((t: string) => ['mini-mart', 'minimart', 'groceries', 'provisions'].includes(t));
  }
  return category === wanted;
};

const sortOptions = [
  { value: 'latest', label: 'Best match' },
  { value: 'rating', label: 'Top rated' },
  { value: 'fastest', label: 'Fastest' },
  { value: 'popularity', label: 'Most ordered' },
];

const sortLabel = computed(() => sortOptions.find((o) => o.value === sortBy.value)?.label || 'Best match');

const activeCategoryLabel = computed(() => categories.find((c) => c.key === selectedCategory.value)?.label || 'this');

/** "(Demo)" is an internal marker; it should not be part of a store's public name. */
const cleanName = (name?: string) => String(name || 'Store').replace(/\s*\(demo\)\s*/i, '').trim();

const reviewCount = (vendor: any) =>
  Number(vendor?.reviewCount ?? vendor?.totalReviews ?? vendor?.reviewsCount ?? vendor?.reviews ?? 0);

const hasReviews = (vendor: any) => reviewCount(vendor) > 0 && Number(vendor?.rating) > 0;

const areaOf = (vendor: any) => vendor?.area || vendor?.location?.area || vendor?.campusArea || '';

const isVideo = (src?: string) => Boolean(src && String(src).match(/\.(mp4|webm|ogg|mov)$/i));

const hasActiveFilters = computed(() => {
  return searchQuery.value !== '' ||
    selectedCategory.value !== 'all' ||
    showOnlyOffers.value ||
    showQuickDelivery.value ||
    maxDeliveryFee.value !== 1000 ||
    minRating.value !== '0';
});

const filteredVendors = computed(() => {
  let filtered = vendors.value;

  // We no longer do text search here because the backend handles it via searchQuery watcher

  // Category
  if (selectedCategory.value === 'favorites') {
    filtered = filtered.filter((v) => isVendorFavorited(v._id));
  } else if (selectedCategory.value !== 'all') {
    filtered = filtered.filter((v) => matchesDirectoryCategory(v, selectedCategory.value));
  }

  // Offers
  if (showOnlyOffers.value) {
    filtered = filtered.filter(v => v.offers && v.offers.length > 0);
  }

  // Quick Delivery (Under 30 min)
  if (showQuickDelivery.value) {
    filtered = filtered.filter(v => (v.preparationTime || 20) < 30);
  }

  // Delivery Fee
  filtered = filtered.filter(v => (v.deliveryFee || 0) <= maxDeliveryFee.value);

  // Rating
  if (parseFloat(minRating.value) > 0) {
    filtered = filtered.filter(v => (v.rating || 5) >= parseFloat(minRating.value));
  }

  // Sorting
  filtered = [...filtered].sort((a, b) => {
    if (sortBy.value === 'latest') {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    } else if (sortBy.value === 'alphabetical') {
      return (a.storeName || '').localeCompare(b.storeName || '');
    } else { // 'popularity'
      return (b.totalOrders || 0) - (a.totalOrders || 0);
    }
  });

  return filtered;
});

const toggleFavoriteVendor = async (vendor: any) => {
  await toggleFavorite({ vendorId: vendor._id });
};

const resetAllFilters = () => {
  searchQuery.value = '';
  selectedCategory.value = 'all';
  showOnlyOffers.value = false;
  showQuickDelivery.value = false;
  maxDeliveryFee.value = 1000;
  minRating.value = '0';
  sortBy.value = 'latest';
};

import { vendors_api } from '@/api_factory/modules/vendors';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

const fetchVendorsData = async () => {
  loading.value = true;
  try {
    const queryParams: any = { limit: 100 };
    if (searchQuery.value) {
      queryParams.search = searchQuery.value;
    }

    const [recRes, trendRes, newRes] = await Promise.all([
      vendors_api.getAll({ ...queryParams, sortBy: 'recommended' }),
      vendors_api.getAll({ ...queryParams, sortBy: 'trending' }),
      vendors_api.getAll({ ...queryParams, sortBy: 'newest' })
    ]);
    
    const recommended = recRes.data?.vendors || recRes.data?.data?.vendors || recRes.data || [];
    const trending = trendRes.data?.vendors || trendRes.data?.data?.vendors || trendRes.data || [];
    const newest = newRes.data?.vendors || newRes.data?.data?.vendors || newRes.data || [];
    
    const combined = [...recommended, ...trending, ...newest];
    const rawVendors = Array.from(new Map(combined.map((v: any) => [v._id, v])).values());
    
    vendors.value = rawVendors.map((v: any) => ({ 
      ...v, 
      offers: v.offers?.length > 0 ? v.offers : (Math.random() > 0.7 ? ['Special Discount'] : []) 
    }));

    /*
     * Tell the pharmacy side what people searched for and did not find.
     *
     * A shop cannot stock what nobody tells it about, and a search that returns nothing is the clearest signal of demand you will ever get. Best effort: a
     * failed log must never break the directory.
     */
    const term = String(searchQuery.value || '').trim();
    if (term.length >= 2) {
      GATEWAY_ENDPOINT.post('/insights/search-log', { term, results: vendors.value.length }).catch(() => undefined);
    }
  } catch (e) {
    console.error('API failed', e);
  } finally {
    loading.value = false;
  }
};

let searchTimeout: any;
watch(searchQuery, () => {
  if (activeDirectoryTab.value !== 'stores') return;
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    fetchVendorsData();
  }, 400);
});

watch(activeDirectoryTab, (tab) => {
  if (tab === 'stores') fetchVendorsData();
});

onMounted(() => {
  // The services tab loads its own directory; vendors are fetched only when Stores is active.
  if (activeDirectoryTab.value === 'stores') fetchVendorsData();
  fetchFavorites();
});

useHead({ title: () => `${directoryLabel.value} - Errandr` });

const getVendorColor = (name: string) => {
  if (!name) return 'bg-gray-400';
  const colors = ['bg-indigo-600', 'bg-rose-500', 'bg-emerald-500', 'bg-orange-500', 'bg-parentPrimary', 'bg-red-600', 'bg-blue-600', 'bg-amber-600', 'bg-purple-600'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const getInitials = (name: string) => {
  if (!name) return '??';
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
};
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up-mobile {
  animation: slideUpMobile 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes slideUpMobile {
  from { opacity: 0; transform: translateY(100%); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-in-right {
  animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes slideInRight {
  from { opacity: 0; transform: translateX(100%); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}
</style>

<style scoped>
/* STORES — open first, closed on request, one accent. */
.stores {
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  padding-bottom: 96px;
}

.top {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 10px;
  /* The back button lines up with the first store card, not the viewport edge. */
  padding-left: max(16px, calc((100% - 1200px) / 2 + 16px));
  padding-right: max(16px, calc((100% - 1200px) / 2 + 16px));
  padding-top: 10px;
  padding-bottom: 10px;
  background: color-mix(in srgb, var(--bg) 92%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}

.icon-btn {
  position: relative;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
  color: inherit;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.cart-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 17px;
  height: 17px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  display: grid;
  place-items: center;
  padding: 0 4px;
}

.search {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 4px 4px 14px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
}

.search:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16);
}

.search-icon {
  width: 17px;
  height: 17px;
  color: #97908a;
  flex: none;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 15px;
  padding: 9px 0;
  outline: none;
}

.inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 18px 16px 0;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 18px;
}

.tab {
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--mute);
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
}

.tab.on {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--bg);
}

.head h1 {
  margin: 0;
  font-size: clamp(26px, 5vw, 36px);
  font-weight: 800;
  letter-spacing: -0.035em;
}

.head-sub {
  margin: 5px 0 18px;
  font-size: 15px;
  color: var(--mute);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
  min-width: 0;
}

.chips {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 2px;
  /* Without this the row forces the toolbar wider than the screen, and the sort menu ends up
     positioned against an edge that is off-canvas. */
  min-width: 0;
  flex: 1 1 auto;
}

.chips::-webkit-scrollbar {
  display: none;
}

.chip {
  flex: none;
  padding: 9px 15px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--mute);
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
}

.chip.on {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.sort-wrap {
  position: relative;
  flex: none;
  z-index: 20;
}

.sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--card);
  color: inherit;
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
}

.sort-menu {
  position: absolute;
  right: 0;
  left: auto;
  top: calc(100% + 6px);
  z-index: 40;
  min-width: 100%;
  width: max-content;
  max-width: min(260px, calc(100vw - 32px));
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--card);
  padding: 6px;
  box-shadow: 0 18px 40px rgba(20, 17, 16, 0.14);
}

.sort-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  font-size: 14.5px;
  font-weight: 650;
  cursor: pointer;
}

.sort-item:hover {
  background: rgba(242, 106, 46, 0.1);
}

.sort-item.on {
  color: var(--accent);
  font-weight: 800;
}

.grid {
  display: grid;
  /* Two per row on a phone: one card per screen made the list feel endless. */
  gap: 10px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 560px) {
  .grid {
    gap: 14px;
  }
}



@media (min-width: 900px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1200px) {
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.card {
  position: relative;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--card);
  overflow: hidden;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.card:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.card-hit {
  display: block;
  width: 100%;
  text-align: left;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0;
}

.card-media {
  position: relative;
  height: 152px;
  background: #f5f4f0;
  overflow: hidden;
}

.card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-img.dim {
  filter: grayscale(0.6);
  opacity: 0.6;
}

.open-tag,
.closed-tag,
.floating-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 9px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 750;
  background: var(--card);
  color: var(--ink);
}

.closed-tag {
  background: rgba(20, 17, 16, 0.82);
  color: #fff;
}

.floating-tag {
  top: auto;
  bottom: 10px;
  left: 10px;
}

.floating-tag.order-ahead {
  background: var(--accent);
  color: #fff;
}

.card-body {
  padding: 12px 14px 14px;
}

.card-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.card-name {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-meta {
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  font-size: 14px;
  font-weight: 750;
  color: var(--ink);
}

.rating-count {
  color: var(--mute);
  font-weight: 650;
}

.new-tag {
  flex: none;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(242, 106, 46, 0.12);
  color: #b3400b;
  font-size: 12.5px;
  font-weight: 750;
}

.heart {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 0;
  background: rgba(255, 255, 255, 0.94);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.heart .filled {
  fill: #f26a2e;
  color: var(--accent);
}

.closed-line {
  display: block;
  width: 100%;
  margin-top: 18px;
  padding: 15px 18px;
  border-radius: 14px;
  border: 1px dashed var(--line);
  background: transparent;
  color: var(--mute);
  font-size: 15px;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}

.closed-line:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.closed-sec {
  margin-top: 22px;
}

.closed-sec h2 {
  margin: 0 0 12px;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.empty {
  border: 1px dashed var(--line);
  border-radius: 16px;
  padding: 40px 20px;
  text-align: center;
}

.empty-title {
  margin: 0;
  font-size: 17px;
  font-weight: 750;
}

.empty-body {
  margin: 6px 0 0;
  font-size: 15px;
  color: var(--mute);
}

.skel {
  height: 232px;
  border-radius: 16px;
  background: var(--card);
  border: 1px solid var(--line);
  animation: pulse 1.5s ease-in-out infinite;
}

.stores :where(a, button, input):focus-visible {
  outline: 3px solid #f26a2e;
  outline-offset: 2px;
  border-radius: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .stores * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 559px) {
  .card-media {
    height: 108px;
  }

  .card-body {
    padding: 10px 11px 12px;
  }

  .card-name {
    font-size: 14px;
  }

  .card-meta {
    font-size: 12.5px;
  }

  .open-tag,
  .closed-tag {
    top: 7px;
    left: 7px;
    padding: 3px 7px;
    font-size: 11px;
  }

  .floating-tag {
    left: 7px;
    bottom: 7px;
    padding: 3px 7px;
    font-size: 11px;
  }

  .heart {
    top: 7px;
    right: 7px;
    width: 28px;
    height: 28px;
  }

  .rating {
    font-size: 12.5px;
  }

  .new-tag {
    padding: 2px 7px;
    font-size: 11px;
  }
}
.empty-pharmacy-cta {
  margin-top: 12px;
  padding: 11px 18px;
  border: 0;
  border-radius: 11px;
  background: #12300f;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}
</style>
<style scoped>
/* ── Store directory, reset ───────────────────────────────────────────────────
   The page was cream with a border on every card, a 16px name, a 14px meta line and a tag sitting on top of the photo. On a phone
   that reads as a wall of outlined boxes, and the search field looked broken because its input and label were sized independently.

   White surface, no card borders, one shadow, smaller supporting type, and a single status pill that sits on the photograph instead
   of fighting the name for the same line.
   --------------------------------------------------------------------------- */
.stores {
  background: #ffffff;
}

.top {
  /* The page runs without the app layout, so the notch is ours to clear. */
  /* Same inset as the 1200px listing column, so the arrow sits above the first card. */
  padding: calc(env(safe-area-inset-top, 0px) + 10px) max(16px, calc((100% - 1200px) / 2 + 16px)) 10px;
  background: rgba(255, 255, 255, 0.96);
  border-bottom: 1px solid #f1efec;
}

.icon-btn {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 0;
  background: #f6f5f3;
  color: #14110d;
}

.icon-btn:hover {
  background: #efedea;
}

.top .search {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: #f6f5f3;
  gap: 8px;
}

.search:focus-within {
  box-shadow: 0 0 0 2px rgba(255, 92, 26, 0.25);
  background: #ffffff;
}

.search-icon {
  width: 16px;
  height: 16px;
  flex: none;
  color: #9a938c;
}

.top .search-input {
  flex: 1;
  min-width: 0;
  height: 40px;
  margin: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 16px;
  font-weight: 500;
  line-height: normal;
  color: #14110d;
  appearance: none;
}

.top .search-input:focus,
.top .search-input:focus-visible {
  outline: none;
  box-shadow: none;
}

.search-input::placeholder {
  color: #9a938c;
  font-weight: 500;
}

.inner {
  padding: 16px 16px 0;
}

.tabs {
  margin-bottom: 14px;
}

.tab {
  padding: 7px 14px;
  border: 0;
  background: #f6f5f3;
  color: #6b635c;
  font-size: 13px;
  font-weight: 700;
}

.tab.on {
  background: #14110d;
  color: #ffffff;
}

.head h1 {
  font-size: clamp(22px, 5vw, 28px);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.head-sub {
  margin: 3px 0 14px;
  font-size: 13px;
  color: #7d746c;
}

.controls {
  margin-bottom: 14px;
}

.chip {
  padding: 7px 13px;
  border: 0;
  background: #f6f5f3;
  color: #5f574f;
  font-size: 12.5px;
  font-weight: 700;
}

.chip.on {
  background: var(--accent, #ff5c1a);
  color: #ffffff;
}

.grid {
  gap: 12px;
}

.card {
  border: 0;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(20, 17, 13, 0.06), 0 8px 24px -18px rgba(20, 17, 13, 0.4);
}

.card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(20, 17, 13, 0.08), 0 12px 28px -18px rgba(20, 17, 13, 0.45);
}

.card-media {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 132px;
  background: #f6f5f3;
  overflow: hidden;
}

/* A logo presented as a mark: contained, never cropped, on a quiet tile. */
.card-media.is-mark {
  background: #fbfaf8;
}

.card-mark {
  max-width: 70%;
  max-height: 72%;
  width: auto;
  height: auto;
  object-fit: contain;
}

.card-mark.dim {
  filter: grayscale(0.6);
  opacity: 0.6;
}

.card-body {
  padding: 10px 12px 12px;
}

.card-name {
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.card-meta {
  margin-top: 2px;
  font-size: 11.5px;
  color: #8b827a;
}

.new-tag {
  padding: 2px 7px;
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  background: rgba(255, 92, 26, 0.1);
  color: #c2410c;
}

.open-tag,
.closed-tag {
  top: auto;
  bottom: 8px;
  left: 8px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.94);
  color: #14713a;
  backdrop-filter: blur(6px);
}

.closed-tag {
  background: rgba(20, 17, 13, 0.8);
  color: #ffffff;
}

.heart {
  top: 8px;
  right: 8px;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
}

/* Sort control: a menu, not a headline. The items were set at the same size as the page title's supporting text and read as
   four headings stacked. */
.sort-btn {
  padding: 8px 12px;
  border: 0;
  background: #f6f5f3;
  font-size: 12.5px;
  font-weight: 700;
  color: #14110d;
}

.sort-menu {
  max-width: min(220px, calc(100vw - 32px));
  padding: 4px;
  border: 1px solid #efedea;
  border-radius: 12px;
  box-shadow: 0 12px 32px -18px rgba(20, 17, 13, 0.45);
}

.sort-item {
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
}

.sort-item.on {
  color: var(--accent, #ff5c1a);
  background: rgba(255, 92, 26, 0.08);
}


/* ===== Stores directory redesign ===== */
.stores { background-color: #fdf6ef; background-image: radial-gradient(rgba(105,72,38,.13) 1px, transparent 1px); background-size: 22px 22px; min-height: 100vh; padding-bottom: 80px; }
.s-top { position: sticky; top: 0; z-index: 60; padding: 12px max(16px, calc((100% - 1180px) / 2 + 16px)) 8px; background: color-mix(in srgb, #fdf6ef 91%, transparent); backdrop-filter: blur(14px); border: 0; }
.s-topbar { display: flex; align-items: center; gap: 11px; max-width: 1180px; margin: 0 auto; border-radius: 22px; background: #17110c; padding: 10px 12px; color: #fff; box-shadow: 0 11px 28px rgba(35,22,10,.16); }
.s-icon { position: relative; display: grid; place-items: center; flex: none; width: 44px; height: 44px; border: 1px solid rgba(255,255,255,.1); border-radius: 999px; background: #2b211a; color: #fff; text-decoration: none; cursor: pointer; }
.s-icon:hover { background: #3a2b20; }
.s-back { background: #2b211a; }
.s-top-title { min-width: 0; flex: none; max-width: 165px; line-height: 1.1; }
.s-top-title b { display: block; overflow: hidden; color: #fff; font-size: 13px; font-weight: 900; letter-spacing: -.015em; text-overflow: ellipsis; white-space: nowrap; }
.s-top-title small { display: block; margin-top: 3px; overflow: hidden; color: #a99b8e; font-size: 8px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.s-search { flex: 1; display: flex; align-items: center; gap: 8px; min-width: 0; height: 44px; border: 1px solid rgba(255,255,255,.07); border-radius: 16px; background: #2a211b; padding: 0 13px; }
.s-search:focus-within { border-color: rgba(242,106,46,.7); box-shadow: 0 0 0 3px rgba(242,106,46,.14); }
.s-top .s-search .search-icon { color: #9e8f82; }
.s-top .s-search .search-input { height: 44px; color: #fff; font-size: 12px; font-weight: 600; }
.s-top .s-search .search-input::placeholder { color: #9e8f82; }
.s-cart { background: #2b211a; }
.s-cart .cart-dot { top: -1px; right: -2px; min-width: 20px; height: 20px; border: 2px solid #17110c; background: #f26a2e; color: #17110c; font-size: 9px; font-weight: 900; }
.s-avatar { display: grid; place-items: center; flex: none; width: 44px; height: 44px; overflow: hidden; border-radius: 999px; background: #f26a2e; color: #17110c; font-size: 14px; font-weight: 900; text-decoration: none; }
.s-avatar img { width: 100%; height: 100%; object-fit: cover; }
.s-mobile-search { display: none; }
.inner { max-width: 1180px; margin: 0 auto; padding: 24px 16px 0; }
.s-hero { margin-bottom: 18px; }
.s-eyebrow { margin: 0 0 12px; color: #b55425; font-size: 8px; font-weight: 900; letter-spacing: .16em; }
.s-hero-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.s-hero h1 { margin: 0; color: #17110c; font-size: clamp(38px, 4.8vw, 62px); line-height: .9; font-weight: 900; letter-spacing: -.065em; }
.s-hero h1 em { color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; letter-spacing: -.055em; }
.s-hero-sub { display: flex; align-items: center; gap: 7px; margin: 15px 0 0; color: #8b7c6d; font-size: 11px; font-weight: 700; }
.s-hero-sub span:not(.s-live-dot) { color: #c5b6a7; }
.s-live-dot { width: 6px; height: 6px; border-radius: 999px; background: #38c56c; box-shadow: 0 0 0 3px rgba(56,197,108,.12); }
.s-switch { display: flex; align-items: center; gap: 3px; flex: none; border: 1px solid #e9dfd3; border-radius: 999px; background: #f6eee5; padding: 3px; }
.s-switch-btn { display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; background: transparent; padding: 9px 14px; color: #786b5e; font: inherit; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }
.s-switch-btn.on { background: #17110c; color: #fff; }
.s-controls { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 18px; }
.s-controls .chips { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
.s-controls .chips::-webkit-scrollbar { display: none; }
.s-controls .chip { flex: none; border: 1px solid #e7ddd1; border-radius: 999px; background: #fffdf9; padding: 9px 16px; color: #5f554b; font-size: 11px; font-weight: 800; }
.s-controls .chip.on { border-color: #f26a2e; background: #f26a2e; color: #fff; }
.s-controls .sort-btn { display: inline-flex; align-items: center; gap: 8px; border: 1px solid #e7ddd1; border-radius: 999px; background: #fffdf9; padding: 10px 14px; color: #3d332a; font-size: 11px; font-weight: 800; white-space: nowrap; }
.s-controls .sort-menu { border: 1px solid #e8ded2; background: #fffdf9; }
.grid { gap: 16px; }
.s-card { overflow: hidden; border: 1px solid #eee4d8; border-radius: 19px; background: #fff; box-shadow: 0 7px 20px rgba(50,30,12,.04); transition: transform .18s ease, box-shadow .18s ease; }
.s-card:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(50,30,12,.09); }
.s-card-media { display: flex; align-items: center; justify-content: center; height: 174px; background: #f1e8dc; }
.s-card-media .card-img { width: 100%; height: 100%; object-fit: cover; }
.s-card-media .card-mark { max-width: 74%; max-height: 72%; object-fit: contain; }
.s-photo-fallback { display: grid; place-items: center; width: 100%; height: 100%; color: #ad9f90; font-size: 10px; font-weight: 600; background: linear-gradient(135deg, #f5eee5, #eae0d3); }
.s-new-badge { position: absolute; top: 11px; left: 11px; border-radius: 999px; background: #f26a2e; padding: 5px 10px; color: #17110c; font-size: 8px; font-weight: 900; letter-spacing: .02em; text-transform: uppercase; box-shadow: 0 4px 10px rgba(40,25,12,.08); }
.s-card-media .open-tag { top: auto; bottom: 10px; left: 10px; display: inline-flex; align-items: center; gap: 5px; border-radius: 999px; background: #fffdf9; padding: 6px 10px; color: #23884e; font-size: 8px; font-weight: 900; box-shadow: 0 4px 12px rgba(40,25,12,.08); }
.s-card-media .open-tag i { width: 5px; height: 5px; border-radius: 999px; background: #34be67; }
.s-heart { top: 10px; right: 10px; width: 34px; height: 34px; border: 0; border-radius: 999px; background: rgba(64,53,44,.62); color: #fff; backdrop-filter: blur(5px); }
.s-heart .filled { fill: #f26a2e; color: #f26a2e; }
.s-card-body { padding: 12px 14px 14px; }
.s-card-body .card-name { margin: 0; font-size: 14px; font-weight: 900; letter-spacing: -.025em; }
.s-card-body .card-meta { display: flex; align-items: center; gap: 5px; margin: 5px 0 0; color: #8c7d6f; font-size: 9px; font-weight: 700; }
.s-closed { margin-top: 24px; border-radius: 26px; background: #15100c; padding: 27px 24px 22px; }
.s-closed-head { display: flex; align-items: baseline; gap: 14px; margin-bottom: 17px; }
.s-closed-head h2 { margin: 0; color: #fff; font-size: clamp(28px, 3.5vw, 40px); line-height: .95; font-weight: 900; letter-spacing: -.06em; }
.s-closed-head h2 em { color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; letter-spacing: -.04em; }
.s-closed-head p { margin: 0; color: #b7a89a; font-size: 11px; font-weight: 600; }
.s-closed-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
.s-closed-card { border: 1px solid rgba(255,255,255,.08); border-radius: 15px; background: #1d1712; overflow: hidden; }
.s-closed-hit { display: flex; align-items: center; gap: 12px; width: 100%; border: 0; background: transparent; padding: 11px; color: #fff; text-align: left; cursor: pointer; }
.s-closed-media { display: grid; place-items: center; flex: none; width: 66px; height: 66px; overflow: hidden; border-radius: 11px; background: #2a2019; color: #8f8072; font-size: 8px; font-weight: 600; }
.s-closed-media img { width: 100%; height: 100%; object-fit: cover; }
.s-closed-copy { min-width: 0; flex: 1; }
.s-closed-copy h3 { margin: 0; overflow: hidden; color: #fff; font-size: 12px; font-weight: 900; text-overflow: ellipsis; white-space: nowrap; }
.s-closed-copy p { margin: 4px 0 0; color: #a99a8c; font-size: 9px; font-weight: 600; }
.s-opens { flex: none; border-radius: 999px; background: #fffdf9; padding: 7px 11px; color: #17110c; font-size: 9px; font-weight: 900; white-space: nowrap; }
@media (max-width: 900px) {
  .s-hero-row { align-items: flex-start; flex-direction: column; }
  .s-switch { align-self: flex-start; }
  .s-card-media { height: 150px; }
}
@media (max-width: 640px) {
  .s-top { padding: 10px 12px 4px; }
  .s-topbar { border-radius: 20px; padding: 9px 10px; gap: 9px; }
  .s-top-title { flex: 1; max-width: none; }
  .s-top-title b { font-size: 12px; }
  .s-top-title small { display: none; }
  .s-search { display: none; }
  .s-avatar { display: none; }
  .s-mobile-search { display: block; max-width: 1180px; margin: 8px auto 0; }
  .s-mobile-search .search { height: 43px; border: 1px solid #e8ded2; border-radius: 14px; background: #fff; padding: 0 13px; }
  .s-mobile-search .search:focus-within { border-color: #e8ded2; box-shadow: none; }
  .s-mobile-search .search-input:focus,
  .s-mobile-search .search-input:focus-visible { outline: none; box-shadow: none; }
  .s-mobile-search .search-icon { color: #a19384; }
  .s-mobile-search .search-input { height: 43px; color: #17110c; font-size: 12px; font-weight: 600; }
  .s-mobile-search .search-input::placeholder { color: #a19384; }
  .inner { padding: 17px 12px 0; }
  .s-hero { margin-bottom: 17px; }
  .s-eyebrow { margin-bottom: 9px; font-size: 7px; }
  .s-hero h1 { font-size: 37px; }
  .s-hero-sub { margin-top: 11px; font-size: 9.5px; }
  .s-switch { margin-top: 2px; }
  .s-switch-btn { padding: 8px 12px; font-size: 10px; }
  .s-controls { margin-bottom: 14px; gap: 8px; }
  .s-controls .chips { gap: 6px; }
  .s-controls .chip { padding: 8px 12px; font-size: 10px; }
  .s-controls .sort-btn { padding: 9px 11px; font-size: 9.5px; }
  .grid { gap: 11px; }
  .s-card { border-radius: 16px; }
  .s-card-media { height: 124px; }
  .s-new-badge { top: 8px; left: 8px; padding: 4px 8px; font-size: 6.5px; }
  .s-card-media .open-tag { bottom: 7px; left: 7px; padding: 5px 7px; font-size: 6.5px; }
  .s-heart { top: 7px; right: 7px; width: 29px; height: 29px; }
  .s-card-body { padding: 9px 10px 11px; }
  .s-card-body .card-name { font-size: 11.5px; }
  .s-card-body .card-meta { margin-top: 4px; font-size: 8px; }
  .s-closed { border-radius: 21px; padding: 19px 13px 14px; }
  .s-closed-head { gap: 9px; margin-bottom: 13px; }
  .s-closed-head h2 { font-size: 30px; }
  .s-closed-head p { font-size: 9px; }
  .s-closed-grid { gap: 8px; }
  .s-closed-hit { flex-direction: column; align-items: flex-start; gap: 8px; padding: 8px; }
  .s-closed-media { width: 100%; height: 88px; }
  .s-closed-copy h3 { font-size: 11px; }
  .s-closed-copy p { font-size: 8px; }
  .s-opens { align-self: stretch; justify-content: center; text-align: center; padding: 6px 7px; font-size: 8px; }
}
</style>
