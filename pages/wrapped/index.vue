<template>
  <div class="wrapped-page" :class="`theme-${theme}`">
    <div class="wrapped-dots" aria-hidden="true" />
    <div class="wrapped-orb wrapped-orb-a" aria-hidden="true" />
    <div class="wrapped-orb wrapped-orb-b" aria-hidden="true" />

    <header class="wrapped-head">
      <NuxtLink to="/" class="wrapped-logo" aria-label="Erranders home">
        <img :src="isDark ? logoWhite : logoDark" alt="Erranders" />
      </NuxtLink>
      <div class="wrapped-head-meta">
        <span>Erranders Wrapped</span>
        <span class="wrapped-year">{{ data?.year || 2026 }}</span>
      </div>
      <NuxtLink :to="isLoggedIn ? '/dashboard' : '/'" class="wrapped-close" aria-label="Close Wrapped">
        <X class="h-4 w-4" />
      </NuxtLink>
    </header>

    <div v-if="loading" class="wrapped-loading">
      <div class="wrapped-loader" />
      <p>Unwrapping your year…</p>
    </div>

    <template v-else-if="needsLogin">
      <main class="wrapped-stage wrapped-simple">
        <p class="wrapped-kicker">Erranders Wrapped · 2026</p>
        <h1>Your year is<br /><em>waiting for you.</em></h1>
        <p class="wrapped-lede">Log in to see the orders, the cravings and the campus moments that made your 2026.</p>
        <NuxtLink to="/auth/login?redirect=/wrapped" class="wrapped-primary">Log in to unwrap</NuxtLink>
      </main>
    </template>

    <template v-else-if="!data?.hasData">
      <main class="wrapped-stage wrapped-empty">
        <div class="empty-grid">
          <section class="empty-copy">
            <p class="wrapped-kicker">Erranders Wrapped · {{ data?.year || 2026 }}</p>
            <h1 class="empty-title">Your Wrapped<br /><em>needs a plot twist.</em></h1>
            <p class="wrapped-lede">
              No completed orders on this account yet, so there’s no story to unwrap.
              One delivery is all it takes to start filling this page with your year.
            </p>

            <div v-if="data?.profile?.firstName" class="empty-account">
              <span class="empty-avatar">{{ firstName.charAt(0) }}</span>
              <span>Signed in as <strong>{{ firstName }}</strong></span>
            </div>

            <div class="empty-actions">
              <NuxtLink to="/vendors" class="wrapped-primary">
                Find something on campus
                <ArrowRight class="h-4 w-4" />
              </NuxtLink>
              <NuxtLink to="/auth/login?redirect=/wrapped" class="wrapped-secondary">
                Use another account
              </NuxtLink>
            </div>
          </section>

          <aside class="empty-art" aria-hidden="true">
            <div class="empty-card">
              <div class="empty-card-top">
                <span>ERRANDERS WRAPPED</span>
                <span>{{ data?.year || 2026 }}</span>
              </div>
              <div class="empty-card-rule" />
              <p class="empty-card-question">?</p>
              <p class="empty-card-label">YOUR YEAR<br />GOES HERE</p>
              <div class="empty-card-lines">
                <span /><span /><span />
              </div>
              <span class="empty-sticker empty-sticker-one">🍗</span>
              <span class="empty-sticker empty-sticker-two">🛵</span>
              <span class="empty-sticker empty-sticker-three">✨</span>
              <span class="empty-stamp">ONE ORDER AWAY</span>
            </div>
          </aside>
        </div>

        <div class="empty-steps">
          <div>
            <span>01</span>
            <strong>Order</strong>
            <p>Food, errands or a campus run.</p>
          </div>
          <div>
            <span>02</span>
            <strong>Receive</strong>
            <p>A Ninja brings it to your door.</p>
          </div>
          <div>
            <span>03</span>
            <strong>Unwrap</strong>
            <p>Your Wrapped fills with the year.</p>
          </div>
        </div>
      </main>
    </template>

    <template v-else>
      <div class="wrapped-progress" aria-label="Wrapped progress">
        <button
          v-for="(_, index) in slideCount"
          :key="index"
          type="button"
          class="wrapped-progress-seg"
          :class="{ done: index < current, active: index === current }"
          :aria-label="`Go to slide ${index + 1}`"
          @click="goTo(index)"
        />
      </div>

      <main
        class="wrapped-stage"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <Transition name="wrapped-slide" mode="out-in">
          <section :key="current" class="wrapped-slide">
            <!-- 0 · Intro -->
            <template v-if="current === 0">
              <p class="wrapped-kicker">Erranders Wrapped · {{ data.year }}</p>
              <h1 class="wrapped-title">Your year,<br /><em>{{ firstName }}.</em></h1>
              <p v-if="data.profile.campus" class="wrapped-campus">{{ data.profile.campus }}</p>
              <p class="wrapped-lede">Orders, cravings, late nights and small wins. This is your {{ data.year }} on Erranders — made to be seen.</p>
              <button type="button" class="wrapped-primary" @click="next">
                Open my Wrapped
                <ArrowRight class="h-4 w-4" />
              </button>
              <p class="wrapped-hint">Tap through · {{ slideCount }} moments</p>
            </template>

            <!-- 1 · Orders -->
            <template v-else-if="current === 1">
              <p class="wrapped-kicker">The year in motion</p>
              <h2 class="wrapped-lead">You kept<br /><em>campus moving.</em></h2>
              <div class="wrapped-hero-number">{{ data.stats.orders }}</div>
              <p class="wrapped-caption">orders delivered to you in {{ data.year }}.</p>
              <div class="wrapped-chips">
                <span>{{ data.stats.itemCount }} items</span>
                <span>{{ data.stats.runners }} runners</span>
                <span v-if="data.stats.groupOrders">{{ data.stats.groupOrders }} group orders</span>
              </div>
              <div class="wrapped-emoji-row" aria-hidden="true">🍗 <span>🛵</span> 📦 <span>✨</span></div>
              <div class="wrapped-receipt">
                <p class="receipt-head">ERRANDERS · {{ data.year }}</p>
                <div><span>Orders</span><strong>{{ data.stats.orders }}</strong></div>
                <div><span>Items</span><strong>{{ data.stats.itemCount }}</strong></div>
                <div><span>Runners</span><strong>{{ data.stats.runners }}</strong></div>
                <p class="receipt-foot">A very good year for getting things done.</p>
              </div>
            </template>

            <!-- 2 · Spend -->
            <template v-else-if="current === 2">
              <p class="wrapped-kicker">The year in naira</p>
              <h2 class="wrapped-lead">You spent<br /><em>on yourself.</em></h2>
              <div class="wrapped-hero-number wrapped-money">₦{{ formatNumber(data.stats.totalSpend) }}</div>
              <p class="wrapped-caption">with Erranders in {{ data.year }}.</p>
              <div class="wrapped-chips">
                <span>₦{{ formatNumber(data.stats.averageOrder) }} average order</span>
                <span v-if="data.stats.tips">₦{{ formatNumber(data.stats.tips) }} in tips</span>
              </div>
              <p class="wrapped-side-note">Food, essentials, errands — and the occasional treat. No regrets, only receipts.</p>
            </template>

            <!-- 3 · Top vendor -->
            <template v-else-if="current === 3">
              <p class="wrapped-kicker">Your happy place</p>
              <div class="wrapped-vendor-head">
                <div class="wrapped-vendor-logo">
                  <span>{{ vendorInitials }}</span>
                  <img v-if="data.topVendor?.logo && !vendorLogoError" :src="data.topVendor.logo" alt="" loading="eager" decoding="async" @error="vendorLogoError = true" />
                </div>
                <div>
                  <h2 class="wrapped-lead">You kept going<br /><em>back to</em></h2>
                  <div class="wrapped-big-name">{{ data.topVendor?.name || 'Campus' }}</div>
                </div>
              </div>
              <p class="wrapped-caption">
                {{ data.topVendor?.count || 0 }} order{{ (data.topVendor?.count || 0) === 1 ? '' : 's' }} this year.
                <span v-if="data.topCategory && data.topCategory.toLowerCase() !== 'campus'">Your campus craving was {{ data.topCategory.toLowerCase() }}.</span>
              </p>
              <div class="wrapped-tag">certified regular <span>✦</span></div>
              <p class="wrapped-side-note">At this point, you and {{ data.topVendor?.name || 'this place' }} are in a committed relationship.</p>
            </template>

            <!-- 4 · Top item -->
            <template v-else-if="current === 4">
              <p class="wrapped-kicker">The one you kept coming back to</p>
              <h2 class="wrapped-lead">Your signature<br /><em>order.</em></h2>
              <div class="wrapped-item-lockup">
                <span class="wrapped-item-emoji" aria-hidden="true">🍽️</span>
                <div class="wrapped-big-name">{{ data.topItem?.name || 'The usual' }}</div>
              </div>
              <p class="wrapped-caption">{{ data.topItem?.count || 0 }} time{{ (data.topItem?.count || 0) === 1 ? '' : 's' }} in {{ data.year }}. Reliable, comforting, yours.</p>
              <p class="wrapped-side-note">You and {{ data.topItem?.name || 'this' }}? Some things are just meant to be.</p>
            </template>

            <!-- 5 · Runner -->
            <template v-else-if="current === 5">
              <p class="wrapped-kicker">The human behind the handoff</p>
              <h2 class="wrapped-lead">Your Errand<br /><em>Ninja.</em></h2>
              <div v-if="data.topRunner" class="wrapped-ninja-card">
                <div class="wrapped-runner-avatar">
                  <span>{{ runnerInitials }}</span>
                  <img v-if="data.topRunner.avatar && !runnerAvatarError" :src="data.topRunner.avatar" alt="" loading="eager" decoding="async" @error="runnerAvatarError = true" />
                </div>
                <div class="min-w-0">
                  <p class="ninja-kicker">Most deliveries to you</p>
                  <strong>{{ data.topRunner.name }}</strong>
                  <p class="ninja-sub">{{ data.topRunner.deliveries }} delivery{{ data.topRunner.deliveries === 1 ? '' : 's' }} · {{ data.stats.runners }} different Ninja{{ data.stats.runners === 1 ? '' : 's' }} this year</p>
                </div>
                <span class="ninja-badge">★</span>
              </div>
              <div v-else class="wrapped-ninja-card">
                <div class="wrapped-runner-avatar"><span>✦</span></div>
                <div><strong>Your campus Ninjas</strong><p class="ninja-sub">{{ data.stats.runners }} different runners kept your year moving.</p></div>
              </div>
              <p class="wrapped-side-note">{{ data.topRunner ? `“${data.topRunner.firstName} knows your hostel better than Google Maps.”` : 'The people who know the shortcuts, the queues and the best time to arrive.' }}</p>
              <div class="wrapped-emoji-row small" aria-hidden="true">🛵 <span>💨</span> 🏁</div>
            </template>

            <!-- 6 · Rhythm -->
            <template v-else-if="current === 6">
              <p class="wrapped-kicker">Your campus rhythm</p>
              <h2 class="wrapped-lead">This is when<br /><em>you moved.</em></h2>
              <div class="wrapped-rhythm">
                <div>
                  <span class="wrapped-rhythm-label">Busiest month</span>
                  <strong>{{ data.busiestMonth.name }}</strong>
                  <small>{{ data.busiestMonth.count }} orders</small>
                </div>
                <div>
                  <span class="wrapped-rhythm-label">Favourite day</span>
                  <strong>{{ data.busiestDay.name }}</strong>
                  <small>{{ data.busiestDay.count }} orders</small>
                </div>
                <div>
                  <span class="wrapped-rhythm-label">Peak hour</span>
                  <strong>{{ data.busiestHour.label }}</strong>
                  <small>{{ data.busiestHour.count }} orders</small>
                </div>
              </div>
              <p v-if="data.stats.lateNightOrders" class="wrapped-side-note">
                {{ data.stats.lateNightPct }}% of your orders happened after dark. Campus sleeps; you don’t.
              </p>
              <p v-else class="wrapped-side-note">Daylight hours, clear plans. Very campus-efficient.</p>
            </template>

            <!-- 7 · Personality -->
            <template v-else-if="current === 7">
              <p class="wrapped-kicker">Your {{ data.year }} personality</p>
              <div class="wrapped-personality-mark">{{ data.personality.emoji }}</div>
              <h2 class="wrapped-personality-title">{{ data.personality.title }}</h2>
              <p class="wrapped-lede">{{ data.personality.description }}</p>
              <div class="wrapped-chips">
                <span>{{ data.profile.points.toLocaleString() }} points</span>
                <span>{{ data.profile.highestStreak || data.profile.streakCount }}-day best streak</span>
                <span v-if="data.stats.customErrands">{{ data.stats.customErrands }} custom errands</span>
              </div>
            </template>

            <!-- 8 · Starter pack -->
            <template v-else-if="current === 8">
              <p class="wrapped-kicker">Your {{ data.year }} starter pack</p>
              <h2 class="wrapped-lead">Certified<br /><em>{{ data.personality.title.replace('The ', '').toLowerCase() }}.</em></h2>
              <div class="wrapped-starter-grid">
                <div class="starter-card">
                  <div class="starter-logo">
                    <span>{{ vendorInitials }}</span>
                    <img v-if="data.topVendor?.logo && !vendorLogoError" :src="data.topVendor.logo" alt="" loading="eager" decoding="async" @error="vendorLogoError = true" />
                  </div>
                  <span>Happy place</span>
                  <strong>{{ data.topVendor?.name || 'Campus' }}</strong>
                </div>
                <div class="starter-card">
                  <div class="starter-emoji">🍽️</div>
                  <span>Signature order</span>
                  <strong>{{ data.topItem?.name || 'The usual' }}</strong>
                </div>
                <div class="starter-card">
                  <div class="starter-avatar">
                    <span>{{ runnerInitials }}</span>
                    <img v-if="data.topRunner?.avatar && !runnerAvatarError" :src="data.topRunner.avatar" alt="" loading="eager" decoding="async" @error="runnerAvatarError = true" />
                  </div>
                  <span>Your Ninja</span>
                  <strong>{{ data.topRunner?.firstName || 'Campus' }}</strong>
                </div>
                <div class="starter-card">
                  <div class="starter-emoji">✦</div>
                  <span>Personality</span>
                  <strong>{{ data.personality.title }}</strong>
                </div>
              </div>
              <p class="wrapped-side-note">If 2026 had a receipt, this would be it. Screenshot it, share it, frame it — we won’t judge.</p>
              <div class="wrapped-tag alt">100% you <span>✦</span></div>
            </template>

            <!-- 9 · Final -->
            <template v-else>
              <p class="wrapped-kicker">That was your year</p>
              <h2 class="wrapped-final-title">See you<br /><em>in 2027.</em></h2>
              <p class="wrapped-lede">Thanks for letting us run the little things — and for being part of Erranders this year.</p>
              <div class="wrapped-final-stats">
                <div><strong>{{ data.profile.points.toLocaleString() }}</strong><span>points</span></div>
                <div><strong>{{ data.stats.orders }}</strong><span>orders</span></div>
                <div><strong>{{ data.profile.highestStreak || data.profile.streakCount }}</strong><span>best streak</span></div>
              </div>
              <div class="wrapped-final-actions">
                <button type="button" class="wrapped-primary" @click="shareWrapped">
                  <Share2 class="h-4 w-4" />
                  Share my Wrapped
                </button>
                <button type="button" class="wrapped-secondary" :disabled="downloading" @click="downloadCard('post')">
                  <Download class="h-4 w-4" />
                  {{ downloading ? 'Making card…' : 'Post card' }}
                </button>
                <button type="button" class="wrapped-secondary" :disabled="downloading" @click="downloadCard('story')">
                  <Download class="h-4 w-4" />
                  Story card
                </button>
              </div>
              <div class="wrapped-socials">
                <a :href="whatsappShareUrl" target="_blank" rel="noopener" class="wrapped-social">WhatsApp</a>
                <a :href="xShareUrl" target="_blank" rel="noopener" class="wrapped-social">Share on X</a>
                <button type="button" class="wrapped-social" @click="copyShareLink">Copy link</button>
              </div>
              <p class="wrapped-hint">You understood the assignment. erranders.org/wrapped</p>
            </template>
          </section>
        </Transition>
      </main>

      <footer class="wrapped-controls">
        <button type="button" class="wrapped-nav" :disabled="current === 0" aria-label="Previous moment" @click="prev">
          <ArrowLeft class="h-4 w-4" />
        </button>
        <div class="wrapped-dots-mini" aria-hidden="true">
          <span v-for="(_, index) in slideCount" :key="index" :class="{ active: index === current }" />
        </div>
        <button type="button" class="wrapped-nav" :disabled="current === slideCount - 1" aria-label="Next moment" @click="next">
          <ArrowRight class="h-4 w-4" />
        </button>
      </footer>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Share2,
  X,
} from 'lucide-vue-next';
import logoDark from '@/assets/img/logo-light.png';
import logoWhite from '@/assets/img/logo-light-white.png';
import { wrapped_api } from '@/api_factory/modules/wrapped';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';

definePageMeta({ layout: false });

const route = useRoute();
const { isLoggedIn, user } = useUser();
const { showToast } = useCustomToast();

const loading = ref(true);
const needsLogin = ref(false);
const data = ref<any>(null);
const current = ref(0);
const downloading = ref(false);
const touchStartX = ref(0);
const touchEndX = ref(0);
const vendorLogoError = ref(false);
const runnerAvatarError = ref(false);
const publicShareUrl = ref('');
const sharing = ref(false);

const slideCount = computed(() => (data.value?.hasData ? 10 : 1));
const firstName = computed(() => {
  const raw = String(data.value?.profile?.firstName || user.value?.firstName || 'there').trim();
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : 'there';
});
const theme = computed(() => {
  if (needsLogin.value || !data.value?.hasData) return 'cream';
  return ['ink', 'orange', 'cream', 'white', 'ink', 'orange', 'cream', 'white', 'orange', 'ink'][current.value] || 'ink';
});
const isDark = computed(() => theme.value === 'ink' || theme.value === 'orange');

const vendorInitials = computed(() => {
  const name = String(data.value?.topVendor?.name || 'E').trim();
  return name.split(/\s+/).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase();
});
const runnerInitials = computed(() => {
  const r = data.value?.topRunner;
  const name = String(r?.name || 'EN').trim();
  return name.split(/\s+/).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase();
});
const shareText = computed(() => `My ${data.value?.year || 2026} on Erranders: ${data.value?.stats?.orders || 0} orders, ${data.value?.topItem?.name || 'good food'}, and ${data.value?.personality?.title || 'main character energy'}. See it at ${publicShareUrl.value || 'erranders.org/wrapped'}`);
const whatsappShareUrl = computed(() => `https://wa.me/?text=${encodeURIComponent(shareText.value)}`);
const xShareUrl = computed(() => `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText.value)}`);
const formatNumber = (value: number) => Number(value || 0).toLocaleString('en-NG');

const goTo = (index: number) => {
  current.value = Math.min(slideCount.value - 1, Math.max(0, index));
};
const next = () => goTo(current.value + 1);
const prev = () => goTo(current.value - 1);

const onTouchStart = (event: TouchEvent) => {
  touchStartX.value = event.changedTouches[0]?.screenX || 0;
};
const onTouchEnd = (event: TouchEvent) => {
  touchEndX.value = event.changedTouches[0]?.screenX || 0;
  const distance = touchEndX.value - touchStartX.value;
  if (Math.abs(distance) < 55) return;
  if (distance < 0) next();
  else prev();
};

watch(current, async (index) => {
  if (index === 9) await ensureShareUrl();
});

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowRight') next();
  if (event.key === 'ArrowLeft') prev();
  if (event.key === 'Escape') navigateTo(isLoggedIn.value ? '/dashboard' : '/');
};

const ensureShareUrl = async (): Promise<string> => {
  if (publicShareUrl.value) return publicShareUrl.value;
  try {
    const res: any = await wrapped_api.createShare();
    const payload = res?.data?.data ?? res?.data;
    publicShareUrl.value = payload?.url || '';
  } catch {
    publicShareUrl.value = '';
  }
  return publicShareUrl.value || 'https://www.erranders.org/wrapped';
};

const copyShareLink = async () => {
  const url = await ensureShareUrl();
  try {
    await navigator.clipboard.writeText(url);
    showToast({ title: 'Link copied', message: 'Your public Wrapped link is ready to share.', toastType: 'success' });
  } catch {
    showToast({ title: 'Could not copy', message: url, toastType: 'info' });
  }
};

const shareWrapped = async () => {
  sharing.value = true;
  const text = shareText.value;
  try {
    // On iOS/Android the share sheet must open from the tap itself. The public
    // link is prepared on the last slide, so it is normally already available.
    if (publicShareUrl.value && navigator.share) {
      await navigator.share({
        title: `My Erranders Wrapped ${data.value.year}`,
        text,
        url: publicShareUrl.value,
      });
      return;
    }
    const url = await ensureShareUrl();
    if (navigator.share) {
      await navigator.share({
        title: `My Erranders Wrapped ${data.value.year}`,
        text,
        url,
      });
      return;
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    showToast({ title: 'Link copied', message: 'Your Wrapped link is ready to share.', toastType: 'success' });
  } catch {
    // Cancelled share is not an error. If the browser rejected the share sheet,
    // the explicit Copy link / WhatsApp / X buttons remain available.
  } finally {
    sharing.value = false;
  }
};

const loadImage = (src?: string | null): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const drawCard = async (kind: 'post' | 'story' = 'post'): Promise<Blob | null> => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = kind === 'story' ? 1920 : 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const d = data.value;
  const W = canvas.width;
  const vendorImg = await loadImage(d.topVendor?.logo);
  const runnerImg = await loadImage(d.topRunner?.avatar);
  const brandLogo = await loadImage(logoDark);

  const drawCircleImage = (img: HTMLImageElement | null, x: number, y: number, size: number, initials: string) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    if (img) {
      ctx.drawImage(img, x, y, size, size);
    } else {
      ctx.fillStyle = '#fff1e8';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#b84416';
      ctx.font = `800 ${Math.round(size * 0.3)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(initials, x + size / 2, y + size * 0.62);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();
  };

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(20,17,14,0.06)';
  for (let x = 40; x < W; x += 38) {
    for (let y = 40; y < canvas.height; y += 38) {
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const orange = '#f26a2e';
  let brandTextX = 140;
  if (brandLogo) {
    const logoH = 58;
    const logoW = (brandLogo.width / brandLogo.height) * logoH;
    ctx.drawImage(brandLogo, 64, 68, logoW, logoH);
    brandTextX = Math.round(64 + logoW + 24);
  } else {
    // Fallback only if the logo asset cannot be loaded.
    ctx.fillStyle = orange;
    ctx.fillRect(64, 76, 54, 54);
    ctx.fillStyle = '#fff';
    ctx.font = '800 30px Arial';
    ctx.fillText('E', 82, 113);
  }

  ctx.fillStyle = '#14110e';
  ctx.font = '800 20px Arial';
  ctx.letterSpacing = '4px';
  ctx.fillText('ERRANDERS WRAPPED', brandTextX, 110);

  ctx.fillStyle = '#8a8278';
  ctx.font = '600 18px Arial';
  ctx.fillText(String(d.year), brandTextX, 138);

  const roundedRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  const drawSticker = (emoji: string, x: number, y: number, size: number, rotate: number) => {
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.shadowColor = 'rgba(20,17,14,.18)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#fff';
    roundedRect(-size / 2, -size / 2, size, size, size * 0.24);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.font = `${Math.round(size * 0.55)}px "Apple Color Emoji", "Segoe UI Emoji", Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 0, 2);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  };
  const drawStamp = (text: string, x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.06);
    ctx.font = '800 17px Arial';
    const stampW = Math.max(190, ctx.measureText(text).width + 44);
    ctx.fillStyle = orange;
    roundedRect(0, 0, stampW, 54, 27);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 17px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, stampW / 2, 28);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  };

  if (kind === 'post') {
    drawCircleImage(vendorImg, 812, 68, 76, vendorInitials.value);
    drawCircleImage(runnerImg, 902, 68, 76, runnerInitials.value);
  }

  ctx.fillStyle = '#14110e';
  ctx.font = '700 78px Georgia';
  ctx.fillText(`${firstName.value},`, 64, 290);
  ctx.fillStyle = orange;
  ctx.font = 'italic 700 74px Georgia';
  ctx.fillText('this was your year.', 64, 375);

  ctx.fillStyle = '#14110e';
  ctx.font = '800 150px Arial';
  ctx.fillText(String(d.stats.orders), 64, 590);
  ctx.fillStyle = '#6c655c';
  ctx.font = '600 24px Arial';
  ctx.fillText('orders delivered to you', 70, 630);

  const stats = [
    { label: 'SPENT WITH ERRANDERS', value: `₦${formatNumber(d.stats.totalSpend)}` },
    { label: 'YOUR HAPPY PLACE', value: d.topVendor?.name || 'Campus' },
    { label: 'YOUR SIGNATURE ORDER', value: d.topItem?.name || 'The usual' },
    { label: 'YOUR PERSONALITY', value: d.personality.title },
  ];
  const cardStats = kind === 'story' ? [stats[0], stats[2]] : stats;
  cardStats.forEach((s, index) => {
    const x = 64 + (index % 2) * 500;
    const y = 760 + Math.floor(index / 2) * 170;
    ctx.fillStyle = '#8a8278';
    ctx.font = '800 13px Arial';
    ctx.fillText(s.label, x, y);
    ctx.fillStyle = '#14110e';
    ctx.font = '700 30px Arial';
    const value = s.value.length > 24 ? `${s.value.slice(0, 23)}…` : s.value;
    ctx.fillText(value, x, y + 42);
  });

  if (kind === 'story') {
    drawCircleImage(vendorImg, 72, 1035, 180, vendorInitials.value);
    ctx.fillStyle = '#8a8278';
    ctx.font = '800 16px Arial';
    ctx.fillText('YOUR HAPPY PLACE', 286, 1090);
    ctx.fillStyle = '#14110e';
    ctx.font = '700 38px Arial';
    ctx.fillText((d.topVendor?.name || 'Campus').slice(0, 25), 286, 1140);
    ctx.fillStyle = '#6c655c';
    ctx.font = 'italic 600 17px Georgia';
    ctx.fillText('At this point, it is a committed relationship.', 286, 1172);

    drawCircleImage(runnerImg, 72, 1265, 150, runnerInitials.value);
    ctx.fillStyle = '#8a8278';
    ctx.font = '800 16px Arial';
    ctx.fillText('YOUR ERRAND NINJA', 252, 1320);
    ctx.fillStyle = '#14110e';
    ctx.font = '700 34px Arial';
    ctx.fillText((d.topRunner?.name || 'Your campus Ninjas').slice(0, 25), 252, 1365);
    ctx.fillStyle = '#6c655c';
    ctx.font = '600 18px Arial';
    ctx.fillText(`${d.topRunner?.deliveries || d.stats.runners} deliveries to you`, 252, 1397);
    ctx.font = 'italic 600 17px Georgia';
    ctx.fillText('Knows your hostel better than Google Maps.', 252, 1428);
  }

  if (kind === 'post') {
    drawSticker('🍽️', 64, 1015, 82, -7);
    drawSticker('🛵', 166, 1030, 70, 6);
    drawSticker('✨', 256, 1010, 62, -3);
    drawStamp('100% YOU', 790, 1035);
  }

  if (kind === 'story') {
    drawSticker('🍽️', 64, 1460, 96, -7);
    drawSticker('🛵', 182, 1475, 84, 7);
    drawSticker('✨', 288, 1450, 76, -4);
    drawStamp(`CERTIFIED ${String(d.personality.title).replace('The ', '').toUpperCase()}`, 72, 1570);
  }

  const footerY = kind === 'story' ? 1695 : 1150;
  ctx.fillStyle = orange;
  ctx.fillRect(64, footerY, 120, 5);
  ctx.fillStyle = '#14110e';
  ctx.font = '700 22px Arial';
  ctx.fillText('erranders.org/wrapped', 64, footerY + 50);
  ctx.fillStyle = '#8a8278';
  ctx.font = '600 17px Arial';
  ctx.fillText('Campus commerce, errands and delivery.', 64, footerY + 82);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
};

const downloadCard = async (kind: 'post' | 'story' = 'post') => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    const blob = await drawCard(kind);
    if (!blob) throw new Error('Could not create card');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `erranders-wrapped-${data.value.year}-${kind}.png`;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch {
    showToast({ title: 'Could not make the card', message: 'Please try again.', toastType: 'error' });
  } finally {
    downloading.value = false;
  }
};

onMounted(async () => {
  document.addEventListener('keydown', onKeydown);
  const shareToken = String(route.query.share || '');
  if (shareToken) {
    await navigateTo(`/wrapped/share/${shareToken}`, { replace: true });
    return;
  }
  if (!isLoggedIn.value) {
    needsLogin.value = true;
    loading.value = false;
    return;
  }
  try {
    const res: any = await wrapped_api.getMine();
    const payload = res?.data?.data ?? res?.data;
    if (payload?.statusCode === 401 || payload?.message === 'Unauthorized') {
      data.value = null;
      needsLogin.value = true;
      return;
    }
    data.value = payload;
    vendorLogoError.value = false;
    runnerAvatarError.value = false;
    if (data.value.topVendor?.logo) new Image().src = data.value.topVendor.logo;
    if (data.value.topRunner?.avatar) new Image().src = data.value.topRunner.avatar;
    if (!data.value) throw new Error('No wrapped data');
  } catch (e: any) {
    const unauthorised = e?.response?.status === 401 || e?.status === 401 || !isLoggedIn.value;
    needsLogin.value = unauthorised;
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
});

useHead({
  title: 'Erranders Wrapped 2026 — Your year on campus',
  meta: [
    { name: 'description', content: 'See your year on Erranders: orders, cravings, favourite vendors, your Errand Ninja and your campus personality — wrapped.' },
    { property: 'og:title', content: 'Erranders Wrapped 2026 — Your year on campus' },
    { property: 'og:description', content: 'Orders, cravings, favourite vendors and the Ninja who knows your hostel. Your year on Erranders, wrapped.' },
    { property: 'og:image', content: 'https://www.erranders.org/og/wrapped.png' },
    { property: 'og:url', content: 'https://www.erranders.org/wrapped' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Erranders Wrapped 2026' },
    { name: 'twitter:description', content: 'Your year on Erranders — orders, cravings, vendors and your Errand Ninja.' },
    { name: 'twitter:image', content: 'https://www.erranders.org/og/wrapped.png' },
  ],
  link: [{ rel: 'canonical', href: 'https://www.erranders.org/wrapped' }],
});
</script>

<style scoped>
.wrapped-page {
  --bg: #fbf8f3;
  --fg: #14110e;
  --muted: #6c655c;
  --line: #e7e2da;
  --accent: #f26a2e;
  position: relative;
  z-index: 1;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  transition: background .35s ease, color .35s ease;
}
.theme-ink { --bg:#14110e; --fg:#fbf8f3; --muted:#b9b0a5; --line:rgba(255,255,255,.16); --accent:#f26a2e; }
.theme-orange { --bg:#f26a2e; --fg:#fff; --muted:#ffe0d2; --line:rgba(255,255,255,.25); --accent:#14110e; }
.theme-cream { --bg:#fbf8f3; --fg:#14110e; --muted:#6c655c; --line:#e7e2da; --accent:#f26a2e; }
.theme-white { --bg:#fff; --fg:#14110e; --muted:#6c655c; --line:#e7e2da; --accent:#f26a2e; }

.wrapped-dots {
  position:absolute; inset:0;
  background-image: radial-gradient(var(--line) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity:.55;
  pointer-events:none;
}
.wrapped-orb { position:absolute; border-radius:999px; filter:blur(4px); pointer-events:none; opacity:.5; }
.wrapped-orb-a { width:min(58vw,560px); height:min(58vw,560px); right:-18%; top:-18%; background:radial-gradient(circle,var(--accent),transparent 68%); opacity:.22; }
.wrapped-orb-b { width:min(48vw,460px); height:min(48vw,460px); left:-20%; bottom:-20%; background:radial-gradient(circle,var(--accent),transparent 70%); opacity:.14; }

.wrapped-head {
  position:relative; z-index:2;
  display:flex; align-items:center; justify-content:space-between;
  gap:16px;
  width:100%; max-width:980px; margin:0 auto;
  padding:20px 20px 0;
}
.wrapped-logo img { height:34px; width:auto; display:block; }
.wrapped-head-meta { display:flex; align-items:center; gap:8px; font-size:10px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); }
.wrapped-year { color:var(--accent); }
.wrapped-close {
  display:grid; place-items:center;
  width:34px; height:34px; border-radius:999px;
  border:1px solid var(--line); color:var(--fg);
  background:transparent; text-decoration:none;
}
.wrapped-close:hover { background:var(--accent); color:#fff; border-color:var(--accent); }

.wrapped-progress { position:relative; z-index:2; display:flex; gap:4px; width:100%; max-width:720px; margin:18px auto 0; padding:0 20px; }
.wrapped-progress-seg { flex:1; height:3px; border:0; border-radius:999px; background:var(--line); cursor:pointer; padding:0; transition:background .25s ease; }
.wrapped-progress-seg.done { background:var(--accent); opacity:.55; }
.wrapped-progress-seg.active { background:var(--accent); opacity:1; }

.wrapped-stage {
  position:relative; z-index:2;
  flex:1;
  display:flex; flex-direction:column; justify-content:center;
  width:100%; max-width:780px;
  margin:0 auto;
  padding:34px 26px 24px;
  min-height:0;
  overflow-y:auto;
  scrollbar-width:none;
  touch-action: pan-y;
}
.wrapped-simple { align-items:flex-start; }
.wrapped-slide { width:100%; animation:wrapped-in .42s cubic-bezier(.16,1,.3,1) both; }
@keyframes wrapped-in { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }

.wrapped-kicker { margin:0 0 12px; font-size:10px; font-weight:800; letter-spacing:.13em; text-transform:uppercase; color:var(--accent); }
.wrapped-title { margin:0; font-family:Georgia,serif; font-size:clamp(46px,12vw,88px); font-weight:500; line-height:.96; letter-spacing:-.045em; }
.wrapped-title em, .wrapped-lead em, .wrapped-final-title em { color:var(--accent); font-style:italic; }
.wrapped-lead { margin:0 0 20px; font-family:Georgia,serif; font-size:clamp(34px,8vw,62px); font-weight:500; line-height:1; letter-spacing:-.04em; }
.wrapped-lede { max-width:560px; margin:18px 0 0; font-size:14px; line-height:1.65; color:var(--muted); }
.wrapped-hero-number { margin-top:16px; font-size:clamp(86px,24vw,170px); font-weight:800; line-height:.8; letter-spacing:-.075em; color:var(--accent); }
.wrapped-money { font-size:clamp(56px,15vw,112px); letter-spacing:-.06em; }
.wrapped-caption { margin-top:16px; max-width:480px; font-size:15px; line-height:1.5; font-weight:700; }
.wrapped-side-note { margin-top:18px; max-width:460px; font-size:12px; line-height:1.6; color:var(--muted); }
.wrapped-chips { display:flex; flex-wrap:wrap; gap:7px; margin-top:18px; }
.wrapped-chips span { border:1px solid var(--line); border-radius:999px; padding:7px 11px; font-size:10px; font-weight:800; color:var(--fg); }
.wrapped-big-name { margin-top:10px; font-family:Georgia,serif; font-size:clamp(44px,12vw,92px); line-height:.95; letter-spacing:-.04em; color:var(--accent); word-break:break-word; }

.wrapped-rhythm { display:grid; gap:10px; margin-top:22px; }
.wrapped-rhythm > div { display:grid; grid-template-columns:1fr auto; align-items:baseline; gap:6px 12px; padding:12px 0; border-top:1px solid var(--line); }
.wrapped-rhythm-label { font-size:10px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); }
.wrapped-rhythm strong { grid-row:span 2; font-family:Georgia,serif; font-size:25px; font-weight:500; color:var(--fg); text-align:right; }
.wrapped-rhythm small { font-size:10px; color:var(--muted); }

.wrapped-personality-mark { margin:14px 0 12px; font-size:54px; line-height:1; color:var(--accent); }
.wrapped-personality-title { margin:0 0 14px; font-family:Georgia,serif; font-size:clamp(42px,11vw,78px); font-weight:500; line-height:.98; letter-spacing:-.045em; color:var(--fg); }
.wrapped-final-title { margin:0; font-family:Georgia,serif; font-size:clamp(50px,13vw,96px); font-weight:500; line-height:.92; letter-spacing:-.05em; }
.wrapped-final-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-top:24px; }
.wrapped-final-stats div { border-top:1px solid var(--line); padding-top:10px; }
.wrapped-final-stats strong { display:block; font-size:28px; font-weight:800; letter-spacing:-.04em; color:var(--accent); }
.wrapped-final-stats span { font-size:9px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); }
.wrapped-final-actions { display:flex; flex-wrap:wrap; gap:9px; margin-top:24px; }

.wrapped-primary, .wrapped-secondary {
  display:inline-flex; align-items:center; justify-content:center; gap:7px;
  border-radius:12px; padding:13px 17px;
  font-size:12px; font-weight:800; cursor:pointer; text-decoration:none;
  transition:transform .15s ease, background .15s ease;
}
.wrapped-primary { background:var(--accent); color:#fff; border:1px solid var(--accent); }
.wrapped-primary:hover { transform:translateY(-1px); }
.wrapped-slide > .wrapped-primary { margin-top:18px; }
.wrapped-secondary { background:transparent; color:var(--fg); border:1px solid var(--line); }
.wrapped-secondary:hover { border-color:var(--accent); color:var(--accent); }
.wrapped-secondary:disabled { opacity:.5; cursor:wait; }
.wrapped-hint { margin-top:16px; font-size:10px; font-weight:700; letter-spacing:.08em; color:var(--muted); }
.wrapped-account { margin-top:14px; font-size:11px; font-weight:800; color:var(--accent); }
.wrapped-simple > .wrapped-secondary { margin-top:9px; }

.wrapped-controls { position:relative; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:14px; width:100%; max-width:780px; margin:0 auto; padding:12px 26px max(18px, env(safe-area-inset-bottom)); }
.wrapped-nav { display:grid; place-items:center; width:38px; height:38px; border-radius:999px; border:1px solid var(--line); background:transparent; color:var(--fg); cursor:pointer; }
.wrapped-nav:disabled { opacity:.25; cursor:default; }
.wrapped-dots-mini { display:flex; gap:5px; }
.wrapped-dots-mini span { width:5px; height:5px; border-radius:999px; background:var(--line); }
.wrapped-dots-mini span.active { width:18px; background:var(--accent); }

.wrapped-loading { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; color:var(--muted); font-size:12px; font-weight:700; }
.wrapped-loader { width:30px; height:30px; border:2px solid var(--line); border-top-color:var(--accent); border-radius:50%; animation:spin 1s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }

.wrapped-slide-enter-active, .wrapped-slide-leave-active { transition:opacity .25s ease, transform .25s ease; }
.wrapped-slide-enter-from { opacity:0; transform:translateX(18px); }
.wrapped-slide-leave-to { opacity:0; transform:translateX(-18px); }


/* ── Fun visual layers ─────────────────────────────────────────── */
.wrapped-emoji-row { display:flex; align-items:center; gap:10px; margin-top:18px; font-size:26px; line-height:1; }
.wrapped-emoji-row span { font-size:20px; opacity:.8; }
.wrapped-emoji-row.small { font-size:18px; margin-top:14px; }

.wrapped-receipt { width:100%; max-width:340px; margin-top:18px; padding:13px 15px; border:1px dashed rgba(255,255,255,.35); border-radius:10px; background:rgba(255,255,255,.05); color:inherit; transform:rotate(-1.2deg); }
.wrapped-receipt .receipt-head { margin:0 0 9px; font-size:9px; font-weight:900; letter-spacing:.14em; opacity:.7; }
.wrapped-receipt > div { display:flex; justify-content:space-between; gap:12px; padding:4px 0; border-top:1px dotted rgba(255,255,255,.18); font-size:11px; }
.wrapped-receipt strong { font-size:14px; }
.wrapped-receipt .receipt-foot { margin:8px 0 0; font-size:9px; opacity:.6; line-height:1.4; }
.theme-cream .wrapped-receipt, .theme-white .wrapped-receipt { border-color:#d8cfc4; background:#fff; color:#14110e; }
.theme-cream .wrapped-receipt > div, .theme-white .wrapped-receipt > div { border-top-color:#e7e2da; }

.wrapped-vendor-head { display:flex; align-items:flex-start; gap:16px; margin-top:4px; }
.wrapped-vendor-head > div:last-child { min-width:0; }
.wrapped-vendor-logo { width:88px; height:88px; flex:none; border-radius:22px; overflow:hidden; background:#fff; border:1px solid rgba(20,17,14,.08); box-shadow:0 12px 26px -18px rgba(0,0,0,.45); display:grid; place-items:center; transform:rotate(-3deg); }
.wrapped-vendor-logo { position:relative; }
.wrapped-vendor-logo img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
.wrapped-vendor-logo span { font-size:26px; font-weight:900; color:#14110e; letter-spacing:-.04em; }
.wrapped-vendor-head .wrapped-lead { margin-bottom:0; }
.wrapped-vendor-head .wrapped-big-name { margin-top:4px; }
.wrapped-item-lockup { display:flex; align-items:center; gap:14px; margin-top:10px; }
.wrapped-item-emoji { display:grid; place-items:center; width:70px; height:70px; border-radius:22px; background:#fff; font-size:34px; box-shadow:0 12px 26px -18px rgba(0,0,0,.35); transform:rotate(-5deg); flex:none; }
.wrapped-tag { display:inline-flex; align-items:center; gap:7px; margin-top:18px; padding:7px 11px; border:1px solid var(--line); border-radius:999px; font-size:9px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; transform:rotate(-2deg); }
.wrapped-tag span { color:var(--accent); }
.wrapped-tag.alt { background:var(--fg); color:var(--bg); border-color:var(--fg); transform:rotate(2deg); }
.wrapped-tag.alt span { color:var(--accent); }

.wrapped-ninja-card { display:flex; align-items:center; gap:13px; margin-top:18px; padding:14px; border:1px solid var(--line); border-radius:18px; background:var(--bg); color:var(--fg); box-shadow:0 18px 40px -30px rgba(0,0,0,.4); }
.wrapped-runner-avatar { width:66px; height:66px; flex:none; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:#fff1e8; color:#b84416; font-size:20px; font-weight:900; border:2px solid #fff; box-shadow:0 8px 18px -12px rgba(0,0,0,.4); }
.wrapped-runner-avatar { position:relative; }
.wrapped-runner-avatar img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
.ninja-kicker { margin:0 0 2px; font-size:8px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); }
.wrapped-ninja-card strong { display:block; font-size:18px; font-weight:900; letter-spacing:-.02em; }
.ninja-sub { margin:2px 0 0; font-size:10px; line-height:1.4; color:var(--muted); }
.ninja-badge { margin-left:auto; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; background:var(--accent); color:#fff; font-size:15px; flex:none; }

.wrapped-starter-grid { display:grid; grid-template-columns:1fr 1fr; gap:9px; margin-top:18px; }
.starter-card { min-width:0; padding:12px; border:1px solid var(--line); border-radius:16px; background:rgba(255,255,255,.35); }
.theme-ink .starter-card, .theme-orange .starter-card { background:rgba(255,255,255,.07); }
.starter-card > span { display:block; margin-top:8px; font-size:8px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); }
.starter-card > strong { display:block; margin-top:2px; font-size:12px; line-height:1.2; font-weight:800; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
.starter-logo, .starter-avatar, .starter-emoji { width:36px; height:36px; border-radius:11px; display:grid; place-items:center; overflow:hidden; background:#fff; color:#14110e; font-size:18px; font-weight:900; }
.starter-avatar { border-radius:50%; }
.starter-logo, .starter-avatar { position:relative; }
.starter-logo img, .starter-avatar img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
.starter-emoji { background:#fff1e8; }

.wrapped-socials { display:flex; flex-wrap:wrap; gap:7px; margin-top:12px; }
.wrapped-social { border:1px solid var(--line); border-radius:999px; padding:7px 11px; font-size:9px; font-weight:800; color:var(--fg); text-decoration:none; }
.wrapped-social:hover { border-color:var(--accent); color:var(--accent); }


/* ── No-orders state ─────────────────────────────────────────────── */
.wrapped-empty { max-width:1000px; align-items:stretch; justify-content:center; overflow-y:auto; }
.empty-grid { display:grid; gap:32px; width:100%; align-items:center; }
.empty-copy { min-width:0; }
.empty-title { margin:0; font-family:Georgia,serif; font-size:clamp(44px,8vw,76px); font-weight:500; line-height:.95; letter-spacing:-.05em; }
.empty-title em { color:var(--accent); font-style:italic; }
.empty-copy .wrapped-lede { max-width:470px; margin-top:20px; }
.empty-account { display:inline-flex; align-items:center; gap:8px; margin-top:18px; padding:6px 10px 6px 6px; border:1px solid var(--line); border-radius:999px; font-size:10px; font-weight:700; color:var(--muted); }
.empty-account strong { color:var(--fg); }
.empty-avatar { width:24px; height:24px; display:grid; place-items:center; border-radius:50%; background:var(--fg); color:var(--bg); font-size:10px; font-weight:900; }
.empty-actions { display:flex; flex-wrap:wrap; align-items:center; gap:9px; margin-top:24px; }
.empty-actions .wrapped-secondary { text-decoration:none; }
.empty-art { display:flex; justify-content:center; align-items:center; }
.empty-card { position:relative; width:min(100%,300px); min-height:350px; padding:20px; border-radius:22px; background:#fff; border:1px solid var(--line); box-shadow:0 28px 55px -32px rgba(20,17,14,.35); transform:rotate(2.5deg); overflow:hidden; }
.empty-card::before { content:''; position:absolute; top:-12px; left:50%; width:82px; height:24px; transform:translateX(-50%) rotate(-3deg); background:rgba(242,106,46,.16); border-radius:2px; }
.empty-card-top { display:flex; justify-content:space-between; gap:8px; font-size:8px; font-weight:900; letter-spacing:.15em; color:var(--muted); }
.empty-card-rule { margin:15px 0 20px; border-top:1px dashed var(--line); }
.empty-card-question { margin:0; font-family:Georgia,serif; font-size:108px; line-height:.75; font-weight:500; color:var(--accent); letter-spacing:-.08em; }
.empty-card-label { margin:14px 0 0; font-size:15px; line-height:1.05; font-weight:900; letter-spacing:.04em; color:var(--fg); }
.empty-card-lines { display:grid; gap:7px; margin-top:22px; }
.empty-card-lines span { display:block; height:6px; border-radius:99px; background:var(--line); }
.empty-card-lines span:nth-child(1) { width:92%; }
.empty-card-lines span:nth-child(2) { width:64%; }
.empty-card-lines span:nth-child(3) { width:78%; }
.empty-sticker { position:absolute; display:grid; place-items:center; width:44px; height:44px; border-radius:13px; background:#fff; box-shadow:0 9px 20px -12px rgba(20,17,14,.45); font-size:22px; }
.empty-sticker-one { right:18px; top:92px; transform:rotate(8deg); }
.empty-sticker-two { right:74px; bottom:70px; transform:rotate(-7deg); }
.empty-sticker-three { right:22px; bottom:26px; width:35px; height:35px; font-size:17px; transform:rotate(5deg); background:#fff1e8; }
.empty-stamp { position:absolute; left:20px; bottom:24px; padding:6px 9px; border:1px solid var(--accent); border-radius:5px; color:var(--accent); font-size:7px; font-weight:900; letter-spacing:.15em; transform:rotate(-4deg); }
.empty-steps { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; width:100%; margin-top:34px; padding-top:18px; border-top:1px solid var(--line); }
.empty-steps > div { min-width:0; }
.empty-steps span { display:block; margin-bottom:7px; font-size:9px; font-weight:900; letter-spacing:.1em; color:var(--accent); }
.empty-steps strong { display:block; font-size:12px; font-weight:900; }
.empty-steps p { margin:3px 0 0; font-size:10px; line-height:1.4; color:var(--muted); }

@media (min-width: 700px) {
  .empty-grid { grid-template-columns:1.1fr .9fr; gap:56px; }
  .empty-card { width:310px; min-height:390px; padding:24px; }
}

@media (max-width: 380px) {
  .empty-steps { grid-template-columns:1fr; gap:12px; }
  .empty-art { margin-top:4px; }
}

@media (min-width: 700px) {
  .wrapped-stage { padding:44px 40px 30px; }
  .wrapped-head { padding:28px 30px 0; }
  .wrapped-progress { margin-top:24px; }
  .wrapped-controls { padding-bottom:24px; }
}
</style>
