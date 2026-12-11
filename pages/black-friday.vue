<template>
  <div class="bf-page">
    <LandingNavbar />

    <main>
      <!-- ── Hero ─────────────────────────────────────────────────────── -->
      <section class="bf-hero">
        <div class="bf-shell bf-hero-grid">
          <div class="bf-hero-copy">
            <p class="bf-eyebrow">
              <span class="bf-eyebrow-dot" aria-hidden="true" />
              Black Friday · 11–13 December 2026
            </p>

            <h1>A better<br /><span>Black Friday.</span></h1>

            <p class="bf-lede">
              Fifteen coupon codes for free delivery and cart discounts, released at
              {{ dropTimeLabel }} WAT from 11 to 13 December. One code per order, while vouchers last.
            </p>

            <div class="bf-hero-actions">
              <a href="#board" class="bf-btn bf-btn-primary">
                Browse the board
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#how" class="bf-link">How it works</a>
            </div>

            <div class="bf-countdown">
              <p class="bf-countdown-label">{{ countdownLabel }}</p>
              <div class="bf-clock" role="timer" :aria-label="countdownLabel">
                <div v-for="part in clockParts" :key="part.label" class="bf-clock-part">
                  <strong>{{ part.value }}</strong>
                  <span>{{ part.label }}</span>
                </div>
              </div>
            </div>
          </div>

          <aside class="bf-overview" aria-label="Campaign overview">
            <div class="bf-overview-head">
              <span class="bf-overview-title">Campaign overview</span>
              <span class="bf-status" :class="`is-${phase}`">
                <span class="bf-status-dot" aria-hidden="true" />
                {{ statusLabel }}
              </span>
            </div>

            <dl class="bf-stats">
              <div>
                <dt>Coupon codes</dt>
                <dd>{{ promos.length || '—' }}</dd>
              </div>
              <div>
                <dt>Total vouchers</dt>
                <dd>{{ totalVouchers || '—' }}</dd>
              </div>
              <div>
                <dt>Vouchers left</dt>
                <dd>{{ totalVouchersLeft }}</dd>
              </div>
            </dl>

            <div class="bf-overview-note">
              <p>One code per order. One use per customer, per code.</p>
              <p>All times West Africa Time (GMT+1).</p>
            </div>
          </aside>
        </div>
      </section>

      <!-- ── Coupon board ─────────────────────────────────────────────── -->
      <section id="board" class="bf-board">
        <div class="bf-shell">
          <header class="bf-section-head">
            <div>
              <p class="bf-kicker">Coupon board</p>
              <h2>Choose a day. Copy a code.</h2>
            </div>
            <p v-if="phase !== 'ended'" class="bf-board-count">
              {{ totalVouchersLeft }} vouchers left
            </p>
          </header>

          <p class="bf-section-sub">
            Each code works only on its day, from {{ activeWindowLabel }} WAT. Available
            quantities update as orders are placed.
          </p>

          <div class="bf-tabs" role="tablist" aria-label="Coupon days">
            <button
              v-for="day in days"
              :key="day.key"
              type="button"
              role="tab"
              class="bf-tab"
              :class="{ 'is-active': activeDay === day.key }"
              :aria-selected="activeDay === day.key"
              :aria-controls="`coupons-${day.key}`"
              @click="activeDay = day.key"
            >
              <span class="bf-tab-week">{{ day.weekday }}</span>
              <span class="bf-tab-date">{{ day.dateLabel }}</span>
              <span class="bf-tab-state" :class="`is-${dayStatus(day).state}`">
                {{ dayStatus(day).label }}
              </span>
            </button>
          </div>

          <div
            :id="`coupons-${activeDay}`"
            role="tabpanel"
            :aria-label="`${activeDayObj.weekday} ${activeDayObj.dateLabel} coupons`"
          >
            <div v-if="loading" class="bf-state">
              <span class="bf-state-dot" aria-hidden="true" />
              Loading coupons…
            </div>

            <div v-else-if="loadError" class="bf-state">
              <p>We couldn't load the coupon board.</p>
              <button type="button" class="bf-btn bf-btn-secondary" @click="loadCampaign">
                Try again
              </button>
            </div>

            <div v-else-if="!promosForDay(activeDay).length" class="bf-state">
              No coupons are listed for this day yet.
            </div>

            <div v-else class="bf-table">
              <div class="bf-table-head" aria-hidden="true">
                <span>Offer</span>
                <span>Applies to</span>
                <span>Availability</span>
                <span>Code</span>
                <span />
              </div>

              <article
                v-for="promo in promosForDay(activeDay)"
                :key="promo.code"
                class="bf-row"
                :class="{
                  'is-soldout': slotsLeft(promo) === 0,
                  'is-ended': dayStatus(activeDayObj).state === 'ended',
                }"
              >
                <div class="bf-cell bf-cell-offer">
                  <h3>{{ offerView(promo).title }}</h3>
                  <p>{{ offerView(promo).rule }}</p>
                </div>

                <div class="bf-cell bf-cell-applies">
                  <strong>{{ offerView(promo).target }}</strong>
                  <span>{{ offerView(promo).condition }}</span>
                </div>

                <div class="bf-cell bf-cell-availability">
                  <div class="bf-avail-line">
                    <strong>{{ slotsLeft(promo) }}</strong>
                    <span>of {{ promo.maxUsageCount }} left</span>
                  </div>
                  <div class="bf-avail-bar" aria-hidden="true">
                    <span :style="{ width: slotsPercent(promo) + '%' }" />
                  </div>
                </div>

                <div class="bf-cell bf-cell-code">
                  <button
                    type="button"
                    class="bf-code"
                    :aria-label="`View coupon code ${promo.code}`"
                    aria-haspopup="dialog"
                    @click="openCoupon(promo)"
                  >
                    <span>{{ promo.code }}</span>
                    <Eye class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span class="bf-code-state">{{ codeState(promo) }}</span>
                </div>

                <div class="bf-cell bf-cell-action">
                  <button
                    type="button"
                    class="bf-row-btn"
                    aria-haspopup="dialog"
                    @click="openCoupon(promo)"
                  >
                    {{ actionLabel(promo) }}
                    <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          </div>

          <p class="bf-board-foot">
            Vouchers are shared across customers. A code stops working the moment its
            allowance is used or its day ends.
          </p>
        </div>
      </section>

      <!-- ── How it works ─────────────────────────────────────────────── -->
      <section id="how" class="bf-how">
        <div class="bf-shell">
          <p class="bf-kicker">How it works</p>
          <h2>From code to checkout.</h2>

          <div class="bf-steps">
            <article class="bf-step">
              <span class="bf-step-num">01</span>
              <h3>Pick a day</h3>
              <p>
                Each day has its own five codes. The board shows exactly what is live
                today and how many vouchers are left.
              </p>
            </article>
            <article class="bf-step">
              <span class="bf-step-num">02</span>
              <h3>Copy the code</h3>
              <p>
                Copy any available code. Codes for later days can be saved now and used
                from 12:00 AM on their day.
              </p>
            </article>
            <article class="bf-step">
              <span class="bf-step-num">03</span>
              <h3>Apply at checkout</h3>
              <p>
                Paste the code into the promo field on your cart. The discount is applied
                before payment, and the final total is shown before you pay.
              </p>
            </article>
          </div>
        </div>
      </section>

      <!-- ── Terms + support ──────────────────────────────────────────── -->
      <section class="bf-details">
        <div class="bf-shell bf-details-grid">
          <div class="bf-terms">
            <p class="bf-kicker">Campaign terms</p>
            <h2>The details.</h2>
            <ul>
              <li>One coupon per order. Codes cannot be combined or stacked.</li>
              <li>Each code can be used once per customer, while vouchers last.</li>
              <li>Delivery coupons cover the delivery fee only, up to ₦300 for free delivery and ₦150 for half-price delivery.</li>
              <li>Valid on standard on-demand errands. Custom errands and scheduled or pre-orders are excluded.</li>
              <li>Each day's codes expire at 11:59 PM WAT. There are no extensions or restocks.</li>
              <li>Coupons have no cash value and cannot be refunded once used.</li>
            </ul>
          </div>

          <aside class="bf-support">
            <h3>Need a hand?</h3>
            <p>
              If a code won't apply, check the minimum order and that your cart is a
              standard on-demand errand. Our team can look at the order with you.
            </p>
            <NuxtLink to="/contact" class="bf-btn bf-btn-secondary">Contact support</NuxtLink>
            <button type="button" class="bf-share" @click="shareNative">
              Share this page
              <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </aside>
        </div>
      </section>
    </main>

    <footer class="bf-footer">
      <div class="bf-shell bf-footer-grid">
        <div class="bf-footer-brand">
          <p>Erranders</p>
          <span>Black Friday 2026 · 11–13 December</span>
        </div>
        <nav class="bf-footer-links" aria-label="Black Friday footer">
          <NuxtLink to="/vendors">Stores</NuxtLink>
          <NuxtLink to="/black-friday">Coupons</NuxtLink>
          <NuxtLink to="/contact">Support</NuxtLink>
          <NuxtLink to="/terms">Terms</NuxtLink>
        </nav>
        <p class="bf-footer-copy">© 2026 Erranders Company Limited</p>
      </div>
    </footer>

    <Teleport to="body">
      <Transition name="bf-modal">
        <div v-if="selectedPromo" class="bf-modal-backdrop" @click.self="closeCoupon">
          <div
            ref="modalPanel"
            class="bf-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bf-coupon-title"
            @keydown="onModalKeydown"
          >
            <button ref="modalClose" type="button" class="bf-modal-close" aria-label="Close coupon" @click="closeCoupon">
              <X class="h-4 w-4" aria-hidden="true" />
            </button>

            <header class="bf-modal-head">
              <p class="bf-modal-kicker">Black Friday coupon</p>
              <h2 id="bf-coupon-title">{{ offerView(selectedPromo).title }}</h2>
              <p class="bf-modal-rule">{{ offerView(selectedPromo).rule }}</p>
              <div class="bf-modal-head-meta">
                <span class="bf-modal-pill">{{ codeState(selectedPromo) }}</span>
                <span>{{ slotsLeft(selectedPromo) }} of {{ selectedPromo.maxUsageCount }} left</span>
              </div>
            </header>

            <div class="bf-modal-body">
              <div class="bf-code-stub">
                <span class="bf-code-stub-label">Coupon code</span>
                <strong>{{ selectedPromo.code }}</strong>
              </div>

              <button
                type="button"
                class="bf-btn bf-btn-primary bf-modal-copy"
                :disabled="!canCopy(selectedPromo)"
                @click="copyCode(selectedPromo)"
              >
                <Check v-if="copiedCode === selectedPromo.code" class="h-4 w-4" aria-hidden="true" />
                <Copy v-else class="h-4 w-4" aria-hidden="true" />
                {{
                  !canCopy(selectedPromo)
                    ? codeState(selectedPromo)
                    : copiedCode === selectedPromo.code
                      ? 'Copied'
                      : 'Copy code'
                }}
              </button>

              <div class="bf-modal-meta">
                <span>{{ offerView(selectedPromo).target }} · {{ offerView(selectedPromo).condition }}</span>
                <span>Valid {{ activeDayObj.dateLabel }}, 12:00 AM–11:59 PM WAT</span>
              </div>

              <div class="bf-modal-actions">
                <NuxtLink v-if="canShop(selectedPromo)" to="/vendors" class="bf-btn bf-btn-secondary">
                  Browse stores
                </NuxtLink>
                <button v-else type="button" class="bf-btn bf-btn-secondary" @click="closeCoupon">
                  Back to coupons
                </button>
              </div>

              <p class="bf-modal-note">
                One coupon per order. One use per customer, per code. Cannot be combined
                with other codes.
              </p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { ArrowRight, Check, Copy, Eye, X } from 'lucide-vue-next';
import LandingNavbar from '@/components/LandingNavbar.vue';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';
import { useCustomToast } from '@/composables/core/useCustomToast';

definePageMeta({ layout: false });

const CAMPAIGN = 'black-friday-2026';
const CAMPAIGN_START = new Date('2026-12-11T00:00:00+01:00').getTime();
const CAMPAIGN_END = new Date('2026-12-14T00:00:00+01:00').getTime();

useHead({
  title: 'Black Friday 2026 — Erranders coupons, 11–13 December',
  meta: [
    {
      name: 'description',
      content:
        'Fifteen Erranders coupon codes for free delivery and cart discounts, 11–13 December 2026. Choose a day, copy a code and apply it at checkout.',
    },
    { property: 'og:title', content: 'Black Friday 2026 — Erranders' },
    {
      property: 'og:description',
      content: 'Fifteen coupon codes across three days. Free delivery and up to ₦2,000 off.',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://www.erranders.org/black-friday' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Black Friday 2026 — Erranders' },
    {
      name: 'twitter:description',
      content: 'Fifteen coupon codes across three days. Free delivery and up to ₦2,000 off.',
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
const selectedPromo = ref<CampaignPromo | null>(null);
const modalPanel = ref<HTMLElement | null>(null);
const modalClose = ref<HTMLButtonElement | null>(null);
let lastFocused: HTMLElement | null = null;

const lagosDateKey = (value: string | number | Date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value)).replace(/\b(am|pm)\b/gi, (part) => part.toUpperCase());

/**
 * The calendar days stay fixed (11–13 December), but each day's actual opening
 * and closing times come from the coupon records. This is what makes an admin
 * "Start Date & Time" change show up in the public countdown immediately.
 */
const baseDays: CampaignDay[] = [0, 1, 2].map((offset) => {
  const start = CAMPAIGN_START + offset * 86_400_000;
  const end = start + 86_400_000;
  const date = new Date(start + 3_600_000);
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

const days = computed<CampaignDay[]>(() =>
  baseDays.map((day) => {
    const dayPromos = promos.value.filter((promo) => lagosDateKey(promo.startsAt) === day.key);
    if (!dayPromos.length) return day;
    return {
      ...day,
      start: Math.min(...dayPromos.map((promo) => new Date(promo.startsAt).getTime())),
      end: Math.max(...dayPromos.map((promo) => new Date(promo.expiresAt).getTime())),
    };
  }),
);

const campaignStart = computed(() => Math.min(...days.value.map((day) => day.start)));
const campaignEnd = computed(() => Math.max(...days.value.map((day) => day.end)));

const timeOnly = (value: number | Date) =>
  new Intl.DateTimeFormat('en-NG', {
    timeZone: 'Africa/Lagos',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value)).replace(/\b(am|pm)\b/gi, (part) => part.toUpperCase());

const dropTimeLabel = computed(() => timeOnly(campaignStart.value));
const activeWindowLabel = computed(() => `${timeOnly(activeDayObj.value.start)} – ${timeOnly(activeDayObj.value.end)}`);

const phase = computed(() => {
  if (now.value < campaignStart.value) return 'upcoming';
  if (now.value < campaignEnd.value) return 'live';
  return 'ended';
});

const dayNumber = computed(() => {
  const index = days.value.findIndex((day) => now.value >= day.start && now.value < day.end);
  if (index >= 0) return index + 1;
  if (now.value < days.value[0].start) return 1;
  return 3;
});

const nextDropTarget = computed(() => {
  if (phase.value === 'upcoming') return campaignStart.value;
  if (phase.value === 'live') {
    const next = days.value.find((day) => day.start > now.value);
    return next ? next.start : campaignEnd.value;
  }
  return now.value;
});

const isFinalDay = computed(() => phase.value === 'live' && now.value >= days.value[2].start);

const countdownLabel = computed(() => {
  if (phase.value === 'ended') return 'The campaign has ended';
  if (phase.value === 'live') {
    return isFinalDay.value
      ? `Day 3 of 3 · ends in`
      : `Day ${dayNumber.value} of 3 · next drop in`;
  }
  return 'The first drop starts in';
});

const clockParts = computed(() => {
  const diff = Math.max(0, nextDropTarget.value - now.value);
  const totalSeconds = Math.floor(diff / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    { value: pad(Math.floor(totalSeconds / 86_400)), label: 'Days' },
    { value: pad(Math.floor((totalSeconds % 86_400) / 3_600)), label: 'Hours' },
    { value: pad(Math.floor((totalSeconds % 3_600) / 60)), label: 'Minutes' },
    { value: pad(totalSeconds % 60), label: 'Seconds' },
  ];
});

const statusLabel = computed(() => {
  if (phase.value === 'upcoming') return 'Scheduled';
  if (phase.value === 'live') return `Live · Day ${dayNumber.value}`;
  return 'Ended';
});

const dayStatus = (day: CampaignDay) => {
  if (now.value < day.start) {
    const hours = Math.max(1, Math.ceil((day.start - now.value) / 3_600_000));
    const startsTomorrow = lagosDateKey(day.start) === lagosDateKey(now.value + 86_400_000);
    return {
      state: 'upcoming' as const,
      label: hours <= 12 ? `Starts in ${hours}h` : startsTomorrow ? 'Starts tomorrow' : `Starts ${day.weekday}`,
    };
  }
  if (now.value >= day.end) return { state: 'ended' as const, label: 'Ended' };
  return { state: 'live' as const, label: 'Live now' };
};

const activeDayObj = computed(() => days.value.find((day) => day.key === activeDay.value) || days.value[0]);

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

const totalVouchers = computed(() =>
  promos.value.reduce((sum, promo) => sum + (promo.maxUsageCount ?? 0), 0),
);

const totalVouchersLeft = computed(() => {
  if (phase.value === 'ended') return 0;
  return promos.value
    .filter((promo) => new Date(promo.expiresAt).getTime() > now.value)
    .reduce((sum, promo) => sum + slotsLeft(promo), 0);
});

const money = (value: number) => `₦${Number(value || 0).toLocaleString('en-NG')}`;

const offerView = (promo: CampaignPromo) => {
  if (promo.appliesToDeliveryFeeOnly) {
    const isFree = promo.value >= 100;
    return {
      title: isFree ? 'Free delivery' : 'Half-price delivery',
      rule: isFree
        ? `Up to ${money(promo.maxDiscountAmount)} covered`
        : `Half the delivery fee, up to ${money(promo.maxDiscountAmount)}`,
      target: 'Delivery fee',
      condition: 'Normal errands',
    };
  }
  return {
    title: `${money(promo.value)} off`,
    rule: promo.minOrderAmount ? `Minimum order ${money(promo.minOrderAmount)}` : 'No minimum order',
    target: 'Order total',
    condition: 'Standard errands',
  };
};

const canCopy = (promo: CampaignPromo) =>
  slotsLeft(promo) > 0 && dayStatus(activeDayObj.value).state !== 'ended';

const isPromoLive = (promo: CampaignPromo) =>
  now.value >= new Date(promo.startsAt).getTime() &&
  now.value < new Date(promo.expiresAt).getTime();

const canShop = (promo: CampaignPromo) =>
  slotsLeft(promo) > 0 && dayStatus(activeDayObj.value).state === 'live' && isPromoLive(promo);

const actionLabel = (promo: CampaignPromo) => {
  if (dayStatus(activeDayObj.value).state === 'ended' || slotsLeft(promo) === 0) return 'Details';
  return canShop(promo) ? 'Get coupon' : 'Preview';
};

const openCoupon = (promo: CampaignPromo) => {
  lastFocused = document.activeElement as HTMLElement | null;
  copiedCode.value = '';
  selectedPromo.value = promo;
};

const closeCoupon = () => {
  selectedPromo.value = null;
};

const onModalKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeCoupon();
    return;
  }
  if (event.key !== 'Tab') return;
  const nodes = modalPanel.value?.querySelectorAll<HTMLElement>(
    'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
  );
  if (!nodes?.length) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
};

watch(selectedPromo, async (promo) => {
  if (typeof document === 'undefined') return;
  if (promo) {
    document.body.style.overflow = 'hidden';
    await nextTick();
    modalClose.value?.focus();
  } else {
    document.body.style.overflow = '';
    lastFocused?.focus?.();
  }
});

const codeState = (promo: CampaignPromo) => {
  const status = dayStatus(activeDayObj.value);
  if (status.state === 'ended' || now.value >= new Date(promo.expiresAt).getTime()) return 'Expired';
  if (slotsLeft(promo) === 0) return 'Fully claimed';
  if (now.value < new Date(promo.startsAt).getTime()) return `Starts ${timeOnly(promo.startsAt)}`;
  return 'Active today';
};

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
  if (!canCopy(promo)) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(promo.code);
    } else {
      const area = document.createElement('textarea');
      area.value = promo.code;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    copiedCode.value = promo.code;
    const state = dayStatus(activeDayObj.value).state;
    showToast({
      title: 'Code copied',
      message:
        state === 'live'
          ? 'Paste it into the promo field on your cart.'
          : `Keep it safe — it works from ${activeDayObj.value.dateLabel}.`,
      toastType: 'success',
    });
    setTimeout(() => {
      if (copiedCode.value === promo.code) copiedCode.value = '';
    }, 2000);
  } catch {
    showToast({
      title: 'Could not copy',
      message: `Select the code and copy it manually: ${promo.code}`,
      toastType: 'error',
    });
  }
};

const shareText = () =>
  `Erranders Black Friday: 15 coupon codes from 11–13 December. ${typeof window !== 'undefined' ? window.location.origin : 'https://www.erranders.org'}/black-friday`;

const shareNative = async () => {
  try {
    if (navigator.share) {
      await navigator.share({
        title: 'Black Friday 2026 — Erranders',
        text: 'Fifteen coupon codes across three days. Free delivery and up to ₦2,000 off.',
        url: `${window.location.origin}/black-friday`,
      });
      return;
    }
    await navigator.clipboard.writeText(shareText());
    showToast({ title: 'Link copied', message: 'Share it with your campus.', toastType: 'success' });
  } catch {
    /* cancelled */
  }
};

let tick: ReturnType<typeof setInterval> | null = null;
let refresh: ReturnType<typeof setInterval> | null = null;

const pickDefaultDay = () => {
  const todayKey = lagosDateKey(Date.now());
  const today = days.value.find((day) => day.key === todayKey);
  activeDay.value = today?.key || (Date.now() >= campaignEnd.value ? days.value[2].key : days.value[0].key);
};

watch(
  () => lagosDateKey(now.value),
  (key) => {
    const today = days.value.find((day) => day.key === key);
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
  if (typeof document !== 'undefined') document.body.style.overflow = '';
});
</script>

<style scoped>
.bf-page {
  --ink: #14110e;
  scroll-behavior: smooth;
  --ink-soft: #1a1714;
  --paper: #f6f3ee;
  --surface: #ffffff;
  --line: #e3ddd4;
  --line-dark: #2a2520;
  --muted: #6c655c;
  --muted-dark: #a49c92;
  --orange: #f26a2e;
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
}

.bf-shell {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ── Hero ─────────────────────────────────────────────────────────── */
.bf-hero {
  background:
    radial-gradient(ellipse at 88% 0%, rgba(242, 106, 46, 0.12), transparent 42%),
    #0f0d0b;
  color: #f8f5f0;
  padding: 148px 0 76px;
}

.bf-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(300px, 0.82fr);
  gap: 56px;
  align-items: center;
}

.bf-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 20px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #ffb89c;
}

.bf-eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--orange);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16);
}

.bf-hero h1 {
  margin: 0;
  text-wrap: balance;
  font-size: clamp(46px, 6.2vw, 74px);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.05em;
  color: #fbf9f6;
}

.bf-hero h1 span {
  color: var(--orange);
}

.bf-lede {
  max-width: 52ch;
  margin: 22px 0 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: #aba39a;
}

.bf-hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
}

.bf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.bf-btn:focus-visible,
.bf-link:focus-visible,
.bf-code:focus-visible,
.bf-tab:focus-visible,
.bf-row-btn:focus-visible,
.bf-share:focus-visible {
  outline: 2px solid var(--orange);
  outline-offset: 3px;
}

.bf-btn-primary {
  background: var(--orange);
  color: #fff;
}

.bf-btn-primary:hover {
  background: #f57c45;
}

.bf-btn-secondary {
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
}

.bf-btn-secondary:hover {
  border-color: var(--ink);
}

.bf-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #d8d1c7;
  text-decoration: none;
  border-bottom: 1px solid #3a342d;
  padding-bottom: 3px;
}

.bf-link:hover {
  color: #fff;
  border-color: #8c8378;
}

.bf-countdown {
  margin-top: 44px;
}

.bf-countdown-label {
  margin: 0 0 10px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #8f877c;
}

.bf-clock {
  display: flex;
  align-items: stretch;
}

.bf-clock-part {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 22px;
  border-left: 1px solid #2b2621;
}

.bf-clock-part:first-child {
  padding-left: 0;
  border-left: 0;
}

.bf-clock-part strong {
  font-size: 27px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: #fbf9f6;
}

.bf-clock-part span {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #7f776d;
}

/* Overview panel */
.bf-overview {
  border: 1px solid var(--line-dark);
  border-radius: 16px;
  background: #151210;
  padding: 22px;
}

.bf-overview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line-dark);
}

.bf-overview-title {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #9a9186;
}

.bf-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border: 1px solid #332d26;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #c9c1b6;
  white-space: nowrap;
}

.bf-status-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: #8a8176;
}

.bf-status.is-live {
  border-color: rgba(242, 106, 46, 0.45);
  color: #ffb89c;
}

.bf-status.is-live .bf-status-dot {
  background: var(--orange);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.14);
}

.bf-stats {
  margin: 0;
  padding: 4px 0;
}

.bf-stats div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 0;
  border-bottom: 1px solid #221e1a;
}

.bf-stats div:last-child {
  border-bottom: 0;
}

.bf-stats dt {
  font-size: 11.5px;
  font-weight: 600;
  color: #8f877c;
}

.bf-stats dd {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: #f8f5f0;
}

.bf-overview-note {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px solid var(--line-dark);
}

.bf-overview-note p {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.6;
  color: #8f877c;
}

.bf-overview-note p + p {
  margin-top: 2px;
}

#board,
#how {
  scroll-margin-top: 96px;
}

/* ── Board ────────────────────────────────────────────────────────── */
.bf-board {
  padding: 80px 0 72px;
  background: var(--paper);
}

.bf-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}

.bf-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a8277;
}

.bf-kicker::before {
  content: '';
  width: 18px;
  height: 1px;
  background: var(--orange);
}

.bf-section-head h2,
.bf-how h2,
.bf-terms h2 {
  margin: 0;
  text-wrap: balance;
  font-size: clamp(28px, 3.6vw, 38px);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
  color: var(--ink);
}

.bf-board-count {
  margin: 0 0 5px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  white-space: nowrap;
}

.bf-section-sub {
  max-width: 62ch;
  margin: 14px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--muted);
}

.bf-tabs {
  display: flex;
  gap: 34px;
  margin-top: 34px;
  border-bottom: 1px solid var(--line);
}

.bf-tab {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 0 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  text-align: left;
  cursor: pointer;
  margin-bottom: -1px;
  transition: border-color 0.16s ease;
}

.bf-tab:hover .bf-tab-date {
  color: var(--ink);
}

.bf-tab.is-active {
  border-bottom-color: var(--orange);
}

.bf-tab-week {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #948b80;
}

.bf-tab-date {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #837b70;
  transition: color 0.16s ease;
}

.bf-tab.is-active .bf-tab-date {
  color: var(--ink);
}

.bf-tab-state {
  margin-top: 3px;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: #9a9186;
}

.bf-tab-state.is-live {
  color: var(--orange);
}

.bf-tab-state.is-upcoming {
  color: #a49a8d;
}

.bf-tab-state.is-ended {
  color: #aaa198;
}

/* Table */
.bf-table {
  margin-top: 2px;
}

.bf-table-head {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) 0.75fr 0.8fr minmax(0, 1.1fr) 64px;
  gap: 24px;
  padding: 14px 0 12px;
  border-bottom: 1px solid var(--line);
}

.bf-table-head span {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #989085;
}

.bf-row {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) 0.75fr 0.8fr minmax(0, 1.1fr) 64px;
  gap: 24px;
  align-items: center;
  padding: 22px 0;
  border-bottom: 1px solid var(--line);
  transition: opacity 0.16s ease;
}

.bf-row.is-soldout,
.bf-row.is-ended {
  opacity: 0.52;
}

.bf-cell {
  min-width: 0;
}

.bf-cell-offer h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

.bf-cell-offer p {
  margin: 4px 0 0;
  font-size: 11.5px;
  color: var(--muted);
}

.bf-cell-applies {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bf-cell-applies strong {
  font-size: 11.5px;
  font-weight: 700;
  color: #3f3a34;
}

.bf-cell-applies span {
  font-size: 10px;
  color: #8b8379;
}

.bf-avail-line {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.bf-avail-line strong {
  font-size: 15px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.bf-avail-line span {
  font-size: 10px;
  color: var(--muted);
}

.bf-avail-bar {
  height: 4px;
  margin-top: 8px;
  border-radius: 999px;
  background: #e6dfd5;
  overflow: hidden;
}

.bf-avail-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--orange);
}

.bf-code {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 8px 10px;
  border: 1px solid #d8d0c4;
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink);
  font-family: 'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.bf-code:hover:not(:disabled) {
  border-color: var(--ink);
  background: #fdfbf8;
}

.bf-code:disabled {
  cursor: not-allowed;
  color: #a49b8f;
}

.bf-code-state {
  display: block;
  margin-top: 6px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #8d857a;
}

.bf-cell-action {
  justify-self: end;
}

.bf-row-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 11px;
  border: 1px solid #d8d0c4;
  border-radius: 7px;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 800;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.bf-row-btn:hover {
  border-color: var(--orange);
  color: var(--orange);
}

.bf-row-muted {
  font-size: 9.5px;
  font-weight: 700;
  color: #9a9186;
  white-space: nowrap;
}

.bf-board-foot {
  margin: 18px 0 0;
  font-size: 10.5px;
  color: #938b80;
}

.bf-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 48px 0;
  font-size: 12.5px;
  color: var(--muted);
}

.bf-state p {
  margin: 0;
}

.bf-state-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--orange);
}

/* ── How it works ─────────────────────────────────────────────────── */
.bf-how {
  padding: 76px 0 82px;
  background: var(--surface);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.bf-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px;
  margin-top: 42px;
}

.bf-step {
  padding-top: 18px;
  border-top: 1px solid var(--ink);
}

.bf-step-num {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--orange);
}

.bf-step h3 {
  margin: 14px 0 0;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.015em;
}

.bf-step p {
  margin: 7px 0 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--muted);
}

/* ── Details ──────────────────────────────────────────────────────── */
.bf-details {
  padding: 76px 0 92px;
}

.bf-details-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);
  gap: 72px;
  align-items: start;
}

.bf-terms ul {
  margin: 26px 0 0;
  padding: 0;
  list-style: none;
}

.bf-terms li {
  padding: 12px 0;
  border-top: 1px solid var(--line);
  font-size: 12px;
  line-height: 1.6;
  color: var(--muted);
}

.bf-support {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
}

.bf-support h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.bf-support p {
  margin: 8px 0 18px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--muted);
}

.bf-share {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
  padding: 0;
  border: 0;
  background: none;
  font-size: 11px;
  font-weight: 800;
  color: var(--muted);
  cursor: pointer;
}

.bf-share:hover {
  color: var(--ink);
}

/* ── Coupon reveal modal ─────────────────────────────────────────── */
.bf-modal-backdrop {
  /* Teleported to <body>, so the page-level custom properties do not inherit. */
  --ink: #14110e;
  --surface: #ffffff;
  --line: #e3ddd4;
  --muted: #6c655c;
  --orange: #f26a2e;
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 13, 11, 0.66);
  backdrop-filter: blur(2px);
}

.bf-modal {
  position: relative;
  width: 100%;
  max-width: 460px;
  max-height: calc(100dvh - 40px);
  overflow-y: auto;
  border-radius: 18px;
  background: var(--surface);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4);
}

.bf-modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #f8f5f0;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.bf-modal-close:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.3);
}

.bf-modal-head {
  position: relative;
  overflow: hidden;
  padding: 26px;
  background: #0f0d0b;
  color: #f8f5f0;
}

.bf-modal-head::after {
  content: '';
  position: absolute;
  top: -80px;
  right: -60px;
  width: 220px;
  height: 220px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(242, 106, 46, 0.24), transparent 68%);
  pointer-events: none;
}

.bf-modal-kicker {
  position: relative;
  margin: 0;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #ffb89c;
}

.bf-modal-head h2 {
  position: relative;
  margin: 9px 0 0;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.05;
  color: #fbf9f6;
}

.bf-modal-rule {
  position: relative;
  margin: 8px 0 0;
  font-size: 12px;
  color: #a8a096;
}

.bf-modal-head-meta {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
  font-size: 10px;
  color: #a8a096;
}

.bf-modal-pill {
  padding: 4px 8px;
  border: 1px solid rgba(242, 106, 46, 0.42);
  border-radius: 999px;
  color: #ffb89c;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.bf-modal-body {
  padding: 22px 26px 24px;
}

.bf-code-stub {
  padding: 15px;
  border: 1px dashed #d6cec2;
  border-radius: 12px;
  background: #faf8f4;
  text-align: center;
}

.bf-code-stub-label {
  display: block;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #8a8278;
}

.bf-code-stub strong {
  display: block;
  margin-top: 6px;
  font-family: 'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--ink);
}

.bf-modal-copy {
  width: 100%;
  margin-top: 14px;
}

.bf-modal-copy:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.bf-modal-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 14px;
  font-size: 10px;
  color: #8a8278;
}

.bf-modal-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.bf-modal-actions .bf-btn {
  flex: 1;
}

.bf-modal-note {
  margin: 16px 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  font-size: 9.5px;
  line-height: 1.55;
  color: #8a8278;
}

.bf-modal-enter-active,
.bf-modal-leave-active {
  transition: opacity 0.18s ease;
}

.bf-modal-enter-from,
.bf-modal-leave-to {
  opacity: 0;
}

/* ── Footer ───────────────────────────────────────────────────────── */
.bf-footer {
  background: #0f0d0b;
  border-top: 1px solid #2a2520;
  padding: 34px 0 38px;
}

.bf-footer-grid {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: start;
  gap: 20px 32px;
}

.bf-footer-brand p {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #f8f5f0;
}

.bf-footer-brand span {
  display: block;
  margin-top: 3px;
  font-size: 10.5px;
  color: #8e867b;
}

.bf-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.bf-footer-links a {
  font-size: 10.5px;
  font-weight: 700;
  color: #b5aca1;
  text-decoration: none;
}

.bf-footer-links a:hover {
  color: var(--orange);
}

.bf-footer-copy {
  grid-column: 1 / -1;
  margin: 12px 0 0;
  padding-top: 18px;
  border-top: 1px solid #221e1a;
  font-size: 9.5px;
  color: #6f675d;
}

/* ── Responsive ───────────────────────────────────────────────────── */
@media (max-width: 960px) {
  .bf-hero-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }

  .bf-overview {
    max-width: 520px;
  }

  .bf-table-head {
    display: none;
  }

  .bf-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 14px 24px;
    padding: 22px 0;
  }

  .bf-cell-offer {
    grid-column: 1 / -1;
  }

  .bf-cell-applies {
    grid-column: 1;
  }

  .bf-cell-availability {
    grid-column: 2;
    min-width: 128px;
  }

  .bf-cell-code {
    grid-column: 1;
  }

  .bf-cell-action {
    grid-column: 2;
    align-self: end;
  }

  .bf-code {
    width: 100%;
    justify-content: space-between;
  }

  .bf-details-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }

  .bf-steps {
    grid-template-columns: 1fr;
    gap: 26px;
  }
}

@media (max-width: 639px) {
  .bf-shell {
    padding: 0 18px;
  }

  .bf-hero {
    padding: 118px 0 52px;
  }

  .bf-hero h1 {
    font-size: clamp(40px, 13vw, 54px);
  }

  .bf-lede {
    font-size: 13px;
  }

  .bf-clock-part {
    padding: 0 14px;
  }

  .bf-clock-part strong {
    font-size: 22px;
  }

  .bf-overview {
    padding: 18px;
  }

  .bf-board {
    padding: 56px 0 52px;
  }

  .bf-section-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .bf-board-count {
    margin: 0;
  }

  .bf-tabs {
    gap: 20px;
    margin-top: 26px;
  }

  .bf-tab-date {
    font-size: 13.5px;
  }

  .bf-tab-state {
    font-size: 8px;
  }

  .bf-row {
    gap: 12px 18px;
  }

  .bf-cell-offer h3 {
    font-size: 18px;
  }

  .bf-cell-applies {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: baseline;
    gap: 6px;
  }

  .bf-cell-availability {
    grid-column: 1 / -1;
    min-width: 0;
  }

  .bf-cell-code {
    grid-column: 1 / -1;
  }

  .bf-cell-action {
    grid-column: 1 / -1;
    justify-self: stretch;
  }

  .bf-row-btn {
    width: 100%;
    justify-content: center;
    padding: 11px 12px;
  }

  .bf-row-muted {
    display: none;
  }

  .bf-support {
    padding: 20px;
  }

  .bf-modal-backdrop {
    padding: 12px;
  }

  .bf-modal-head {
    padding: 22px;
  }

  .bf-modal-head h2 {
    font-size: 26px;
  }

  .bf-modal-body {
    padding: 20px;
  }

  .bf-modal-actions {
    flex-direction: column;
  }

  .bf-modal-actions .bf-btn {
    width: 100%;
  }

  .bf-footer-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .bf-footer-links {
    gap: 14px;
  }

  .bf-footer-copy {
    margin-top: 6px;
  }

  .bf-how {
    padding: 56px 0 60px;
  }

  .bf-details {
    padding: 56px 0 64px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bf-btn,
  .bf-tab,
  .bf-code,
  .bf-row-btn {
    transition: none;
  }
}
</style>
