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
      <main class="wrapped-stage wrapped-simple">
        <p class="wrapped-kicker">Erranders Wrapped · {{ data?.year || 2026 }}</p>
        <h1>Your Wrapped is<br /><em>still being written.</em></h1>
        <p class="wrapped-lede">You haven’t placed a completed order this year yet. Your first Erranders moment is one tap away.</p>
        <NuxtLink to="/vendors" class="wrapped-primary">Explore your campus</NuxtLink>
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
              <p class="wrapped-side-note">Every one of those was a small thing you didn’t have to do yourself.</p>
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
              <p class="wrapped-side-note">Food, essentials, errands — and the occasional treat. No regrets.</p>
            </template>

            <!-- 3 · Top vendor -->
            <template v-else-if="current === 3">
              <p class="wrapped-kicker">Your happy place</p>
              <h2 class="wrapped-lead">You kept going<br /><em>back to</em></h2>
              <div class="wrapped-big-name">{{ data.topVendor?.name || 'Campus' }}</div>
              <p class="wrapped-caption">
                {{ data.topVendor?.count || 0 }} order{{ (data.topVendor?.count || 0) === 1 ? '' : 's' }} this year.
                <span v-if="data.topCategory && data.topCategory.toLowerCase() !== 'campus'">Your campus craving was {{ data.topCategory.toLowerCase() }}.</span>
              </p>
              <p class="wrapped-side-note">Some places just get you.</p>
            </template>

            <!-- 4 · Top item -->
            <template v-else-if="current === 4">
              <p class="wrapped-kicker">The one you kept coming back to</p>
              <h2 class="wrapped-lead">Your signature<br /><em>order.</em></h2>
              <div class="wrapped-big-name">{{ data.topItem?.name || 'The usual' }}</div>
              <p class="wrapped-caption">{{ data.topItem?.count || 0 }} time{{ (data.topItem?.count || 0) === 1 ? '' : 's' }} in {{ data.year }}. Reliable, comforting, yours.</p>
              <p class="wrapped-side-note">If it works, it works.</p>
            </template>

            <!-- 5 · Rhythm -->
            <template v-else-if="current === 5">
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

            <!-- 6 · Personality -->
            <template v-else-if="current === 6">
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

            <!-- 7 · Final -->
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
                <button type="button" class="wrapped-secondary" :disabled="downloading" @click="downloadCard">
                  <Download class="h-4 w-4" />
                  {{ downloading ? 'Making card…' : 'Download card' }}
                </button>
              </div>
              <p class="wrapped-hint">erranders.org/wrapped</p>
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
import { computed, onMounted, onUnmounted, ref } from 'vue';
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

const slideCount = computed(() => (data.value?.hasData ? 8 : 1));
const firstName = computed(() => {
  const raw = String(data.value?.profile?.firstName || user.value?.firstName || 'there').trim();
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : 'there';
});
const theme = computed(() => {
  if (needsLogin.value || !data.value?.hasData) return 'cream';
  return ['ink', 'orange', 'cream', 'white', 'ink', 'orange', 'cream', 'ink'][current.value] || 'ink';
});
const isDark = computed(() => theme.value === 'ink' || theme.value === 'orange');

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

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowRight') next();
  if (event.key === 'ArrowLeft') prev();
  if (event.key === 'Escape') navigateTo(isLoggedIn.value ? '/dashboard' : '/');
};

const shareWrapped = async () => {
  const text = `My ${data.value.year} on Erranders: ${data.value.stats.orders} orders, ${data.value.personality.title}. See yours at erranders.org/wrapped`;
  try {
    if (navigator.share) {
      await navigator.share({ title: `My Erranders Wrapped ${data.value.year}`, text, url: 'https://www.erranders.org/wrapped' });
      return;
    }
    await navigator.clipboard.writeText(`${text}\nhttps://www.erranders.org/wrapped`);
    showToast({ title: 'Link copied', message: 'Your Wrapped link is ready to share.', toastType: 'success' });
  } catch {
    // Cancelled share is not an error.
  }
};

const drawCard = async (): Promise<Blob | null> => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const d = data.value;
  const W = canvas.width;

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
  ctx.fillStyle = orange;
  ctx.fillRect(64, 76, 54, 54);
  ctx.fillStyle = '#fff';
  ctx.font = '800 30px Arial';
  ctx.fillText('E', 82, 113);

  ctx.fillStyle = '#14110e';
  ctx.font = '800 20px Arial';
  ctx.letterSpacing = '4px';
  ctx.fillText('ERRANDERS WRAPPED', 140, 110);

  ctx.fillStyle = '#8a8278';
  ctx.font = '600 18px Arial';
  ctx.fillText(String(d.year), 140, 138);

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
  stats.forEach((s, index) => {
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

  ctx.fillStyle = orange;
  ctx.fillRect(64, 1150, 120, 5);
  ctx.fillStyle = '#14110e';
  ctx.font = '700 22px Arial';
  ctx.fillText('erranders.org/wrapped', 64, 1200);
  ctx.fillStyle = '#8a8278';
  ctx.font = '600 17px Arial';
  ctx.fillText('Campus commerce, errands and delivery.', 64, 1232);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
};

const downloadCard = async () => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    const blob = await drawCard();
    if (!blob) throw new Error('Could not create card');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `erranders-wrapped-${data.value.year}.png`;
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
  try {
    const res: any = await wrapped_api.getMine();
    data.value = res?.data?.data ?? res?.data;
    if (!data.value) throw new Error('No wrapped data');
  } catch (e: any) {
    if (e?.response?.status === 401) needsLogin.value = true;
    else {
      needsLogin.value = !isLoggedIn.value;
    }
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
});

useHead({
  title: 'Erranders Wrapped 2026',
  meta: [
    { name: 'description', content: 'Your year on Erranders, wrapped.' },
    { name: 'robots', content: 'noindex' },
  ],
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
.wrapped-secondary { background:transparent; color:var(--fg); border:1px solid var(--line); }
.wrapped-secondary:hover { border-color:var(--accent); color:var(--accent); }
.wrapped-secondary:disabled { opacity:.5; cursor:wait; }
.wrapped-hint { margin-top:16px; font-size:10px; font-weight:700; letter-spacing:.08em; color:var(--muted); }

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

@media (min-width: 700px) {
  .wrapped-stage { padding:44px 40px 30px; }
  .wrapped-head { padding:28px 30px 0; }
  .wrapped-progress { margin-top:24px; }
  .wrapped-controls { padding-bottom:24px; }
}
</style>
