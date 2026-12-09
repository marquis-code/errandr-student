<template>
  <div class="bf-page">
    <LandingNavbar />

    <main>
      <!-- ── Hero ─────────────────────────────────────────────────────── -->
      <section class="bf-hero">
        <div class="bf-hero-glow bf-hero-glow-a" aria-hidden="true" />
        <div class="bf-hero-glow bf-hero-glow-b" aria-hidden="true" />
        <div class="bf-hero-lines" aria-hidden="true" />

        <div class="bf-hero-inner">
          <p class="bf-eyebrow">
            <Sparkles class="h-3.5 w-3.5" aria-hidden="true" />
            Erranders Black Weekend · 11–13 December 2026
          </p>

          <!-- Banner's “2 DAYS TO GO”, but counted from the clock rather than hardcoded. -->
          <div class="bf-count" aria-live="polite">
            <span class="bf-count-number">{{ countdownHeadline.number }}</span>
            <span class="bf-count-label">
              <span>{{ countdownHeadline.top }}</span>
              <span>{{ countdownHeadline.bottom }}</span>
            </span>
          </div>

          <div class="bf-ticket">
            <p class="bf-ticket-kicker">Erranders presents</p>
            <h1>Black<br />Friday</h1>
            <p class="bf-ticket-sub">{{ ticketSub }}</p>
          </div>

          <p class="bf-hero-sub">
            Three days. Fifteen coupon codes. Instead of the usual discount, we are dropping
            free delivery and cart discounts on the site — pick your favourite and apply it at
            checkout.
          </p>

          <div class="bf-hero-actions">
            <a href="#coupons" class="bf-btn bf-btn-primary">
              Pick your coupon
              <ArrowDown class="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#how" class="bf-btn bf-btn-ghost">How it works</a>
          </div>

          <!-- Precise clock is client-only so SSR and hydration never disagree on the second. -->
          <ClientOnly>
            <div class="bf-clock" role="timer" aria-label="Time until the next Black Friday change">
              <div v-for="part in clockParts" :key="part.label" class="bf-clock-part">
                <strong>{{ part.value }}</strong>
                <span>{{ part.label }}</span>
              </div>
            </div>
            <template #fallback>
              <div class="bf-clock bf-clock-fallback" aria-hidden="true">
                <div v-for="label in ['days', 'hrs', 'min', 'sec']" :key="label" class="bf-clock-part">
                  <strong>--</strong>
                  <span>{{ label }}</span>
                </div>
              </div>
            </template>
          </ClientOnly>

          <p class="bf-hero-note">
            <Clock class="h-3.5 w-3.5" aria-hidden="true" />
            Coupons drop at 12:00 am each day and expire at 11:59 pm.
          </p>
        </div>
      </section>

      <!-- ── Marquee ──────────────────────────────────────────────────── -->
      <div class="bf-marquee" aria-hidden="true">
        <div class="bf-marquee-track">
          <span v-for="(item, i) in [...marquee, ...marquee]" :key="i">
            {{ item }}
            <span class="bf-marquee-dot">✦</span>
          </span>
        </div>
      </div>

      <!-- ── Important information ────────────────────────────────────── -->
      <section class="bf-info">
        <div class="bf-info-inner">
          <header class="bf-section-head">
            <p class="bf-kicker">Important information</p>
            <h2>Same Black Friday energy. <em>A whole new way to shop it.</em></h2>
          </header>

          <ol class="bf-info-list">
            <li>
              <span class="bf-info-num">1</span>
              <p>
                It's almost time! Our Black Friday kicks off this Friday, <strong>11 December
                2026</strong>. You didn't think we'd choose any other day, did you? 😉
              </p>
            </li>
            <li>
              <span class="bf-info-num">2</span>
              <p>
                Only this time, we are doing things a little differently. The event runs for
                three consecutive days — <strong>11th to 13th December 2026</strong>. 😋
              </p>
            </li>
            <li>
              <span class="bf-info-num">3</span>
              <p>
                Here's the fun part: instead of the usual discount, we are dropping exciting
                coupons right here on the website, and you get to pick your favourite. 🎟️
              </p>
            </li>
          </ol>
        </div>
      </section>

      <!-- ── Coupon board ─────────────────────────────────────────────── -->
      <section id="coupons" class="bf-board">
        <div class="bf-board-inner">
          <header class="bf-board-head">
            <div>
              <p class="bf-kicker bf-kicker-light">The coupon board</p>
              <h2>Pick one. Copy the code. <em>Use it at checkout.</em></h2>
            </div>
            <p v-if="totalVouchersLeft > 0" class="bf-board-live">
              <span class="bf-live-dot" aria-hidden="true" />
              {{ totalVouchersLeft }} vouchers left across all three days
            </p>
          </header>

          <!-- Day tabs -->
          <div class="bf-tabs" role="tablist" aria-label="Black Friday days">
            <button
              v-for="day in days"
              :key="day.key"
              type="button"
              role="tab"
              class="bf-tab"
              :class="{ 'is-active': activeDay === day.key }"
              :aria-selected="activeDay === day.key"
              :aria-controls="`day-${day.key}`"
              @click="activeDay = day.key"
            >
              <span class="bf-tab-day">{{ day.weekday }}</span>
              <span class="bf-tab-date">{{ day.dateLabel }}</span>
              <span class="bf-tab-status" :class="`is-${dayStatus(day).state}`">
                {{ dayStatus(day).label }}
              </span>
            </button>
          </div>

          <div
            v-for="day in days"
            v-show="activeDay === day.key"
            :id="`day-${day.key}`"
            :key="day.key"
            role="tabpanel"
            class="bf-day-panel"
          >
            <div v-if="loading" class="bf-grid" aria-hidden="true">
              <div v-for="i in 5" :key="i" class="bf-card bf-card-skeleton">
                <div class="bf-skel bf-skel-sm" />
                <div class="bf-skel bf-skel-lg" />
                <div class="bf-skel bf-skel-md" />
                <div class="bf-skel bf-skel-code" />
              </div>
            </div>

            <div v-else-if="loadError" class="bf-empty">
              <p>We couldn't load the coupons just now.</p>
              <button type="button" class="bf-btn bf-btn-primary" @click="loadCampaign">
                Try again
              </button>
            </div>

            <div v-else-if="!promosForDay(day.key).length" class="bf-empty">
              <p>No coupons are listed for this day yet. Check back shortly.</p>
            </div>

            <div v-else class="bf-grid">
              <article
                v-for="promo in promosForDay(day.key)"
                :key="promo.code"
                class="bf-card"
                :class="{
                  'is-spent': slotsLeft(promo) === 0,
                  'is-ended': dayStatus(day).state === 'ended',
                }"
              >
                <header class="bf-card-top">
                  <span class="bf-chip">{{ offerView(promo).badge }}</span>
                  <span class="bf-slots" :class="{ 'is-low': slotsLeft(promo) <= 2 }">
                    <template v-if="dayStatus(day).state === 'ended'">Ended</template>
                    <template v-else-if="slotsLeft(promo) === 0">Fully claimed</template>
                    <template v-else>{{ slotsLeft(promo) }} of {{ promo.maxUsageCount }} left</template>
                  </span>
                </header>

                <h3 class="bf-offer">{{ offerView(promo).title }}</h3>
                <p class="bf-rule">{{ offerView(promo).rule }}</p>

                <div class="bf-slots-bar" aria-hidden="true">
                  <span :style="{ width: slotsPercent(promo) + '%' }" />
                </div>

                <div class="bf-perf" aria-hidden="true" />

                <footer class="bf-card-bottom">
                  <button
                    type="button"
                    class="bf-code"
                    :disabled="slotsLeft(promo) === 0 || dayStatus(day).state === 'ended'"
                    :aria-label="`Copy coupon code ${promo.code}`"
                    @click="copyCode(promo)"
                  >
                    <span>{{ promo.code }}</span>
                    <Check v-if="copiedCode === promo.code" class="h-3.5 w-3.5" aria-hidden="true" />
                    <Copy v-else class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <span v-if="slotsLeft(promo) === 0" class="bf-locked">
                    All claimed
                  </span>
                  <NuxtLink
                    v-else-if="dayStatus(day).state === 'live'"
                    to="/vendors"
                    class="bf-shop"
                  >
                    Shop now
                    <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </NuxtLink>
                  <span v-else-if="dayStatus(day).state === 'upcoming'" class="bf-locked">
                    <Lock class="h-3.5 w-3.5" aria-hidden="true" />
                    Use from {{ day.dateLabel }}
                  </span>
                  <span v-else class="bf-locked">Ended</span>
                </footer>
              </article>
            </div>
          </div>
        </div>
      </section>

      <!-- ── How it works ─────────────────────────────────────────────── -->
      <section id="how" class="bf-how">
        <div class="bf-how-inner">
          <header class="bf-section-head bf-section-head-center">
            <p class="bf-kicker">Three little steps</p>
            <h2>From “nice one” to <em>delivered.</em></h2>
          </header>

          <div class="bf-steps">
            <div class="bf-step">
              <span class="bf-step-icon"><Ticket class="h-5 w-5" aria-hidden="true" /></span>
              <span class="bf-step-num">01</span>
              <h3>Pick your favourite</h3>
              <p>Tap the day, read the offer and choose the coupon that fits the errand you have in mind.</p>
            </div>
            <div class="bf-step">
              <span class="bf-step-icon"><Copy class="h-5 w-5" aria-hidden="true" /></span>
              <span class="bf-step-num">02</span>
              <h3>Copy the code</h3>
              <p>Codes look like <code>BF11-FREEDEL</code>. Copy one now, or come back when it goes live.</p>
            </div>
            <div class="bf-step">
              <span class="bf-step-icon"><ShoppingBag class="h-5 w-5" aria-hidden="true" /></span>
              <span class="bf-step-num">03</span>
              <h3>Apply it at checkout</h3>
              <p>Add your items, paste the code in the promo box on the cart and watch the total drop.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Fine print + share ───────────────────────────────────────── -->
      <section class="bf-fine">
        <div class="bf-fine-inner">
          <div class="bf-fine-copy">
            <p class="bf-kicker bf-kicker-light">The small print</p>
            <h2>Good to know <em>before you pick.</em></h2>
            <ul>
              <li>One coupon per order — codes cannot be combined or stacked.</li>
              <li>Each code can be used once per customer, while slots last.</li>
              <li>Delivery coupons cover the delivery fee only, up to ₦300 (free) or ₦150 (half-price).</li>
              <li>Valid on standard on-demand errands; custom errands and scheduled/pre-orders are excluded.</li>
              <li>Each day's coupons expire at 11:59 pm that day. When they're gone, they're gone.</li>
              <li>No cash value, no extensions, and no refunds on an unused coupon.</li>
            </ul>
          </div>

          <div class="bf-share">
            <p class="bf-share-title">Send it to the group chat</p>
            <p class="bf-share-copy">
              The delivery fee is cheaper when you split it. Share the coupon board so nobody
              misses the drop.
            </p>
            <button type="button" class="bf-btn bf-btn-whatsapp" @click="shareWhatsApp">
              <MessageCircle class="h-4 w-4" aria-hidden="true" />
              Share on WhatsApp
            </button>
            <button type="button" class="bf-btn bf-btn-ghost" @click="shareNative">
              <Share2 class="h-4 w-4" aria-hidden="true" />
              Share link
            </button>
            <p class="bf-share-note">erranders.org/black-friday</p>
          </div>
        </div>
      </section>

      <!-- ── Closing ──────────────────────────────────────────────────── -->
      <section class="bf-closing">
        <p class="bf-kicker">Erranders · campus errands, delivered</p>
        <h2>One less errand.<br /><em>One more Black Friday.</em></h2>
        <div class="bf-hero-actions">
          <a href="#coupons" class="bf-btn bf-btn-primary">
            See the coupons
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </a>
          <NuxtLink to="/errands/custom" class="bf-btn bf-btn-ghost">Send an errand</NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Lock,
  MessageCircle,
  Share2,
  ShoppingBag,
  Sparkles,
  Ticket,
} from 'lucide-vue-next';
import LandingNavbar from '@/components/LandingNavbar.vue';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';
import { useCustomToast } from '@/composables/core/useCustomToast';

definePageMeta({ layout: false });

const CAMPAIGN = 'black-friday-2026';
const CAMPAIGN_START = new Date('2026-12-11T00:00:00+01:00').getTime();
const CAMPAIGN_END = new Date('2026-12-14T00:00:00+01:00').getTime();

useHead({
  title: 'Black Friday on Erranders — coupons, 11–13 December 2026',
  meta: [
    {
      name: 'description',
      content:
        'Erranders Black Friday runs 11–13 December 2026. Free delivery and cart coupons drop daily on the site — pick your favourite, copy the code and apply it at checkout.',
    },
    { property: 'og:title', content: 'Black Friday on Erranders — 11–13 December 2026' },
    {
      property: 'og:description',
      content: 'Three days. Fifteen coupon codes. Free delivery and up to ₦2,000 off — pick your favourite.',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://www.erranders.org/black-friday' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Black Friday on Erranders' },
    {
      name: 'twitter:description',
      content: 'Coupons drop 11–13 December 2026 — free delivery and up to ₦2,000 off.',
    },
  ],
});

interface CampaignPromo {
  code: string;
  discountType: string;
  value: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  appliesToDeliveryFeeOnly: boolean;
  startsAt: string;
  expiresAt: string;
  usageCount: number;
  maxUsageCount: number | null;
  maxUsagePerUser: number;
}

interface CampaignDay {
  key: string;
  weekday: string;
  dateLabel: string;
  start: number;
  end: number;
}

const { showToast } = useCustomToast();

const now = ref(Date.now());
const promos = ref<CampaignPromo[]>([]);
const loading = ref(true);
const loadError = ref(false);
const activeDay = ref('');
const copiedCode = ref('');

/* ── Campaign days, keyed by the Lagos calendar date of each code's start. ── */
const lagosDateKey = (value: string | number | Date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value));

const days: CampaignDay[] = [0, 1, 2].map((offset) => {
  const start = CAMPAIGN_START + offset * 86_400_000;
  const end = start + 86_400_000;
  const date = new Date(start + 3_600_000); // midday Lagos, avoids UTC date drift
  return {
    key: lagosDateKey(date),
    weekday: new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', weekday: 'long' }).format(date),
    dateLabel: new Intl.DateTimeFormat('en-NG', {
      timeZone: 'Africa/Lagos',
      day: 'numeric',
      month: 'short',
    }).format(date),
    start,
    end,
  };
});

const phase = computed(() => {
  if (now.value < CAMPAIGN_START) return 'upcoming';
  if (now.value < CAMPAIGN_END) return 'live';
  return 'ended';
});

const countdownHeadline = computed(() => {
  if (phase.value === 'ended') {
    return { number: '0', top: 'days', bottom: 'left' };
  }
  if (phase.value === 'live') {
    const dayNumber = Math.min(3, Math.floor((now.value - CAMPAIGN_START) / 86_400_000) + 1);
    return { number: String(dayNumber), top: 'of', bottom: '3 days' };
  }
  const daysLeft = Math.max(1, Math.ceil((CAMPAIGN_START - now.value) / 86_400_000));
  return {
    number: String(daysLeft),
    top: daysLeft === 1 ? 'day' : 'days',
    bottom: 'to go',
  };
});

const ticketSub = computed(() => {
  if (phase.value === 'live') return 'is here';
  if (phase.value === 'ended') return 'has ended';
  return 'is almost here';
});

const clockParts = computed(() => {
  const target = phase.value === 'upcoming' ? CAMPAIGN_START : CAMPAIGN_END;
  const diff = Math.max(0, target - now.value);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    { value: pad(days), label: 'days' },
    { value: pad(hours), label: 'hrs' },
    { value: pad(minutes), label: 'min' },
    { value: pad(seconds), label: 'sec' },
  ];
});

const dayStatus = (day: CampaignDay) => {
  if (now.value < day.start) {
    const hours = Math.max(1, Math.ceil((day.start - now.value) / 3_600_000));
    const startsTomorrow = lagosDateKey(day.start) === lagosDateKey(now.value + 86_400_000);
    const label =
      hours <= 12 ? `Starts in ${hours}h` : startsTomorrow ? 'Starts tomorrow' : `Starts ${day.weekday}`;
    return { state: 'upcoming' as const, label };
  }
  if (now.value >= day.end) return { state: 'ended' as const, label: 'Ended' };
  return { state: 'live' as const, label: 'Live now' };
};

/**
 * Lead with free delivery, then follow the published plan's order. The API sorts by
 * value, which would bury the ₦300 delivery coupon under the bigger cart discounts.
 */
const offerRank = (promo: CampaignPromo) => {
  if (promo.appliesToDeliveryFeeOnly && promo.value >= 100) return 0;
  if (!promo.appliesToDeliveryFeeOnly && promo.value === 1000) return 1;
  if (promo.appliesToDeliveryFeeOnly) return 2;
  if (!promo.appliesToDeliveryFeeOnly && promo.value === 2000) return 3;
  return 4;
};

const promosForDay = (key: string) =>
  promos.value
    .filter((promo) => lagosDateKey(promo.startsAt) === key)
    .slice()
    .sort((a, b) => offerRank(a) - offerRank(b) || b.value - a.value);

const slotsLeft = (promo: CampaignPromo) =>
  Math.max(0, (promo.maxUsageCount ?? 0) - (promo.usageCount ?? 0));

const slotsPercent = (promo: CampaignPromo) => {
  if (!promo.maxUsageCount) return 0;
  return Math.round((slotsLeft(promo) / promo.maxUsageCount) * 100);
};

const totalVouchersLeft = computed(() => {
  if (phase.value === 'ended') return 0;
  // Slots on a day that has already closed are gone, not “left”.
  return promos.value
    .filter((promo) => new Date(promo.expiresAt).getTime() > now.value)
    .reduce((sum, promo) => sum + slotsLeft(promo), 0);
});

const money = (value: number) => `₦${Number(value || 0).toLocaleString('en-NG')}`;

const offerView = (promo: CampaignPromo) => {
  if (promo.appliesToDeliveryFeeOnly) {
    const isFree = promo.value >= 100;
    return {
      badge: 'Delivery',
      title: isFree ? 'Free delivery' : `${promo.value}% off delivery`,
      rule: isFree
        ? `Up to ${money(promo.maxDiscountAmount)} covered · normal errands`
        : `Half the delivery fee, up to ${money(promo.maxDiscountAmount)} · normal errands`,
    };
  }
  return {
    badge: 'Cart',
    title: `${money(promo.value)} off`,
    rule: promo.minOrderAmount
      ? `On orders of ${money(promo.minOrderAmount)} and above`
      : 'No minimum order',
  };
};

const marquee = [
  'Free delivery',
  '₦1,000 off',
  'Half-price delivery',
  '₦2,000 off',
  '₦500 off',
  '11–13 December',
];

const loadCampaign = async () => {
  loading.value = true;
  loadError.value = false;
  try {
    const res = await GATEWAY_ENDPOINT.get(`/promo-codes/campaigns/${CAMPAIGN}`);
    const data = res?.data;
    promos.value = Array.isArray(data) ? (data as CampaignPromo[]) : [];
  } catch {
    loadError.value = true;
    promos.value = [];
  } finally {
    loading.value = false;
  }
};

const copyCode = async (promo: CampaignPromo) => {
  const text = promo.code;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      // Older mobile browsers on http(s) inversion still need a fallback.
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    copiedCode.value = text;
    const day = days.find((d) => lagosDateKey(promo.startsAt) === d.key);
    const when = day && now.value < day.start ? `Use it from ${day.dateLabel}.` : 'Paste it in the promo box at checkout.';
    showToast({ title: `${text} copied`, message: when, toastType: 'success' });
    setTimeout(() => {
      if (copiedCode.value === text) copiedCode.value = '';
    }, 2000);
  } catch {
    showToast({
      title: 'Could not copy',
      message: `Select the code and copy it manually: ${text}`,
      toastType: 'error',
    });
  }
};

const shareText = () =>
  `Erranders Black Friday 🎟️ 11–13 December — free delivery and up to ₦2,000 off. Pick your coupon: https://www.erranders.org/black-friday`;

const shareWhatsApp = () => {
  window.open(`https://wa.me/?text=${encodeURIComponent(shareText())}`, '_blank', 'noopener,noreferrer');
};

const shareNative = async () => {
  try {
    if (navigator.share) {
      await navigator.share({
        title: 'Black Friday on Erranders',
        text: 'Coupons drop 11–13 December — pick your favourite.',
        url: 'https://www.erranders.org/black-friday',
      });
      return;
    }
    await navigator.clipboard.writeText(shareText());
    showToast({ title: 'Link copied', message: 'Send it to the group chat.', toastType: 'success' });
  } catch {
    /* cancelled */
  }
};

let tick: ReturnType<typeof setInterval> | null = null;
let refresh: ReturnType<typeof setInterval> | null = null;

const pickDefaultDay = () => {
  const todayKey = lagosDateKey(Date.now());
  const today = days.find((day) => day.key === todayKey);
  activeDay.value = today?.key || days[0].key;
};

/* If the page is left open past midnight, follow the drop onto the new day. */
watch(
  () => lagosDateKey(now.value),
  (key) => {
    const today = days.find((day) => day.key === key);
    if (today) activeDay.value = today.key;
  },
);

onMounted(() => {
  now.value = Date.now();
  pickDefaultDay();
  loadCampaign();
  tick = setInterval(() => {
    now.value = Date.now();
  }, 1000);
  refresh = setInterval(loadCampaign, 60_000);
});

onUnmounted(() => {
  if (tick) clearInterval(tick);
  if (refresh) clearInterval(refresh);
});
</script>

<style scoped>
/* ──────────────────────────────────────────────────────────────────────
   BLACK FRIDAY — print-ticket language: heavy condensed type, amber
   tickets with punched edges, hot orange against near-black.
   ────────────────────────────────────────────────────────────────────── */
.bf-page {
  --bf-ink: #120b05;
  --bf-ink-soft: #1d130b;
  --bf-cream: #fff7ea;
  --bf-orange: #ff5c1a;
  --bf-amber: #ffb020;
  --bf-yellow: #ffd166;
  --bf-line: rgba(255, 192, 92, 0.22);
  min-height: 100vh;
  background: var(--bf-ink);
  color: var(--bf-cream);
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
}

.bf-page em {
  font-style: italic;
  color: var(--bf-amber);
}

/* ── Hero ─────────────────────────────────────────────────────────── */
.bf-hero {
  position: relative;
  overflow: hidden;
  padding: 128px 24px 74px;
  background:
    radial-gradient(ellipse at 50% -18%, rgba(255, 138, 0, 0.5), transparent 54%),
    radial-gradient(ellipse at 12% 112%, rgba(255, 60, 0, 0.28), transparent 46%),
    linear-gradient(180deg, #1a0d03 0%, #0f0803 46%, #120b05 100%);
  text-align: center;
}

.bf-hero-glow {
  position: absolute;
  border-radius: 999px;
  filter: blur(70px);
  opacity: 0.55;
  pointer-events: none;
}

.bf-hero-glow-a {
  width: 460px;
  height: 460px;
  top: -160px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 140, 0, 0.5);
}

.bf-hero-glow-b {
  width: 300px;
  height: 300px;
  bottom: -140px;
  right: -60px;
  background: rgba(255, 60, 0, 0.32);
}

.bf-hero-lines {
  position: absolute;
  inset: 0;
  opacity: 0.16;
  background: repeating-linear-gradient(
    115deg,
    rgba(255, 200, 120, 0.22) 0 1px,
    transparent 1px 26px
  );
  mask-image: radial-gradient(ellipse at 50% 20%, #000 0%, transparent 72%);
  pointer-events: none;
}

.bf-hero-inner {
  position: relative;
  z-index: 1;
  max-width: 820px;
  margin: 0 auto;
}

.bf-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 18px;
  padding: 6px 12px;
  border: 1px solid var(--bf-line);
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--bf-yellow);
  background: rgba(255, 170, 40, 0.08);
}

/* “2 DAYS TO GO” — the banner's biggest idea. */
.bf-count {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
  margin: 6px 0 4px;
  color: var(--bf-orange);
  line-height: 0.82;
  text-transform: uppercase;
}

.bf-count-number {
  font-size: clamp(92px, 17vw, 168px);
  font-weight: 900;
  letter-spacing: -0.06em;
  background: linear-gradient(180deg, #ff7a29 0%, #e83800 88%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 10px 28px rgba(255, 70, 0, 0.32));
}

.bf-count-label {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding-bottom: 12px;
  font-size: clamp(30px, 5.4vw, 52px);
  font-weight: 900;
  letter-spacing: -0.035em;
  color: #ff5c1a;
  text-align: left;
}

/* Ticket. Punched edges are drawn over the gradient with hero-coloured dots. */
.bf-ticket {
  position: relative;
  width: min(100%, 620px);
  margin: 12px auto 0;
  padding: 26px 30px 24px;
  background:
    radial-gradient(circle at 50% 0%, rgba(255, 247, 220, 0.55), transparent 62%),
    linear-gradient(160deg, #ffc63c 0%, #ffab12 48%, #ff8a00 100%);
  color: #241100;
  border-radius: 8px;
  box-shadow:
    0 26px 60px rgba(255, 92, 26, 0.24),
    inset 0 0 0 2px rgba(70, 28, 0, 0.16);
  transform: rotate(-0.6deg);
}

.bf-ticket::before,
.bf-ticket::after {
  content: '';
  position: absolute;
  left: 4px;
  right: 4px;
  height: 10px;
  background-image: radial-gradient(circle at 5px 5px, #140b04 4.6px, transparent 5px);
  background-size: 12px 10px;
  background-repeat: repeat-x;
  pointer-events: none;
}

.bf-ticket::before {
  top: -5px;
}

.bf-ticket::after {
  bottom: -5px;
}

.bf-ticket-kicker {
  margin: 0 0 2px;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: rgba(50, 18, 0, 0.62);
}

.bf-ticket h1 {
  margin: 0;
  font-size: clamp(46px, 9vw, 84px);
  font-weight: 900;
  font-style: italic;
  line-height: 0.86;
  letter-spacing: -0.045em;
  text-transform: uppercase;
  color: #2a1200;
  text-shadow: 0 2px 0 rgba(255, 247, 220, 0.38);
}

.bf-ticket-sub {
  margin: 8px 0 0;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #7a2c00;
}

.bf-hero-sub {
  max-width: 56ch;
  margin: 24px auto 0;
  font-size: 14px;
  line-height: 1.7;
  color: rgba(255, 247, 234, 0.72);
}

.bf-hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}

.bf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 10px;
  border: 1px solid transparent;
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.01em;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
}

.bf-btn:focus-visible {
  outline: 2px solid var(--bf-yellow);
  outline-offset: 3px;
}

.bf-btn-primary {
  background: linear-gradient(160deg, #ff7a1f, #f23c00);
  color: #fff;
  box-shadow: 0 14px 30px rgba(255, 70, 0, 0.28);
}

.bf-btn-primary:hover {
  transform: translateY(-2px);
}

.bf-btn-ghost {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 200, 120, 0.26);
  color: var(--bf-cream);
}

.bf-btn-ghost:hover {
  border-color: rgba(255, 200, 120, 0.56);
  color: var(--bf-yellow);
}

.bf-btn-whatsapp {
  background: #1faa53;
  color: #04120a;
}

.bf-btn-whatsapp:hover {
  background: #25c761;
  transform: translateY(-2px);
}

.bf-clock {
  display: inline-flex;
  gap: 8px;
  margin-top: 26px;
  padding: 10px;
  border: 1px solid var(--bf-line);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.035);
  backdrop-filter: blur(6px);
}

.bf-clock-part {
  min-width: 58px;
  padding: 6px 8px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.bf-clock-part strong {
  font-size: 22px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: var(--bf-yellow);
}

.bf-clock-part span {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 247, 234, 0.5);
}

.bf-clock-fallback strong {
  color: rgba(255, 247, 234, 0.28);
}

.bf-hero-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: fit-content;
  margin: 16px auto 0;
  font-size: 10.5px;
  font-weight: 600;
  color: rgba(255, 247, 234, 0.5);
}

/* ── Marquee ──────────────────────────────────────────────────────── */
.bf-marquee {
  overflow: hidden;
  border-top: 1px solid rgba(255, 120, 0, 0.32);
  border-bottom: 1px solid rgba(255, 120, 0, 0.32);
  background: #ff5c1a;
  color: #1a0a00;
}

.bf-marquee-track {
  display: inline-flex;
  width: max-content;
  align-items: center;
  gap: 26px;
  padding: 11px 0;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  animation: bf-marquee 28s linear infinite;
}

.bf-marquee-dot {
  margin-left: 26px;
  opacity: 0.6;
}

@keyframes bf-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

/* ── Shared section furniture ─────────────────────────────────────── */
.bf-kicker {
  margin: 0 0 8px;
  font-size: 9.5px;
  font-weight: 900;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #a35a12;
}

.bf-kicker-light {
  color: var(--bf-amber);
}

.bf-section-head {
  max-width: 640px;
}

.bf-section-head h2,
.bf-board-head h2,
.bf-fine-copy h2,
.bf-closing h2 {
  margin: 0;
  font-size: clamp(28px, 4.3vw, 44px);
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.bf-section-head-center {
  margin: 0 auto;
  text-align: center;
}

/* Amber is a highlight on dark, unreadable on cream — darken it there. */
.bf-info em,
.bf-how em {
  color: #b83f00;
}

/* ── Important information ────────────────────────────────────────── */
.bf-info {
  background: var(--bf-cream);
  color: var(--bf-ink);
}

.bf-info-inner {
  max-width: 980px;
  margin: 0 auto;
  padding: 72px 24px;
}

.bf-info-list {
  display: grid;
  gap: 12px;
  margin: 30px 0 0;
  padding: 0;
  list-style: none;
}

.bf-info-list li {
  display: flex;
  gap: 16px;
  padding: 20px 22px;
  border: 1px solid #ecdcbf;
  border-radius: 14px;
  background: #fffdf8;
}

.bf-info-num {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: var(--bf-orange);
  color: #fff;
  font-size: 13px;
  font-weight: 900;
}

.bf-info-list p {
  margin: 2px 0 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: #4c3a28;
}

.bf-info-list strong {
  color: #241100;
}

/* ── Coupon board ─────────────────────────────────────────────────── */
.bf-board {
  position: relative;
  background:
    radial-gradient(ellipse at 50% -10%, rgba(255, 120, 0, 0.14), transparent 55%),
    #120b05;
  padding: 72px 24px 80px;
}

.bf-board-inner {
  max-width: 1080px;
  margin: 0 auto;
}

.bf-board-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 26px;
}

.bf-board-head h2 {
  color: var(--bf-cream);
  max-width: 640px;
}

.bf-board-live {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 6px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: rgba(255, 247, 234, 0.62);
}

.bf-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #34d16b;
  box-shadow: 0 0 0 4px rgba(52, 209, 107, 0.16);
  animation: bf-pulse 2s ease-in-out infinite;
}

@keyframes bf-pulse {
  50% {
    box-shadow: 0 0 0 7px rgba(52, 209, 107, 0.08);
  }
}

/* Tabs */
.bf-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 6px;
  border: 1px solid var(--bf-line);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
}

.bf-tab {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 12px 14px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: transparent;
  color: rgba(255, 247, 234, 0.62);
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.bf-tab:hover {
  color: var(--bf-cream);
}

.bf-tab.is-active {
  background: linear-gradient(160deg, #ffb020, #ff7a00);
  border-color: rgba(255, 210, 120, 0.7);
  color: #241100;
}

.bf-tab:focus-visible {
  outline: 2px solid var(--bf-yellow);
  outline-offset: 2px;
}

.bf-tab-day {
  font-size: 12.5px;
  font-weight: 900;
  letter-spacing: -0.01em;
}

.bf-tab-date {
  font-size: 10px;
  font-weight: 700;
  opacity: 0.72;
}

.bf-tab-status {
  margin-top: 5px;
  font-size: 8.5px;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.bf-tab-status.is-live {
  color: #0f7a36;
}

.bf-tab.is-active .bf-tab-status.is-live {
  color: #084d21;
}

.bf-tab-status.is-upcoming {
  color: #ffcf7a;
}

.bf-tab.is-active .bf-tab-status.is-upcoming {
  color: #7a3c00;
}

.bf-tab-status.is-ended {
  color: rgba(255, 247, 234, 0.36);
}

.bf-tab.is-active .bf-tab-status.is-ended {
  color: rgba(36, 17, 0, 0.55);
}

/* Cards */
.bf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.bf-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 18px 18px 16px;
  border-radius: 14px;
  background: linear-gradient(168deg, #fffdf7 0%, #fff3df 100%);
  color: var(--bf-ink);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
  min-height: 236px;
}

.bf-card.is-spent,
.bf-card.is-ended {
  opacity: 0.58;
  filter: saturate(0.5);
}

.bf-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.bf-chip {
  padding: 4px 8px;
  border-radius: 999px;
  background: #2a1200;
  color: var(--bf-yellow);
  font-size: 8.5px;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.bf-slots {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #6a5238;
  text-transform: uppercase;
}

.bf-slots.is-low {
  color: #c23a00;
}

.bf-offer {
  margin: 14px 0 0;
  font-size: clamp(24px, 3.4vw, 31px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.04em;
  text-transform: uppercase;
  color: #231000;
}

.bf-rule {
  margin: 8px 0 0;
  font-size: 11.5px;
  line-height: 1.5;
  color: #6f573d;
}

.bf-slots-bar {
  height: 4px;
  margin-top: 14px;
  border-radius: 999px;
  background: #ecdbc0;
  overflow: hidden;
}

.bf-slots-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #ff8a00, #ff5c1a);
}

.bf-perf {
  position: relative;
  height: 1px;
  margin: 16px -18px 14px;
  background-image: linear-gradient(90deg, #d9c3a1 52%, transparent 0);
  background-size: 9px 1px;
  background-repeat: repeat-x;
}

.bf-card-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
}

.bf-code {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 100%;
  padding: 8px 10px;
  border: 1px dashed #c8ab80;
  border-radius: 8px;
  background: #fff8ec;
  color: #2a1400;
  font-family: 'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.bf-code:hover:not(:disabled) {
  border-color: #ff5c1a;
  background: #fff;
}

.bf-code:focus-visible {
  outline: 2px solid #ff5c1a;
  outline-offset: 2px;
}

.bf-code:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.bf-shop {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 900;
  color: #c23a00;
  text-decoration: none;
  white-space: nowrap;
}

.bf-shop:hover {
  color: #7a2400;
}

.bf-locked {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  font-weight: 800;
  color: #6f573d;
  white-space: nowrap;
}

/* Loading + empty states */
.bf-card-skeleton {
  gap: 12px;
  min-height: 236px;
}

.bf-skel {
  border-radius: 6px;
  background: linear-gradient(90deg, #f1e3cb, #fbf1df, #f1e3cb);
  background-size: 200% 100%;
  animation: bf-shimmer 1.4s linear infinite;
}

.bf-skel-sm {
  width: 34%;
  height: 10px;
}

.bf-skel-lg {
  width: 78%;
  height: 30px;
  margin-top: 14px;
}

.bf-skel-md {
  width: 62%;
  height: 12px;
}

.bf-skel-code {
  width: 52%;
  height: 34px;
  margin-top: auto;
}

@keyframes bf-shimmer {
  to {
    background-position: -200% 0;
  }
}

.bf-empty {
  margin-top: 18px;
  padding: 40px 20px;
  border: 1px dashed var(--bf-line);
  border-radius: 14px;
  text-align: center;
  color: rgba(255, 247, 234, 0.66);
}

.bf-empty p {
  margin: 0 0 14px;
  font-size: 13px;
}

/* ── How it works ─────────────────────────────────────────────────── */
.bf-how {
  background: var(--bf-cream);
  color: var(--bf-ink);
}

.bf-how-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 72px 24px;
}

.bf-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 34px;
}

.bf-step {
  position: relative;
  padding: 24px 22px;
  border: 1px solid #ecdcbf;
  border-radius: 16px;
  background: #fffdf8;
}

.bf-step-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #2a1200;
  color: var(--bf-yellow);
}

.bf-step-num {
  position: absolute;
  top: 22px;
  right: 22px;
  font-size: 26px;
  font-weight: 900;
  letter-spacing: -0.05em;
  color: #eddcc1;
}

.bf-step h3 {
  margin: 16px 0 0;
  font-size: 15px;
  font-weight: 900;
  letter-spacing: -0.01em;
}

.bf-step p {
  margin: 7px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: #6a5640;
}

.bf-step code {
  padding: 1px 4px;
  border-radius: 4px;
  background: #f5e7cf;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10.5px;
  color: #7a2c00;
}

/* ── Fine print + share ───────────────────────────────────────────── */
.bf-fine {
  background:
    radial-gradient(ellipse at 85% 0%, rgba(255, 120, 0, 0.18), transparent 46%),
    #170d05;
}

.bf-fine-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(260px, 0.85fr);
  gap: 44px;
  max-width: 1040px;
  margin: 0 auto;
  padding: 72px 24px;
}

.bf-fine-copy h2 {
  color: var(--bf-cream);
}

.bf-fine-copy ul {
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 9px;
}

.bf-fine-copy li {
  position: relative;
  padding-left: 18px;
  font-size: 12px;
  line-height: 1.6;
  color: rgba(255, 247, 234, 0.64);
}

.bf-fine-copy li::before {
  content: '';
  position: absolute;
  top: 8px;
  left: 0;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: var(--bf-orange);
}

.bf-share {
  align-self: start;
  padding: 24px;
  border: 1px solid var(--bf-line);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
}

.bf-share-title {
  margin: 0;
  font-size: 16px;
  font-weight: 900;
  letter-spacing: -0.02em;
}

.bf-share-copy {
  margin: 8px 0 18px;
  font-size: 12px;
  line-height: 1.6;
  color: rgba(255, 247, 234, 0.6);
}

.bf-share .bf-btn {
  width: 100%;
  margin-bottom: 8px;
}

.bf-share-note {
  margin: 10px 0 0;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 247, 234, 0.36);
}

/* ── Closing ──────────────────────────────────────────────────────── */
.bf-closing {
  padding: 78px 24px 90px;
  text-align: center;
  background:
    radial-gradient(ellipse at 50% 120%, rgba(255, 92, 26, 0.26), transparent 58%),
    #120b05;
}

.bf-closing h2 {
  color: var(--bf-cream);
}

.bf-closing .bf-hero-actions {
  margin-top: 26px;
}

/* ── Responsive ───────────────────────────────────────────────────── */
@media (max-width: 900px) {
  .bf-fine-inner {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .bf-steps {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 639px) {
  .bf-hero {
    padding: 112px 16px 56px;
  }

  .bf-count {
    gap: 4px;
  }

  .bf-count-label {
    padding-bottom: 8px;
  }

  .bf-ticket {
    padding: 22px 18px 20px;
    width: 100%;
  }

  .bf-hero-sub {
    font-size: 13px;
  }

  .bf-clock-part {
    min-width: 48px;
    padding: 6px 4px;
  }

  .bf-clock-part strong {
    font-size: 18px;
  }

  .bf-info-inner,
  .bf-board,
  .bf-how-inner,
  .bf-fine-inner {
    padding-left: 16px;
    padding-right: 16px;
  }

  .bf-info-inner,
  .bf-how-inner {
    padding-top: 56px;
    padding-bottom: 56px;
  }

  .bf-board {
    padding-top: 56px;
    padding-bottom: 60px;
  }

  .bf-tabs {
    grid-template-columns: 1fr;
  }

  .bf-tab {
    flex-direction: row;
    align-items: baseline;
    gap: 8px;
  }

  .bf-tab-status {
    margin-top: 0;
    margin-left: auto;
  }

  .bf-grid {
    grid-template-columns: 1fr;
  }

  .bf-card {
    min-height: 0;
  }

  .bf-card-bottom {
    flex-wrap: wrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bf-marquee-track,
  .bf-live-dot {
    animation: none;
  }

  .bf-btn,
  .bf-tab {
    transition: none;
  }
}
</style>
