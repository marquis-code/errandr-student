<template>
  <div class="wrap">
    <header class="hero">
      <p class="eyebrow">Search campus</p>
      <h1>What do you need?</h1>
      <p class="hero-sub">Meals, groceries, medicine, laundry, a service — all in one place.</p>
    </header>

    <form class="search" role="search" @submit.prevent="submitSearch">
      <Search class="search-icon" aria-hidden="true" />
      <input
        v-model="query"
        type="search"
        class="search-input"
        placeholder="Try “jollof”, “laundry”, “textbooks”…"
        aria-label="Search"
        autocomplete="off"
        @input="debouncedSearch"
        @keydown.esc="clearSearch"
      />
      <span v-if="searching" class="spinner" aria-label="Searching" />
      <button
        v-else-if="query"
        type="button"
        class="clear"
        aria-label="Clear search"
        @click="clearSearch"
      >
        <X class="h-4 w-4" />
      </button>
    </form>

    <div v-if="!query && recentSearches.length" class="recent">
      <div class="recent-head">
        <span class="inline-flex items-center gap-1.5"><Clock class="h-3.5 w-3.5" /> Recent</span>
        <button type="button" @click="clearRecents">Clear</button>
      </div>
      <div class="recent-chips">
        <button v-for="term in recentSearches" :key="term" type="button" @click="applyQuickSearch(term)">
          {{ term }}
        </button>
      </div>
    </div>

    <!-- Searching -->
    <section v-if="searching && !results.length" class="results" aria-busy="true">
      <div class="grid" aria-hidden="true">
        <div v-for="n in 8" :key="n" class="skeleton-card">
          <div class="skeleton-media" />
          <div class="skeleton-line s3" />
          <div class="skeleton-line s2" />
        </div>
      </div>
      <p class="sr-only">Searching…</p>
    </section>

    <!-- Results -->
    <section v-else-if="query && results.length" class="results">
      <div class="results-head">
        <h2><b>{{ results.length }}</b> result{{ results.length === 1 ? '' : 's' }} for “{{ query }}”</h2>
        <button type="button" class="text-btn" @click="clearSearch">Clear</button>
      </div>

      <div class="grid">
        <button
          v-for="item in results"
          :key="item._id"
          type="button"
          class="card"
          :class="{ closed: item.isOpen === false || item.vendor?.isOpen === false }"
          :disabled="item.isOpen === false || item.vendor?.isOpen === false"
          @click="handleItemClick(item)"
        >
          <div class="media">
            <img
              :src="item.image || item.logo || item.banner || '/placeholder-store.jpg'"
              class="media-img"
              alt=""
              loading="lazy"
            />
            <span v-if="item.price !== undefined" class="price">₦{{ item.price?.toLocaleString() }}</span>
            <span v-if="item.isOpen === false || item.vendor?.isOpen === false" class="closed-veil">
              <Lock class="h-4 w-4" aria-hidden="true" /> Closed
            </span>
          </div>
          <div class="card-body">
            <p class="card-name">{{ item.name || item.storeName }}</p>
            <p class="card-meta">{{ item.vendor?.storeName || item.category || 'Store' }}</p>
          </div>
        </button>
      </div>
    </section>

    <!-- No matches -->
    <section v-else-if="query && !searching" class="state-card">
      <span class="state-icon"><SearchX class="h-6 w-6" aria-hidden="true" /></span>
      <h2>Nothing matches “{{ query }}”</h2>
      <p>Try a shorter word or a different spelling — or start from one of these.</p>
      <div class="fallback-chips">
        <button v-for="s in fallbackSearches" :key="s.label" type="button" @click="applyQuickSearch(s.query)">
          {{ s.label }}
        </button>
      </div>
      <NuxtLink to="/vendors" class="btn">
        Browse every store <ArrowRight class="h-4 w-4" aria-hidden="true" />
      </NuxtLink>
    </section>

    <!-- Discover -->
    <section v-else-if="!query" class="discover">
      <div class="discover-head">
        <span class="state-icon soft"><Sparkles class="h-6 w-6" aria-hidden="true" /></span>
        <div>
          <h2>Start with a craving or a task</h2>
          <p>Tap a shortcut, or type above — results appear as you go.</p>
        </div>
      </div>

      <div class="quick-grid">
        <button
          v-for="s in quickSearches"
          :key="s.label"
          type="button"
          class="quick"
          @click="applyQuickSearch(s.query)"
        >
          <span class="quick-icon"><component :is="s.icon" class="h-4 w-4" /></span>
          <span class="quick-text">
            <b>{{ s.label }}</b>
            <small>{{ s.hint }}</small>
          </span>
          <ArrowUpRight class="quick-arrow" aria-hidden="true" />
        </button>
      </div>

      <div class="discover-foot">
        <NuxtLink to="/vendors" class="browse-all">
          Browse every store <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  Search,
  SearchX,
  Lock,
  X,
  Clock,
  Sparkles,
  Utensils,
  ShoppingBasket,
  Pill,
  Shirt,
  BookOpen,
  Wrench,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-vue-next';
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { search_api } from '@/api_factory/modules/search';

definePageMeta({ layout: 'student' });

const router = useRouter();
const route = useRoute();
const query = ref('');
const results = ref<any[]>([]);
const searching = ref(false);
const recentSearches = ref<string[]>([]);
const RECENT_KEY = 'errandr_recent_searches';

const quickSearches = [
  { label: 'Jollof & rice', query: 'jollof', hint: 'Hot meals nearby', icon: Utensils },
  { label: 'Groceries', query: 'groceries', hint: 'Provisions & snacks', icon: ShoppingBasket },
  { label: 'Pharmacy', query: 'pharmacy', hint: 'Medicine & care', icon: Pill },
  { label: 'Laundry', query: 'laundry', hint: 'Wash & iron', icon: Shirt },
  { label: 'Textbooks', query: 'textbooks', hint: 'Course materials', icon: BookOpen },
  { label: 'Errands', query: 'errand', hint: 'Get something done', icon: Wrench },
];

const fallbackSearches = quickSearches.slice(0, 3);

let searchSeq = 0;
const performSearch = async () => {
  const term = query.value.trim();
  if (!term) {
    results.value = [];
    searching.value = false;
    return;
  }

  const seq = ++searchSeq;
  searching.value = true;
  try {
    const res = await search_api.globalSearch({ q: term });
    if (seq !== searchSeq) return;
    const searchData = (res.data as any)?.data || res.data || {};
    results.value = [
      ...(searchData.products || []),
      ...(searchData.services || []),
      ...(searchData.menuItems || []),
      ...(searchData.vendors || []),
    ];
  } catch (e) {
    if (seq === searchSeq) {
      console.error(e);
      results.value = [];
    }
  } finally {
    if (seq === searchSeq) searching.value = false;
  }
};

let timeout: ReturnType<typeof setTimeout> | null = null;
const debouncedSearch = () => {
  if (timeout) clearTimeout(timeout);
  timeout = setTimeout(performSearch, 300);
};

const rememberSearch = (term: string) => {
  const clean = term.trim();
  if (clean.length < 2) return;
  recentSearches.value = [
    clean,
    ...recentSearches.value.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches.value));
  } catch {
    /* storage can be blocked */
  }
};

const clearRecents = () => {
  recentSearches.value = [];
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    /* storage can be blocked */
  }
};

const submitSearch = () => {
  rememberSearch(query.value);
  performSearch();
};

const applyQuickSearch = (term: string) => {
  query.value = term;
  rememberSearch(term);
  performSearch();
};

const clearSearch = () => {
  query.value = '';
  results.value = [];
  searching.value = false;
};

onMounted(() => {
  try {
    const stored = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    if (Array.isArray(stored)) recentSearches.value = stored.slice(0, 5);
  } catch {
    /* ignore corrupt storage */
  }

  if (route.query.q) {
    query.value = route.query.q as string;
    performSearch();
  }
});

onBeforeUnmount(() => {
  if (timeout) clearTimeout(timeout);
});

const handleItemClick = (item: any) => {
  if (item.isOpen === false || item.vendor?.isOpen === false) return;
  rememberSearch(query.value);
  router.push(`/vendors/${item.vendor?._id || item._id}`);
};

useHead({ title: 'Search - Erranders' });
</script>

<style scoped>
.wrap {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 96px;
}

.hero {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.eyebrow {
  margin: 0;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dash-accent);
}

.hero h1 {
  margin: 2px 0 0;
  font-size: clamp(25px, 5vw, 31px);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.1;
  color: var(--dash-ink);
}

.hero-sub {
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--dash-muted);
}

/* Search field */
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 760px;
  padding: 6px 8px 6px 16px;
  border: 1px solid var(--dash-line);
  border-radius: 18px;
  background: var(--dash-surface);
  box-shadow: 0 1px 2px rgba(20, 17, 16, 0.03);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.search:focus-within {
  border-color: var(--dash-accent);
  box-shadow: 0 0 0 4px rgba(242, 106, 46, 0.12);
}

.search-icon {
  width: 20px;
  height: 20px;
  flex: none;
  color: var(--dash-faint);
}

.search-input {
  flex: 1;
  min-width: 0;
  padding: 12px 0;
  border: 0;
  background: transparent;
  color: var(--dash-ink);
  font-size: 16px;
  font-weight: 600;
  outline: none;
}

.search-input::placeholder {
  color: var(--dash-faint);
  font-weight: 500;
}

/* Our clear button replaces the browser's tiny native one. */
.search-input::-webkit-search-cancel-button {
  display: none;
}

.clear {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: var(--dash-page);
  color: var(--dash-muted);
  cursor: pointer;
}

.clear:hover {
  color: var(--dash-ink);
}

.spinner {
  width: 18px;
  height: 18px;
  margin-right: 8px;
  flex: none;
  border: 2px solid rgba(242, 106, 46, 0.25);
  border-top-color: var(--dash-accent);
  border-radius: 999px;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Recent searches */
.recent {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: -6px;
}

.recent-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dash-faint);
}

.recent-head button {
  border: 0;
  background: transparent;
  color: var(--dash-faint);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.recent-head button:hover {
  color: var(--dash-accent);
}

.recent-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.recent-chips button {
  padding: 8px 13px;
  border: 1px solid var(--dash-line);
  border-radius: 999px;
  background: var(--dash-surface);
  color: var(--dash-ink);
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
}

.recent-chips button:hover {
  border-color: var(--dash-accent);
  color: var(--dash-accent);
}

/* Results */
.results-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.results-head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--dash-muted);
}

.results-head h2 b {
  font-weight: 800;
  color: var(--dash-ink);
}

.text-btn {
  border: 0;
  background: transparent;
  color: var(--dash-muted);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.text-btn:hover {
  color: var(--dash-accent);
}

.grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 720px) {
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1100px) {
  .grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.card {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--dash-line);
  border-radius: 16px;
  background: var(--dash-surface);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}

.card:hover:not(.closed) {
  border-color: var(--dash-accent);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(20, 17, 16, 0.06);
}

.card.closed {
  cursor: not-allowed;
}

.media {
  position: relative;
  aspect-ratio: 1 / 1;
  background: var(--dash-page);
}

.media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card.closed .media-img {
  opacity: 0.45;
}

.price {
  position: absolute;
  left: 8px;
  bottom: 8px;
  padding: 4px 9px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.94);
  color: #141110;
  font-size: 12.5px;
  font-weight: 800;
}

.closed-veil {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: rgba(20, 17, 16, 0.55);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.card-body {
  padding: 10px 12px 12px;
}

.card-name {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--dash-ink);
}

.card-meta {
  margin: 2px 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--dash-muted);
}

/* Empty / discover */
.state-card,
.discover {
  border: 1px solid var(--dash-line);
  border-radius: 20px;
  background: var(--dash-surface);
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 38px 20px;
  text-align: center;
}

.state-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  flex: none;
  border-radius: 16px;
  background: var(--dash-page);
  color: var(--dash-muted);
}

.state-icon.soft {
  background: rgba(242, 106, 46, 0.1);
  color: var(--dash-accent);
}

.state-card h2,
.discover-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--dash-ink);
}

.state-card p,
.discover-head p {
  margin: 0;
  max-width: 42ch;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--dash-muted);
}

.fallback-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}

.fallback-chips button {
  padding: 8px 13px;
  border: 1px solid var(--dash-line);
  border-radius: 999px;
  background: var(--dash-surface);
  color: var(--dash-ink);
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
}

.fallback-chips button:hover {
  border-color: var(--dash-accent);
  color: var(--dash-accent);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  padding: 11px 16px;
  border-radius: 12px;
  background: var(--dash-ink);
  color: var(--dash-page);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.discover {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px;
}

.discover-head {
  display: flex;
  align-items: flex-start;
  gap: 13px;
}

.quick-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

@media (min-width: 560px) {
  .quick-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .quick-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.quick {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 12px;
  border: 1px solid var(--dash-line);
  border-radius: 14px;
  background: var(--dash-page);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.quick:hover {
  border-color: var(--dash-accent);
  background: var(--dash-surface);
}

.quick-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 11px;
  background: rgba(242, 106, 46, 0.1);
  color: var(--dash-accent);
}

.quick-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}

.quick-text b {
  font-size: 13.5px;
  font-weight: 750;
  color: var(--dash-ink);
}

.quick-text small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  color: var(--dash-muted);
}

.quick-arrow {
  width: 15px;
  height: 15px;
  margin-left: auto;
  flex: none;
  color: var(--dash-faint);
}

.discover-foot {
  padding-top: 14px;
  border-top: 1px solid var(--dash-line);
}

.browse-all {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--dash-ink);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.browse-all:hover {
  color: var(--dash-accent);
}

/* Skeletons */
.skeleton-card {
  overflow: hidden;
  border: 1px solid var(--dash-line);
  border-radius: 16px;
  background: var(--dash-surface);
}

.skeleton-media {
  aspect-ratio: 1 / 1;
  background: var(--dash-page);
  animation: pulse 1.1s ease-in-out infinite;
}

.skeleton-line {
  height: 11px;
  margin: 10px 12px;
  border-radius: 999px;
  background: var(--dash-page);
  animation: pulse 1.1s ease-in-out infinite;
}

.skeleton-line.s3 {
  width: 72%;
}

.skeleton-line.s2 {
  width: 46%;
  margin-bottom: 14px;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
