<template>
  <div class="home">
    <!-- Header: greeting once, then chips. No second welcome banner. -->
    <header class="home-head">
      <div class="head-top">
        <div class="min-w-0">
          <p class="greet">{{ greeting }}</p>
          <h1 class="name">{{ user?.firstName || 'Student' }}.</h1>
        </div>

        <button type="button" class="points-pill" @click="isRedeemModalOpen = true">
          <Trophy class="h-4 w-4" aria-hidden="true" />
          <span>{{ (user?.points || 0).toLocaleString() }}</span>
          <small>pts</small>
        </button>
      </div>

      <div class="stat-row">
        <NuxtLink to="/dashboard/leaderboard" class="stat">
          <Flame class="h-3.5 w-3.5" aria-hidden="true" />
          {{ user?.streakCount || 0 }}-day streak
        </NuxtLink>
        <span class="stat-dot" aria-hidden="true" />
        <NuxtLink to="/dashboard/leaderboard" class="stat">
          <BarChart3 class="h-3.5 w-3.5" aria-hidden="true" />
          #{{ rank }} on campus
        </NuxtLink>
      </div>
    </header>

    <!-- Year-end recap: one seasonal doorway, not a permanent tile. -->
    <NuxtLink
      v-if="isWrappedSeason"
      to="/wrapped"
      class="group flex items-center gap-3 rounded-2xl bg-[#14110e] p-4 text-white transition-transform hover:-translate-y-0.5"
    >
      <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F26A2E] text-lg">✦</div>
      <div class="min-w-0 flex-1">
        <p class="text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#ffb192]">Erranders Wrapped · {{ new Date().getFullYear() }}</p>
        <p class="mt-0.5 text-sm font-extrabold">Your year, wrapped.</p>
        <p class="mt-0.5 truncate text-[11px] text-white/55">Orders, cravings and campus moments — made to be seen.</p>
      </div>
      <ArrowRight class="h-4 w-4 shrink-0 text-[#F26A2E]" aria-hidden="true" />
    </NuxtLink>

    <!-- Live order: the one dark surface that means act now. -->
    <section v-if="activeOrder" class="hero">
      <article class="live">
        <div class="live-top">
          <span class="live-dot" aria-hidden="true"></span>
          <p class="live-status">{{ statusLabel(activeOrder.status) }}</p>
          <span v-if="eta" class="live-eta">{{ eta }} min</span>
        </div>

        <p class="live-title">{{ activeOrder.vendor?.storeName || 'Your order' }}</p>
        <p class="live-sub">
          <template v-if="runnerName">Runner · {{ runnerName }}</template>
          <template v-else>Looking for a runner…</template>
        </p>

        <ol class="steps" aria-label="Delivery progress">
          <li
            v-for="(step, i) in STEPS"
            :key="step.key"
            class="step"
            :class="{ done: i < stepIndex, current: i === stepIndex }"
            :aria-current="i === stepIndex ? 'step' : undefined"
          >
            <span class="step-dot" aria-hidden="true"></span>
            <span class="step-label">{{ step.label }}</span>
          </li>
        </ol>

        <div class="live-actions">
          <NuxtLink :to="`/dashboard/orders/${activeOrder._id}`" class="btn btn-accent">
            Track order
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
          <a v-if="runnerPhone" :href="`tel:${runnerPhone}`" class="btn btn-ghost">
            <Phone class="w-4 h-4" aria-hidden="true" />
            Call runner
          </a>
        </div>
      </article>

      <!-- Ticket stub: notched edges, perforation, PIN in display type. -->
      <aside class="ticket" aria-label="Delivery PIN">
        <p class="ticket-label">Give this PIN to your runner</p>
        <p class="ticket-pin">{{ activeOrder.deliveryPin }}</p>
        <div class="perforation" aria-hidden="true"></div>
        <button type="button" class="btn btn-ticket" @click="copyPin(activeOrder.deliveryPin)">
          <Copy class="w-4 h-4" aria-hidden="true" />
          Copy code
        </button>
      </aside>
    </section>

    <!-- Nothing live: one question, one field, four ways in. -->
    <section v-else class="hero-idle">
      <h2 class="ask">What do you need?</h2>
      <form class="ask-form" @submit.prevent="handleSearch">
        <Search class="ask-icon" aria-hidden="true" />
        <input
          v-model="searchQuery"
          type="search"
          class="ask-input"
          placeholder="Jollof, laundry pickup, an old fan to swap…"
          aria-label="Search stores and services"
        />
        <button type="submit" class="ask-go" aria-label="Search">
          <ArrowRight class="w-5 h-5" aria-hidden="true" />
        </button>
      </form>

      <div class="quick-grid">
        <NuxtLink to="/vendors" class="quick-card">
          <span class="quick-icon"><UtensilsCrossed class="h-4 w-4" aria-hidden="true" /></span>
          <span>Food</span>
        </NuxtLink>
        <NuxtLink to="/errands/custom" class="quick-card">
          <span class="quick-icon"><PackageSearch class="h-4 w-4" aria-hidden="true" /></span>
          <span>Run an errand</span>
        </NuxtLink>
        <NuxtLink to="/market-pool" class="quick-card">
          <span class="quick-icon"><Repeat class="h-4 w-4" aria-hidden="true" /></span>
          <span>Swap something</span>
        </NuxtLink>
        <NuxtLink to="/dashboard/group-orders" class="quick-card">
          <span class="quick-icon"><Users class="h-4 w-4" aria-hidden="true" /></span>
          <span>Group order</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Referral code: the customer should never have to hunt for it. -->
    <section class="ref-card" aria-labelledby="referral-code-title">
      <div class="ref-head">
        <div class="ref-icon" aria-hidden="true"><Gift class="h-5 w-5" /></div>
        <div class="min-w-0">
          <p class="ref-kicker">{{ referralBadge }}</p>
          <h2 id="referral-code-title" class="ref-title keep-type">Your referral code</h2>
        </div>
        <span v-if="user?.referralCount" class="ref-count">{{ user.referralCount }} referred</span>
      </div>

      <div class="ref-code-panel">
        <span class="ref-code-label">Share this code</span>
        <div class="ref-code-row">
          <strong class="ref-code">{{ referralCode || 'Loading…' }}</strong>
          <button
            type="button"
            class="ref-copy"
            :disabled="!referralCode"
            :aria-label="referralCopied ? 'Referral code copied' : 'Copy referral code'"
            @click="copyReferralCode"
          >
            <component :is="referralCopied ? Check : Copy" class="h-4 w-4" aria-hidden="true" />
            {{ referralCopied ? 'Copied' : 'Copy code' }}
          </button>
        </div>
        <p class="ref-code-hint">They enter this code when creating their account.</p>
      </div>

      <div v-if="referralConfig" class="ref-rewards">
        <div class="ref-reward-item">
          <span class="ref-reward-label">New customer gets</span>
          <strong class="ref-reward-value">₦{{ referralRewardNumbers.newUser }}</strong>
          <span class="ref-reward-detail">wallet credit at signup</span>
        </div>
        <div class="ref-reward-item">
          <span class="ref-reward-label">You get</span>
          <strong class="ref-reward-value">₦{{ referralRewardNumbers.referrer }}</strong>
          <span class="ref-reward-detail">after their delivered + paid ₦{{ referralRewardNumbers.qualifying }}+ order</span>
        </div>
      </div>
      <p v-else class="ref-reward-fallback">{{ referralRewardText }}</p>

      <button type="button" class="ref-share" :disabled="!referralCode" @click="shareReferral">
        <Share2 class="h-4 w-4" aria-hidden="true" />
        Share my code with a friend
      </button>

      <p class="ref-foot">
        Only brand-new customers qualify. Cashback is released after the order is delivered and paid.
      </p>
    </section>

    <!-- Retention: one review, one reorder, one reward. Never a wall of cards. -->
    <section v-if="retentionSummary" class="grid gap-2 sm:grid-cols-2">
      <div
        v-if="retentionSummary.pendingReview"
        class="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4"
      >
        <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#F26A2E]">
          <Star class="h-4 w-4" aria-hidden="true" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">A quick rating</p>
          <p class="truncate text-sm font-bold text-gray-900">How was {{ retentionSummary.pendingReview.vendor }}?</p>
        </div>
        <NuxtLink :to="`/orders/${retentionSummary.pendingReview.id}`" class="shrink-0 rounded-lg bg-[#F26A2E] px-3 py-2 text-[11px] font-extrabold text-white">
          Rate
        </NuxtLink>
      </div>

      <div
        v-else-if="retentionSummary.usualOrder || retentionSummary.lastOrder?.canReorder"
        class="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4"
      >
        <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#F26A2E]">
          <RefreshCw class="h-4 w-4" aria-hidden="true" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">Your usual</p>
          <p class="truncate text-sm font-bold text-gray-900">
            {{ retentionSummary.usualOrder?.vendor || retentionSummary.lastOrder.vendor }}
          </p>
          <p v-if="retentionSummary.usualOrder?.items?.length" class="truncate text-[10px] text-gray-400">
            {{ retentionSummary.usualOrder.items.map((i: any) => i.name).join(' · ') }}
          </p>
        </div>
        <NuxtLink
          :to="`/orders/${retentionSummary.usualOrder?.orderId || retentionSummary.lastOrder.id}`"
          class="shrink-0 rounded-lg border border-gray-200 px-3 py-2 text-[11px] font-extrabold text-gray-900"
        >
          Reorder
        </NuxtLink>
      </div>

      <div class="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4">
        <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#F26A2E]">
          <Trophy class="h-4 w-4" aria-hidden="true" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">
            {{ retentionSummary.loyalty?.tier || 'Bronze' }} · Your next reward
          </p>
          <p class="truncate text-sm font-bold text-gray-900">{{ retentionSummary.nextPerk.label }}</p>
        </div>
        <NuxtLink to="/dashboard/quests" class="shrink-0 text-[11px] font-extrabold text-[#B84416]">View</NuxtLink>
      </div>
    </section>

    <section
      v-if="retentionSummary?.nps?.due"
      class="rounded-2xl border border-gray-100 bg-white p-4"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">One quick question</p>
          <p class="mt-1 text-sm font-bold text-gray-900">How likely are you to recommend Erranders?</p>
        </div>
        <button type="button" class="text-[10px] font-bold text-gray-400" @click="retentionSummary.nps.due = false">Not now</button>
      </div>
      <div class="mt-3 flex flex-wrap gap-1">
        <button
          v-for="n in 11"
          :key="n"
          type="button"
          class="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 text-[11px] font-bold text-gray-700 transition-colors hover:border-[#F26A2E] hover:bg-[#FFF7F2] hover:text-[#B84416] disabled:opacity-40"
          :disabled="submittingNps"
          :aria-label="`Score ${n - 1} out of 10`"
          @click="submitNps(n - 1)"
        >
          {{ n - 1 }}
        </button>
      </div>
      <p class="mt-2 text-[10px] text-gray-400">0 = not likely · 10 = extremely likely</p>
    </section>

    <!-- Christmas campaign card: hidden while a delivery is live, to keep focus on the order. -->
    <CoreChristmasHero v-if="!activeOrder" />

    <!-- Payment prompt sits above everything except a live order. -->
    <section v-if="unpaidOrder" class="pay">
      <div class="min-w-0">
        <p class="pay-title">Payment needed</p>
        <p class="pay-sub">
          Order #{{ unpaidOrder.orderNumber || unpaidOrder._id?.slice(-6) }} is waiting. A runner can't be sent until it's paid.
        </p>
      </div>
      <NuxtLink :to="`/dashboard/orders/${unpaidOrder._id}`" class="btn btn-dark shrink-0">
        Pay now
      </NuxtLink>
    </section>

    <!-- Bento: three ways in, one hierarchy. -->
    <section class="bento">
      <NuxtLink to="/errands/custom" class="tile tile-errand">
        <div class="tile-head">
          <PackageSearch class="w-6 h-6" aria-hidden="true" />
          <span class="tile-tag">Set your own price</span>
        </div>
        <h3 class="tile-title">Need an errand run?</h3>
        <p class="tile-body">Laundry, documents, groceries — a student runs it for you.</p>
        <span class="tile-cta">
          Request an errand
          <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
        </span>
      </NuxtLink>

      <NuxtLink to="/market-pool" class="tile tile-barter">
        <div class="tile-head">
          <Repeat class="w-5 h-5" aria-hidden="true" />
          <span class="tile-tag">Campus market</span>
        </div>
        <h3 class="tile-title">Sell what you don't use</h3>
        <p class="tile-body">Fans, textbooks, mattresses. Cash or swap, escrow protected.</p>
        <span class="tile-cta">
          Explore barter
          <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
        </span>
      </NuxtLink>

      <button type="button" class="tile tile-points" @click="isRedeemModalOpen = true">
        <div class="ring" role="img" :aria-label="`${user?.points || 0} of ${REDEEM_MIN} points`">
          <svg viewBox="0 0 44 44" class="ring-svg" aria-hidden="true">
            <circle cx="22" cy="22" r="18" class="ring-track" />
            <circle
              cx="22"
              cy="22"
              r="18"
              class="ring-fill"
              :style="{ strokeDashoffset: ringOffset }"
            />
          </svg>
          <span class="ring-text">{{ user?.points || 0 }}</span>
        </div>
        <div class="min-w-0 text-left">
          <p class="tile-title sm">Redeem points</p>
          <p class="tile-body sm">{{ pointsToGo }} to go</p>
        </div>
      </button>
    </section>

    <!-- Open now: live stores only. Closed ones collapse into one line. -->
    <section class="open">
      <div class="open-head">
        <h2 class="section-title">Open right now</h2>
        <NuxtLink to="/vendors" class="section-link">All stores</NuxtLink>
      </div>

      <div v-if="loading" class="store-grid">
        <div v-for="i in 3" :key="i" class="store-skel" />
      </div>

      <div v-else-if="openVendors.length === 0" class="quiet">
        <MoonStar class="w-6 h-6" aria-hidden="true" />
        <p>Campus is quiet — no store is open right now.</p>
        <button type="button" class="btn btn-ghost" @click="fetchHomeData">
          <RefreshCw class="w-4 h-4" aria-hidden="true" /> Check again
        </button>
      </div>

      <div v-else class="store-grid">
        <NuxtLink
          v-for="vendor in openVendors"
          :key="vendor._id"
          :to="`/vendors/${vendor._id}`"
          class="store"
        >
          <div class="store-media">
            <video
              v-if="isVideo(vendor.logo || vendor.banner)"
              :src="vendor.logo || vendor.banner"
              class="store-img"
              autoplay
              loop
              muted
              playsinline
            />
            <img v-else :src="vendor.logo || vendor.banner || '/placeholder-store.jpg'" class="store-img" alt="" />
          </div>
          <div class="store-body">
            <p class="store-name">{{ vendor.storeName }}</p>
            <p class="store-meta">
              {{ vendor.category || 'Store' }}
              <span aria-hidden="true">·</span>
              {{ vendor.preparationTime || 20 }} min
            </p>
          </div>
        </NuxtLink>
      </div>

      <NuxtLink v-if="closedCount > 0" to="/vendors" class="closed-line">
        <Lock class="w-4 h-4" aria-hidden="true" />
        <span>{{ closedCount }} more {{ closedCount === 1 ? 'place is' : 'places are' }} closed. See when they open.</span>
      </NuxtLink>

      <p v-if="fetchError === 'network'" class="offline">
        <WifiOff class="w-4 h-4" aria-hidden="true" /> No connection. Showing what we last had.
      </p>
    </section>

    <RedeemPointsModal
      :is-open="isRedeemModalOpen"
      :current-points="user?.points || 0"
      @close="isRedeemModalOpen = false"
      @redeemed="handlePointsRedeemed"
    />
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/modules/auth';
import { useLandingPage } from '@/composables/modules/landing';
import { useUser } from '@/composables/modules/auth/user';
import { useStudentOrders } from '@/composables/modules/orders';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Flame,
  Gift,
  Lock,
  MoonStar,
  PackageSearch,
  Phone,
  RefreshCw,
  Repeat,
  Search,
  Share2,
  Star,
  Trophy,
  Users,
  UtensilsCrossed,
  WifiOff,
} from 'lucide-vue-next';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useCustomToast } from '@/composables/core/useCustomToast';
import RedeemPointsModal from '@/components/core/RedeemPointsModal.vue';
import { retention_api } from '@/api_factory/modules/retention';
import { rewards_api } from '@/api_factory/modules/rewards';
import { referrals_api } from '@/api_factory/modules/referrals';

definePageMeta({ layout: 'student' });

const router = useRouter();
const { user } = useUser();
const { fetchProfile } = useAuth();
const { loading, onlineVendors, fetchError, fetchHomeData } = useLandingPage();
const { orders: studentOrders, fetchOrders } = useStudentOrders();
const { showToast } = useCustomToast();
const retentionSummary = ref<any>(null);
const submittingNps = ref(false);

const submitNps = async (score: number) => {
  if (submittingNps.value) return;
  submittingNps.value = true;
  try {
    await retention_api.submitNps(score);
    if (retentionSummary.value) retentionSummary.value.nps.due = false;
    showToast({ title: 'Thank you', message: 'Your feedback helps us improve.', toastType: 'success' });
  } catch {
    showToast({ title: 'Could not send', message: 'Please try again later.', toastType: 'error' });
  } finally {
    submittingNps.value = false;
  }
};

const fetchRetention = async () => {
  try {
    const res: any = await retention_api.getSummary();
    retentionSummary.value = res?.data?.data ?? res?.data ?? null;
  } catch {
    // Retention is a progressive enhancement; the dashboard still works without it.
  }
};

const referralProgramme = ref<any>(null);
const referralCode = ref('');
const referralCopied = ref(false);
let referralCopiedTimer: any;

watch(
  () => user.value?.referralCode,
  (code) => {
    if (code) referralCode.value = String(code);
  },
  { immediate: true }
);

const referralCampaignActive = computed(() => Boolean(referralProgramme.value?.campaign?.active));
const referralConfig = computed(() => {
  const programme = referralProgramme.value;
  if (!programme) return null;
  return referralCampaignActive.value ? programme.campaign : programme.standard;
});
const referralRewardNumbers = computed(() => {
  const config = referralConfig.value;
  return {
    newUser: Number(config?.newUserCredit || 0).toLocaleString(),
    referrer: Number(config?.referrerCredit || 0).toLocaleString(),
    qualifying: Number(config?.qualifyingOrderAmount || 0).toLocaleString(),
  };
});

const referralBadge = computed(() => {
  if (!referralCampaignActive.value) return 'Permanent referral programme';
  const end = referralProgramme.value?.campaign?.endAt;
  const date = end ? new Date(end) : null;
  const suffix = date && !Number.isNaN(date.getTime())
    ? ` · ends ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`
    : '';
  return `December referral bonus${suffix}`;
});
const referralRewardText = computed(() => {
  const config = referralConfig.value;
  if (!config) return 'Invite a new customer to Erranders and earn wallet credit.';
  const newCredit = Number(config.newUserCredit || 0).toLocaleString();
  const referrerCredit = Number(config.referrerCredit || 0).toLocaleString();
  const qualifying = Number(config.qualifyingOrderAmount || 0).toLocaleString();
  return `They get ₦${newCredit} wallet credit. You get ₦${referrerCredit} after their order of ₦${qualifying}+ is delivered and paid.`;
});
const loadReferral = async () => {
  const tasks: Promise<any>[] = [];
  if (!referralCode.value) {
    tasks.push((async () => {
      try {
        const res: any = await rewards_api.getMyReferralCode();
        const code = res?.data?.code || res?.data?.data?.code || res?.code;
        if (code) referralCode.value = String(code);
      } catch {
        // The code is normally already on the profile; a failure here must not break the dashboard.
      }
    })());
  }
  tasks.push((async () => {
    try {
      const res: any = await referrals_api.getProgramme();
      referralProgramme.value = res?.data?.data || res?.data || null;
    } catch {
      // Keep the generic referral copy if rates are unavailable.
    }
  })());
  await Promise.allSettled(tasks);
};

const copyReferralCode = async () => {
  if (!referralCode.value) return;
  try {
    await navigator.clipboard.writeText(referralCode.value);
    referralCopied.value = true;
    if (referralCopiedTimer) clearTimeout(referralCopiedTimer);
    referralCopiedTimer = setTimeout(() => { referralCopied.value = false; }, 1800);
    showToast({ title: 'Code copied', message: 'Your referral code is ready to share.', toastType: 'success' });
  } catch {
    showToast({ title: 'Could not copy', message: 'Select and copy your referral code manually.', toastType: 'error' });
  }
};

const shareReferral = async () => {
  if (!referralCode.value) return;
  const url = `https://www.erranders.org/auth/register?ref=${encodeURIComponent(referralCode.value)}`;
  const text = `Use my Erranders referral code ${referralCode.value} when you sign up. ${referralRewardText.value}`;
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title: 'Join Erranders', text, url });
      return;
    } catch {
      // User closed the native share sheet; fall through to WhatsApp.
    }
  }
  if (typeof window !== 'undefined') {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener');
  }
};

const REDEEM_MIN = 500;

const searchQuery = ref('');
const isRedeemModalOpen = ref(false);

const STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'picked_up', label: 'Picked up' },
  { key: 'on_the_way', label: 'On the way' },
  { key: 'arrived', label: 'Arrived' },
];

/** Positions a status on the four-step rail. Unknown statuses sit at step one. */
const STEP_INDEX: Record<string, number> = {
  confirmed: 0,
  preparing: 0,
  picked_up: 1,
  ready_for_pickup: 1,
  in_transit: 2,
  on_the_way: 2,
  interception_in_progress: 2,
  arrived: 3,
  delivered: 3,
};

const greeting = computed(() => {
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() === 25) return 'Merry Christmas,';
  if (now.getMonth() === 11 && now.getDate() === 24) return 'Happy Christmas Eve,';
  const hour = now.getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
});

/*
 * An order is only "live" if nothing about it says it is over.
 *
 * The status is the primary signal, but a refunded payment or a recorded cancellation is just
 * as final — support can refund without the order status moving, and a stale card on the home
 * screen made a cancelled errand look like it was still coming.
 */
const CLOSED_STATUSES = ['cancelled', 'refunded', 'delivered', 'failed', 'disputed'];

const isClosedOrder = (order: any) => {
  const status = String(order?.status || '').toLowerCase();
  if (CLOSED_STATUSES.includes(status)) return true;
  if (String(order?.paymentStatus || '').toLowerCase() === 'refunded') return true;
  if (order?.cancelledAt) return true;
  return false;
};

/*
 * A live order also has to be recent. An order can be left in `picked_up` by a failed
 * cancellation from before the fix; it would otherwise sit on the home screen forever,
 * telling the student a runner has an order that ended weeks ago. Campus trips finish in
 * hours, so anything untouched for a day is history, not a live delivery.
 */
const LIVE_ORDER_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const isStaleOrder = (order: any) => {
  const stamp = order?.pickedUpAt || order?.updatedAt || order?.createdAt;
  if (!stamp) return false;
  const timestamp = new Date(stamp).getTime();
  return Number.isFinite(timestamp) && Date.now() - timestamp > LIVE_ORDER_MAX_AGE_MS;
};

const activeOrder = computed(() => {
  const live = ['picked_up', 'in_transit', 'ready_for_pickup', 'confirmed', 'preparing', 'interception_in_progress'];
  return (
    (studentOrders.value || []).find(
      (o: any) =>
        live.includes(String(o.status || '').toLowerCase()) &&
        o.deliveryPin &&
        !isClosedOrder(o) &&
        !isStaleOrder(o),
    ) || null
  );
});

const unpaidOrder = computed(() => {
  const waiting = ['awaiting_payment', 'awaiting_payment_confirmation'];
  return (
    (studentOrders.value || []).find(
      (o: any) =>
        waiting.includes(String(o.status || '').toLowerCase()) &&
        !isClosedOrder(o) &&
        !isStaleOrder(o),
    ) || null
  );
});

const stepIndex = computed(() => {
  const status = String(activeOrder.value?.status || '').toLowerCase();
  return STEP_INDEX[status] ?? 0;
});

const runnerName = computed(() => {
  const o: any = activeOrder.value;
  return o?.errander?.user?.firstName || o?.erranderName || o?.errander?.firstName || '';
});

const runnerPhone = computed(() => {
  const o: any = activeOrder.value;
  return o?.errander?.user?.phone || o?.errander?.phone || '';
});

const eta = computed(() => {
  const o: any = activeOrder.value;
  return o?.estimatedDeliveryTime || o?.eta || '';
});

const statusLabel = (status?: string) => {
  const map: Record<string, string> = {
    confirmed: 'Order confirmed',
    preparing: 'Vendor preparing',
    picked_up: 'Runner has it',
    ready_for_pickup: 'Ready for pickup',
    in_transit: 'On the way to you',
    interception_in_progress: 'Runner on the way',
  };
  return map[String(status || '').toLowerCase()] || 'In progress';
};

const rank = computed(() => ((user.value?.points || 0) > 1000 ? 1 : 42));
const isWrappedSeason = new Date().getMonth() === 11;

const ringOffset = computed(() => {
  const circumference = 2 * Math.PI * 18;
  const ratio = Math.min(1, (user.value?.points || 0) / REDEEM_MIN);
  return circumference * (1 - ratio);
});

const pointsToGo = computed(() => Math.max(0, REDEEM_MIN - (user.value?.points || 0)));

const openVendors = computed(() => (onlineVendors.value || []).filter((v: any) => v?.isOpen !== false).slice(0, 6));
const closedCount = computed(() => (onlineVendors.value || []).filter((v: any) => v?.isOpen === false).length);

const isVideo = (src?: string) => Boolean(src && String(src).match(/\.(mp4|webm|ogg|mov)$/i));

const copyPin = async (pin: string) => {
  if (!pin) return;
  try {
    await navigator.clipboard.writeText(pin);
    showToast({ title: 'Copied', message: 'Delivery PIN copied.', toastType: 'success' } as any);
  } catch {
    showToast({ title: 'Could not copy', message: 'Copy it by hand instead.', toastType: 'error' } as any);
  }
};

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/search', query: { q: searchQuery.value } });
  }
};

const handlePointsRedeemed = (newPoints: number) => {
  if (user.value) user.value.points = newPoints;
};

/*
 * A cancellation can happen while this screen is open (support, the rider, another tab). Keep
 * the live card honest: re-read the orders on focus and every 20 seconds while visible, so a
 * cancelled errand disappears instead of sitting there looking active.
 */
let ordersTimer: ReturnType<typeof setInterval> | null = null;

const refreshOrders = async () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  try {
    await fetchOrders();
  } catch {
    // Offline or a transient API error: keep what is on screen until the next tick.
  }
};

onMounted(async () => {
  await Promise.allSettled([fetchProfile(), fetchOrders(), fetchHomeData(), fetchRetention(), loadReferral()]);
  ordersTimer = setInterval(refreshOrders, 20000);
  document.addEventListener('visibilitychange', refreshOrders);
  window.addEventListener('focus', refreshOrders);
});

onBeforeUnmount(() => {
  if (ordersTimer) clearInterval(ordersTimer);
  document.removeEventListener('visibilitychange', refreshOrders);
  window.removeEventListener('focus', refreshOrders);
});

useHead({
  title: 'Home - Erranders',
  meta: [{ name: 'description', content: 'Order food, run errands, swap what you do not use — on campus.' }],
});
</script>

<style scoped>
/*
 * One page, two surfaces: warm off-white by day, near-black by night. Every colour below reads
 * from a variable so dark mode is a handful of overrides rather than a second set of classes.
 */
.home {
  --accent: #f26a2e;
  --accent-ink: #ffffff;
  --ink: #141110;
  --muted: #6b655d;
  --faint: #97908a;
  --line: #e8e2d9;
  --surface: #ffffff;
  --page: #ffffff;
  --soft: #f7f4ef;
  --dark: #16120f;
  --radius: 18px;

  color: var(--ink);
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 96px;
  font-size: 15px;

  /* Page tint bleeds past the container padding without changing layout, so dark mode has a
     dark page rather than dark cards on a white sheet. */
  background: var(--page);
  box-shadow: 0 0 0 100vmax var(--page);
  clip-path: inset(0 -100vmax);
}

:global(html.dark) .home {
  --ink: #f6f2ec;
  --muted: #b3aca3;
  --faint: #8b847c;
  --line: #2c2721;
  --surface: #1b1713;
  --page: #12100e;
  --soft: #1b1713;
  --dark: #0c0a09;
  --accent-ink: #171310;
}

/* ─── Header ─── */
.home-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 2px;
}

.head-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.points-pill {
  display: inline-flex;
  align-items: flex-end;
  gap: 5px;
  flex: none;
  padding: 10px 14px;
  border: 0;
  border-radius: 14px;
  background: var(--accent);
  color: var(--accent-ink);
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(242, 106, 46, 0.18);
}

.points-pill small {
  font-size: 10px;
  font-weight: 700;
  opacity: 0.8;
  padding-bottom: 1px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.stat {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 650;
  text-decoration: none;
}

.stat:hover {
  color: var(--accent);
}

.stat-dot {
  width: 3px;
  height: 3px;
  border-radius: 999px;
  background: var(--faint);
}

.greet {
  font-size: 15px;
  font-weight: 600;
  color: var(--muted);
  margin: 0;
}

.name {
  font-size: clamp(28px, 6vw, 40px);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
  margin: 2px 0 0;
  color: var(--ink);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font-size: 13px;
  font-weight: 650;
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.chip:hover {
  border-color: var(--accent);
}

.chip-accent {
  border-color: transparent;
  background: var(--accent);
  color: var(--accent-ink);
}

.chip-icon {
  width: 15px;
  height: 15px;
  opacity: 0.85;
}

/* ─── Live order ─── */
.ref-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border-radius: 22px;
  background: #ffffff;
  color: #171310;
  border: 1px solid #efe7dc;
  box-shadow: 0 18px 34px -28px rgba(20, 14, 8, 0.28);
}
.ref-head { display: flex; align-items: center; gap: 11px; }
.ref-icon { display: grid; place-items: center; flex: 0 0 auto; width: 42px; height: 42px; border-radius: 14px; background: #fff1e8; color: #e65a1e; border: 1px solid #ffe2d2; }
.ref-kicker { margin: 0; font-size: 9px; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: #d9551d; }
.ref-title { margin: 3px 0 0; color: #171310; font-size: 23px; font-weight: 900; letter-spacing: -0.035em; line-height: 1.08; }
.ref-count { margin-left: auto; flex: 0 0 auto; padding: 5px 8px; border-radius: 999px; background: #f6f1ea; color: #74695e; font-size: 10px; font-weight: 800; }
.ref-code-panel { padding: 13px 14px; border-radius: 16px; background: #fff6ef; border: 1px solid #ffe1d1; }
.ref-code-label { display: block; margin-bottom: 4px; font-size: 9px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #9a6a55; }
.ref-code-row { display: flex; align-items: center; gap: 9px; }
.ref-code { flex: 1; min-width: 0; overflow: visible; text-overflow: clip; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: clamp(20px, 6.2vw, 29px); font-weight: 900; letter-spacing: 0.025em; line-height: 1.15; color: #171310; }
.ref-copy { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 42px; padding: 9px 12px; border: 0; border-radius: 12px; background: #f26a2e; color: #ffffff; font-size: 10px; font-weight: 800; white-space: nowrap; box-shadow: 0 8px 16px -10px rgba(242, 106, 46, 0.7); transition: background 0.15s ease, transform 0.15s ease; }
.ref-copy:hover { background: #e6511a; }
.ref-copy:active, .ref-share:active { transform: scale(0.97); }
.ref-copy:disabled, .ref-share:disabled { opacity: 0.5; }
.ref-code-hint { margin: 9px 0 0; color: #8e776a; font-size: 10.5px; font-weight: 500; line-height: 1.45; }
.ref-rewards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.ref-reward-item { min-width: 0; padding: 11px 12px; border-radius: 14px; background: #faf8f5; border: 1px solid #eee7dd; }
.ref-reward-label { display: block; color: #7f7468; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.09em; }
.ref-reward-value { display: block; margin-top: 4px; color: #171310; font-size: 22px; font-weight: 900; letter-spacing: -0.035em; line-height: 1.1; }
.ref-reward-detail { display: block; margin-top: 3px; color: #8d8175; font-size: 10px; font-weight: 500; line-height: 1.35; }
.ref-reward-fallback { margin: 0; color: #4f463d; font-size: 12.5px; font-weight: 600; line-height: 1.5; }
.ref-share { display: inline-flex; align-items: center; justify-content: center; gap: 7px; width: 100%; min-height: 46px; padding: 11px 14px; border: 0; border-radius: 13px; background: #f26a2e; color: #ffffff; font-size: 12px; font-weight: 800; box-shadow: 0 8px 18px -12px rgba(242, 106, 46, 0.8); transition: background 0.15s ease, transform 0.15s ease; }
.ref-share:hover { background: #e6511a; }
.ref-foot { margin: 0; color: #8a7e71; font-size: 10.5px; font-weight: 500; line-height: 1.5; }

.hero {
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr;
}

@media (min-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1.55fr) minmax(240px, 0.75fr);
    align-items: stretch;
  }
}

.live {
  background: var(--dark);
  color: #fff;
  border-radius: var(--radius);
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.live-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.live-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #4ade80;
  box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.18);
}

.live-status {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.live-eta {
  margin-left: auto;
  font-size: 13px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
}

.live-title {
  margin: 0;
  font-size: clamp(22px, 4vw, 28px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.live-sub {
  margin: 0;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.66);
}

.steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin: 4px 0 0;
  padding: 0;
}

.step {
  position: relative;
  padding-top: 18px;
  font-size: 12.5px;
  font-weight: 650;
  color: rgba(255, 255, 255, 0.42);
}

.step::before {
  content: '';
  position: absolute;
  top: 5px;
  left: 0;
  right: 0;
  height: 2px;
  background: rgba(255, 255, 255, 0.16);
}

.step:first-child::before {
  border-radius: 999px 0 0 999px;
}

.step:last-child::before {
  border-radius: 0 999px 999px 0;
}

.step.done::before,
.step.current::before {
  background: var(--accent);
}

.step-dot {
  position: absolute;
  top: 0;
  left: 0;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

.step.done .step-dot {
  background: var(--accent);
}

.step.current .step-dot {
  background: var(--accent);
  box-shadow: 0 0 0 4px rgba(242, 106, 46, 0.22);
}

.step.done,
.step.current {
  color: #fff;
}

.live-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 2px;
}

/* ─── Ticket ─── */
.ticket {
  position: relative;
  background: var(--accent);
  color: var(--accent-ink);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: center;
  /* Notched edges read as a torn ticket stub. */
  -webkit-mask:
    radial-gradient(14px at 0 50%, transparent 98%, #000) left / 51% 100% no-repeat,
    radial-gradient(14px at 100% 50%, transparent 98%, #000) right / 51% 100% no-repeat;
  mask:
    radial-gradient(14px at 0 50%, transparent 98%, #000) left / 51% 100% no-repeat,
    radial-gradient(14px at 100% 50%, transparent 98%, #000) right / 51% 100% no-repeat;
}

.ticket-label {
  margin: 0;
  font-size: 14px;
  font-weight: 650;
  opacity: 0.9;
}

.ticket-pin {
  margin: 0;
  font-size: clamp(40px, 9vw, 56px);
  font-weight: 800;
  letter-spacing: 0.22em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.perforation {
  border-top: 2px dashed rgba(0, 0, 0, 0.28);
  opacity: 0.6;
  margin: 2px 0;
}

.btn-ticket {
  background: rgba(0, 0, 0, 0.82);
  color: #fff;
  border: 0;
}

/* ─── Buttons ─── */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

.btn:active {
  transform: scale(0.98);
}

.btn-accent {
  background: var(--accent);
  color: var(--accent-ink);
}

.btn-dark {
  background: var(--ink);
  color: var(--page);
}

.btn-ghost {
  background: transparent;
  color: inherit;
  border-color: currentColor;
  opacity: 0.85;
}

.live .btn-ghost {
  border-color: rgba(255, 255, 255, 0.32);
  opacity: 1;
}

/* ─── Idle hero ─── */
.hero-idle {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 1px 2px rgba(20, 17, 16, 0.03);
}

.ask {
  margin: 0 0 14px;
  font-size: clamp(22px, 4vw, 28px);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.ask-form {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 6px 6px 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--soft);
  transition: border-color 0.15s ease, background 0.15s ease;
}

.ask-form:hover {
  border-color: color-mix(in srgb, var(--accent) 28%, var(--line));
}

/* One quiet border on focus. No double ring, no offset outline, no halo. */
.ask-form:focus-within {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--line));
  background: var(--surface);
}

/*
 * The input is a seamless part of the pill. The global keyboard ring painted a second orange
 * rounded box inside it, which read as a thick double border around the field.
 */
.home .ask-input,
.home .ask-input:focus,
.home .ask-input:focus-visible {
  border: 0;
  border-radius: 0;
  outline: none;
  outline-offset: 0;
  background: transparent;
  box-shadow: none;
}

.ask-icon {
  width: 18px;
  height: 18px;
  color: var(--faint);
  flex: none;
}

.ask-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--ink);
  font-size: 15px;
  font-weight: 550;
  padding: 10px 0;
  outline: none;
}

.ask-input::placeholder {
  color: var(--faint);
}

.ask-go {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 0;
  background: var(--accent);
  color: var(--accent-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

@media (min-width: 760px) {
  .quick-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--soft);
  color: var(--ink);
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.quick-card:hover {
  border-color: var(--accent);
  background: var(--surface);
  color: var(--accent);
}

.quick-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 9px;
  background: var(--surface);
  color: var(--accent);
  border: 1px solid var(--line);
}

/* ─── Payment prompt ─── */
.pay {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  border: 1px solid #f5c9a8;
  background: #fff4ec;
  border-radius: var(--radius);
  padding: 16px 18px;
}

:global(html.dark) .pay {
  background: rgba(242, 106, 46, 0.1);
  border-color: rgba(242, 106, 46, 0.36);
}

.pay-title {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
}

.pay-sub {
  margin: 2px 0 0;
  font-size: 14px;
  color: var(--muted);
}

/* ─── Bento ─── */
.bento {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr;
}

@media (min-width: 760px) {
  .bento {
    grid-template-columns: repeat(4, 1fr);
  }

  .tile-errand {
    grid-column: span 2;
    grid-row: span 2;
  }

  .tile-barter {
    grid-column: span 2;
  }

  .tile-points {
    grid-column: span 2;
  }
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border-radius: var(--radius);
  text-decoration: none;
  color: inherit;
  border: 1px solid var(--line);
  background: var(--surface);
  cursor: pointer;
  text-align: left;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.tile:hover {
  transform: translateY(-1px);
  border-color: var(--accent);
}

.tile-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tile-tag {
  font-size: 13px;
  font-weight: 650;
  opacity: 0.75;
}

.tile-title {
  margin: 0;
  font-size: clamp(19px, 3vw, 24px);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.tile-body {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.5;
  opacity: 0.72;
}

.tile-cta {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14.5px;
  font-weight: 750;
  color: var(--accent);
}

.tile-errand {
  background: var(--dark);
  color: #fff;
  border-color: var(--dark);
  justify-content: space-between;
  min-height: 190px;
}

.tile-errand .tile-cta {
  color: var(--accent);
}

.tile-errand:hover {
  border-color: var(--accent);
}

.tile-points {
  flex-direction: row;
  align-items: center;
  gap: 14px;
}

.tile-title.sm {
  font-size: 16px;
}

.tile-body.sm {
  font-size: 13.5px;
}

/* Progress ring for the points tile. */
.ring {
  position: relative;
  width: 56px;
  height: 56px;
  flex: none;
}

.ring-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.ring-track,
.ring-fill {
  fill: none;
  stroke-width: 4;
}

.ring-track {
  stroke: var(--line);
}

.ring-fill {
  stroke: var(--accent);
  stroke-linecap: round;
  stroke-dasharray: 113;
  transition: stroke-dashoffset 0.4s ease;
}

.ring-text {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 14px;
  font-weight: 800;
}

/* ─── Open now ─── */
.open-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.section-title {
  margin: 0;
  font-size: clamp(19px, 3vw, 22px);
  font-weight: 800;
  letter-spacing: -0.025em;
}

.section-link {
  font-size: 14px;
  font-weight: 700;
  color: var(--accent);
  text-decoration: none;
}

.store-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr;
}

@media (min-width: 560px) {
  .store-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .store-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.store {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--surface);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease;
}

.store:hover {
  border-color: var(--accent);
}

.store-media {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  overflow: hidden;
  flex: none;
  background: var(--page);
}

.store-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.store-body {
  min-width: 0;
}

.store-name {
  margin: 0;
  font-size: 15.5px;
  font-weight: 750;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.store-meta {
  margin: 3px 0 0;
  font-size: 13.5px;
  color: var(--muted);
}

.store-skel {
  height: 88px;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--line);
  animation: pulse 1.6s ease-in-out infinite;
}

.closed-line {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px dashed var(--line);
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.closed-line:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.quiet {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 32px 20px;
  border-radius: var(--radius);
  border: 1px dashed var(--line);
  background: var(--surface);
  color: var(--muted);
  text-align: center;
}

.quiet p {
  margin: 0;
  font-size: 14.5px;
}

.offline {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--muted);
}

/* Visible keyboard focus everywhere, including the ticket and tiles. */
.home :where(a, button, input):focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
  border-radius: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .home *,
  .home *::before,
  .home *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
