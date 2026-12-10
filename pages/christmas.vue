<template>
  <div class="xmas-page">
    <LandingNavbar />

    <main>
      <!-- Hero -->
      <section class="hero">
        <div class="hero-pattern" aria-hidden="true" />


        <div class="hero-inner">
          <div class="hero-copy">
            <p class="eyebrow">
              <Snowflake class="h-3.5 w-3.5" aria-hidden="true" />
              Erranders Christmas · December 2026
            </p>

            <h1>
              Make December<br />
              <span>feel like Christmas.</span>
            </h1>

            <p class="hero-sub">
              Food runs, last-minute gifts and the errands nobody has time for — delivered
              across campus, while you enjoy the season.
            </p>

            <div class="hero-actions">
              <NuxtLink to="/vendors" class="btn-gold">
                Order food
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </NuxtLink>
              <NuxtLink to="/errands/custom" class="btn-ghost">
                Send an errand
              </NuxtLink>
            </div>

            <div class="countdown">
              <div class="countdown-number">{{ countdownValue }}</div>
              <div class="countdown-copy">
                <strong>{{ countdownLabel }}</strong>
                <span>Holiday service hours may vary — check vendor availability.</span>
              </div>
            </div>

            <div class="trust">
              <span><ShieldCheck class="h-3.5 w-3.5" /> Live order tracking</span>
              <span class="dot" aria-hidden="true" />
              <span><MapPin class="h-3.5 w-3.5" /> Campus-wide delivery</span>
              <span class="dot" aria-hidden="true" />
              <span><Sparkles class="h-3.5 w-3.5" /> Wallet or card</span>
            </div>
          </div>

          <div class="hero-art" aria-hidden="true">
            <div class="sparkle sparkle-one">✦</div>
            <div class="sparkle sparkle-two">✧</div>
            <div class="sparkle sparkle-three">✦</div>

            <div class="gift">
              <div class="gift-shadow" />
              <div class="gift-box" />
              <div class="gift-lid" />
              <div class="gift-ribbon-v" />
              <div class="gift-ribbon-h" />
              <div class="gift-bow gift-bow-left" />
              <div class="gift-bow gift-bow-right" />
              <div class="gift-tag">25</div>
            </div>

            <div class="hero-badge">
              <Snowflake class="h-4 w-4" />
              <span>Christmas on campus</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Three ways -->
      <section class="ways">
        <div class="section-head">
          <p class="section-kicker">Three ways to Christmas</p>
          <h2>One page. The whole holiday sorted.</h2>
          <p>Whether it is jollof for the hostel, a gift across campus or a last-minute run, someone is already going that way.</p>
        </div>

        <div class="way-grid">
          <NuxtLink to="/vendors" class="way-card">
            <span class="way-icon is-orange"><UtensilsCrossed class="h-5 w-5" aria-hidden="true" /></span>
            <h3>Christmas food</h3>
            <p>Order from campus kitchens and have it delivered hot to your block.</p>
            <span class="way-link">Browse kitchens <ArrowRight class="h-3.5 w-3.5" /></span>
          </NuxtLink>

          <NuxtLink to="/errands/custom" class="way-card">
            <span class="way-icon is-gold"><Gift class="h-5 w-5" aria-hidden="true" /></span>
            <h3>Last-minute gifts</h3>
            <p>Send a rider to pick up, wrap and deliver a gift anywhere on campus.</p>
            <span class="way-link">Run an errand <ArrowRight class="h-3.5 w-3.5" /></span>
          </NuxtLink>

          <NuxtLink to="/dashboard/group-orders" class="way-card">
            <span class="way-icon is-green"><Users class="h-5 w-5" aria-hidden="true" /></span>
            <h3>Christmas together</h3>
            <p>Start a group order, invite friends and split the delivery fee.</p>
            <span class="way-link">Start a group <ArrowRight class="h-3.5 w-3.5" /></span>
          </NuxtLink>
        </div>
      </section>

      <!-- Referral -->
      <section class="refer">
        <div class="refer-inner">
          <div class="refer-copy">
            <p class="section-kicker light">Share the love · 14–23 December</p>
            <h2>Bring a friend.<br /><span>Both of you win.</span></h2>
            <p class="refer-window">
              <span class="window-dot" aria-hidden="true" />
              {{ campaignPhase === 'live' ? 'Live now — 14 to 23 December' : campaignPhase === 'upcoming' ? 'Rewards open 14 December' : 'This year’s referral campaign has closed' }}
            </p>
            <p>
              Invite someone to Erranders this Christmas. New students get ₦1,000 wallet credit,
              and you get ₦500 once their first delivered order passes ₦2,000.
            </p>

            <div class="refer-rewards">
              <div class="refer-reward">
                <strong>₦1,000</strong>
                <span>for your friend</span>
              </div>
              <div class="refer-reward-line" aria-hidden="true" />
              <div class="refer-reward">
                <strong>₦500</strong>
                <span>for you</span>
              </div>
            </div>
            <p class="refer-cap">
              <span class="cap-dot" aria-hidden="true" />
              33 referral places · ₦50,000 campaign budget
            </p>
            <div class="refer-share">
              <button type="button" class="btn-gold" @click="shareReferral">
                <Share2 class="h-4 w-4" aria-hidden="true" />
                Share my invite
              </button>
              <button type="button" class="btn-ghost" @click="shareWhatsApp">
                <MessageCircle class="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </button>
            </div>
            <p v-if="!user" class="refer-note">
              <NuxtLink to="/auth/register">Create an account</NuxtLink> to get your personal code.
            </p>
          </div>

          <div class="invite-card">
            <div class="invite-top">
              <span class="invite-tag">Your Christmas invite</span>
              <Gift class="h-4 w-4 text-[#f26a2e]" aria-hidden="true" />
            </div>
            <p class="invite-code">{{ referralCode || 'ERR-……' }}</p>
            <p class="invite-hint">
              {{ referralCode ? 'Tap copy and send it to a friend on campus.' : 'Sign in to see your personal code.' }}
            </p>
            <button type="button" class="invite-copy" :disabled="!referralCode" @click="copyCode">
              <Copy class="h-3.5 w-3.5" aria-hidden="true" />
              {{ copied ? 'Copied' : 'Copy code' }}
            </button>
            <div class="invite-stamp">Merry Christmas · Erranders</div>
          </div>
        </div>
      </section>

      <!-- Hours -->
      <section class="hours">
        <div class="hours-card">
          <span class="hours-icon"><Clock class="h-5 w-5" aria-hidden="true" /></span>
          <div>
            <h2>Holiday service hours</h2>
            <p>
              Some campus kitchens and stores close over Christmas. Vendor availability and
              delivery hours may change between 24 and 26 December — you will always see what
              is open before you pay.
            </p>
          </div>
        </div>
      </section>

      <!-- Closing -->
      <section class="closing">
        <p class="section-kicker">Before the year closes</p>
        <h2>This Christmas, let someone else<br class="hidden sm:block" /> run the errand.</h2>
        <div class="closing-actions">
          <NuxtLink to="/vendors" class="btn-gold">Order now <ArrowRight class="h-4 w-4" /></NuxtLink>
          <NuxtLink to="/errands/custom" class="btn-ghost">Send a custom errand</NuxtLink>
        </div>
        <p class="closing-note">Erranders · Campus errands, delivered.</p>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  ArrowRight,
  Clock,
  Copy,
  Gift,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Snowflake,
  Sparkles,
  UtensilsCrossed,
  Users,
} from 'lucide-vue-next';
import LandingNavbar from '@/components/LandingNavbar.vue';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';

definePageMeta({ layout: false });
useHead({
  title: 'Christmas on Erranders — food, gifts and errands across campus',
  meta: [
    { name: 'description', content: 'Make December feel like Christmas. Order food, send a last-minute gift or run an errand across campus with Erranders.' },
    { property: 'og:title', content: 'Christmas on Erranders' },
    { property: 'og:description', content: 'Food, gifts and errands across campus — so you can enjoy the season.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://www.erranders.org/christmas' },
    { property: 'og:image', content: 'https://www.erranders.org/img/christmas-og.png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Christmas on Erranders' },
    { name: 'twitter:description', content: 'Food, gifts and errands across campus — so you can enjoy the season.' },
    { name: 'twitter:image', content: 'https://www.erranders.org/img/christmas-og.png' },
  ],
});

const { user } = useUser();
const { showToast } = useCustomToast();
const today = ref<Date | null>(null);
const copied = ref(false);

const referralCode = computed(() => (user.value as any)?.referralCode || '');
const referralLink = computed(() => {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.erranders.org';
  return referralCode.value
    ? `${base}/auth/register?ref=${encodeURIComponent(referralCode.value)}`
    : `${base}/christmas`;
});

const campaignPhase = computed<'upcoming' | 'live' | 'ended'>(() => {
  const now = today.value;
  if (!now) return 'upcoming';
  const start = new Date(2026, 11, 14, 0, 0, 0);
  const end = new Date(2026, 11, 23, 23, 59, 59);
  if (now < start) return 'upcoming';
  if (now > end) return 'ended';
  return 'live';
});

const countdownValue = computed(() => {
  const now = today.value;
  if (!now) return '—';
  const christmas = new Date(now.getFullYear(), 11, 25);
  const days = Math.max(0, Math.ceil((christmas.getTime() - now.getTime()) / 86400000));
  return String(days);
});
const countdownLabel = computed(() => {
  const days = Number(countdownValue.value);
  if (!Number.isFinite(days)) return 'days to Christmas';
  return days === 0 ? 'Merry Christmas!' : `day${days === 1 ? '' : 's'} to Christmas`;
});

const flakes = Array.from({ length: 22 }, (_, index) => ({
  left: (index * 47) % 100,
  size: 3 + (index % 4),
  opacity: 0.18 + (index % 4) * 0.12,
  delay: (index * 1.9) % 12,
  duration: 12 + (index % 6) * 2,
}));

const shareReferral = async () => {
  if (!referralCode.value) {
    showToast({ title: 'Sign in first', message: 'Create an account to get your personal invite.', toastType: 'error' });
    return;
  }
  const text = `Christmas on Erranders 🎄 Use my invite ${referralCode.value} and get rewarded on your first order.`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Christmas on Erranders', text, url: referralLink.value });
      return;
    }
    await navigator.clipboard.writeText(`${text} ${referralLink.value}`);
    showToast({ title: 'Invite copied', message: 'Send it to a friend on campus.', toastType: 'success' });
  } catch {
    /* cancelled */
  }
};

const shareWhatsApp = () => {
  const text = referralCode.value
    ? `Christmas on Erranders 🎄 Use my invite ${referralCode.value}: ${referralLink.value}`
    : `Christmas on Erranders 🎄 Food, gifts and errands across campus: ${referralLink.value}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};

const copyCode = async () => {
  if (!referralCode.value) return;
  try {
    await navigator.clipboard.writeText(referralCode.value);
    copied.value = true;
    showToast({ title: 'Code copied', message: referralCode.value, toastType: 'success' });
    setTimeout(() => (copied.value = false), 1800);
  } catch {
    showToast({ title: 'Could not copy', message: 'Select the code and copy it manually.', toastType: 'error' });
  }
};

onMounted(() => {
  today.value = new Date();
});
</script>

<style scoped>
.xmas-page {
  min-height: 100vh;
  background: #fbf8f1;
  color: #13251d;
}

/* The landing shell sets a sans family on every heading; this page is editorial. */
.xmas-page .hero h1,
.xmas-page .section-head h2,
.xmas-page .refer-copy h2,
.xmas-page .closing h2 {
  font-family: Georgia, 'Times New Roman', serif !important;
}

.xmas-page .hero h1 span,
.xmas-page .refer-copy h2 span {
  font-family: inherit !important;
}

/* ─── Hero ─── */
.hero {
  position: relative;
  overflow: hidden;
  padding: 128px 24px 82px;
  background:
    radial-gradient(circle at 82% 12%, rgba(242, 106, 46, 0.18), transparent 34%),
    radial-gradient(circle at 4% 100%, rgba(242, 106, 46, 0.16), transparent 38%),
    linear-gradient(130deg, #061f18 0%, #0e3b2a 48%, #061f18 100%);
  color: #fff;
}

.hero-pattern {
  position: absolute;
  inset: 0;
  opacity: 0.22;
  background-image: radial-gradient(rgba(242, 106, 46, 0.55) 1px, transparent 1px);
  background-size: 26px 26px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 88%);
}

.snow {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.snow span {
  position: absolute;
  top: -10px;
  border-radius: 999px;
  background: #fff;
  animation-name: snow-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes snow-fall {
  to {
    transform: translate3d(24px, 760px, 0);
  }
}

.hero-inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
  align-items: center;
  gap: 48px;
  max-width: 1180px;
  margin: 0 auto;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 14px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #f26a2e;
}

.hero h1 {
  margin: 0;
  font-family: 'DM Serif Display', Georgia, 'Times New Roman', serif;
  font-size: clamp(42px, 6.4vw, 78px);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.02;
  color: #fff;
}

.hero h1 span {
  color: #f26a2e;
  font-style: italic;
}

.hero-sub {
  max-width: 46ch;
  margin: 18px 0 0;
  font-size: 15px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.7);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

.btn-gold,
.btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 19px;
  border: 0;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

.btn-gold {
  background: #f26a2e;
  color: #08251b;
  box-shadow: 0 10px 28px rgba(242, 106, 46, 0.16);
}

.btn-gold:hover {
  background: #f57c45;
  transform: translateY(-1px);
}

.btn-ghost {
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
}

.btn-ghost:hover {
  border-color: rgba(242, 106, 46, 0.55);
  color: #f26a2e;
}

.countdown {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 30px;
  padding: 12px 14px;
  max-width: 400px;
  border: 1px solid rgba(242, 106, 46, 0.22);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
}

.countdown-number {
  min-width: 44px;
  font-size: 34px;
  font-weight: 800;
  line-height: 1;
  color: #f26a2e;
  font-variant-numeric: tabular-nums;
}

.countdown-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.countdown-copy strong {
  font-size: 12.5px;
  font-weight: 800;
}

.countdown-copy span {
  font-size: 10px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.52);
}

.trust {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  margin-top: 22px;
  font-size: 10.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
}

.trust span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.trust .dot {
  width: 3px;
  height: 3px;
  border-radius: 999px;
  background: rgba(242, 106, 46, 0.7);
}

/* ─── Gift art ─── */
.hero-art {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 340px;
}

.sparkle {
  position: absolute;
  color: #f26a2e;
  font-size: 22px;
  opacity: 0.6;
  animation: twinkle 3.6s ease-in-out infinite;
}

.sparkle-one { top: 8%; left: 10%; animation-delay: 0.2s; }
.sparkle-two { top: 22%; right: 12%; font-size: 30px; animation-delay: 1.1s; }
.sparkle-three { bottom: 14%; left: 22%; font-size: 17px; animation-delay: 2s; }

@keyframes twinkle {
  0%, 100% { opacity: 0.35; transform: scale(0.95); }
  50% { opacity: 0.9; transform: scale(1.08); }
}

.gift {
  position: relative;
  width: 230px;
  height: 250px;
  transform: rotate(-3deg);
}

.gift-shadow {
  position: absolute;
  bottom: 2px;
  left: 30px;
  width: 170px;
  height: 24px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.38);
  filter: blur(9px);
}

.gift-box {
  position: absolute;
  bottom: 16px;
  left: 32px;
  width: 166px;
  height: 138px;
  border-radius: 16px;
  background: linear-gradient(135deg, #d94a3c 0%, #9f1f1a 100%);
  box-shadow: inset -16px -18px 34px rgba(0, 0, 0, 0.22);
}

.gift-lid {
  position: absolute;
  bottom: 144px;
  left: 20px;
  width: 190px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, #ef6454, #b5261f);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}

.gift-ribbon-v {
  position: absolute;
  bottom: 16px;
  left: 103px;
  width: 24px;
  height: 166px;
  background: linear-gradient(180deg, #ffe8b2, #e3b262);
}

.gift-ribbon-h {
  position: absolute;
  bottom: 92px;
  left: 32px;
  width: 166px;
  height: 22px;
  background: linear-gradient(90deg, #f7d795, #fff0c8, #e9bd6c);
}

.gift-bow {
  position: absolute;
  bottom: 172px;
  width: 56px;
  height: 46px;
  border: 11px solid #f26a2e;
  background: transparent;
}

.gift-bow-left {
  left: 62px;
  border-radius: 62% 38% 52% 48%;
  transform: rotate(-20deg);
}

.gift-bow-right {
  right: 62px;
  border-radius: 38% 62% 48% 52%;
  transform: rotate(20deg);
}

.gift-tag {
  position: absolute;
  right: 4px;
  bottom: 34px;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 16px;
  background: #f26a2e;
  color: #08251b;
  font-size: 21px;
  font-weight: 900;
  transform: rotate(7deg);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
}

.hero-badge {
  position: absolute;
  left: 4%;
  bottom: 6%;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border: 1px solid rgba(242, 106, 46, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #f26a2e;
  font-size: 10px;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

/* ─── Shared sections ─── */
.ways,
.hours,
.closing {
  max-width: 1180px;
  margin: 0 auto;
  padding: 74px 24px;
}

.section-kicker {
  margin: 0 0 8px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #b84416;
}

.section-kicker.light {
  color: #f26a2e;
}

.section-head {
  max-width: 620px;
  margin-bottom: 28px;
}

.section-head h2,
.closing h2 {
  margin: 0;
  font-family: 'DM Serif Display', Georgia, serif;
  font-size: clamp(28px, 4vw, 44px);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.08;
  color: #12261d;
}

.section-head p:last-child {
  margin: 10px 0 0;
  max-width: 52ch;
  font-size: 13.5px;
  line-height: 1.6;
  color: #68746d;
}

.way-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.way-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 22px;
  border: 1px solid #e9e0cf;
  border-radius: 18px;
  background: #fffdf9;
  text-decoration: none;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.way-card:hover {
  transform: translateY(-3px);
  border-color: #d8c49a;
  box-shadow: 0 16px 34px rgba(18, 38, 29, 0.08);
}

.way-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
}

.way-icon.is-orange { background: #fdece1; color: #c2541f; }
.way-icon.is-gold { background: #fbf0d5; color: #a97b22; }
.way-icon.is-green { background: #e6f2ea; color: #246b4a; }

.way-card h3 {
  margin: 4px 0 0;
  font-size: 15px;
  font-weight: 800;
  color: #13251d;
}

.way-card p {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: #6b766f;
}

.way-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  font-size: 11px;
  font-weight: 800;
  color: #b84416;
}

/* ─── Referral ─── */
.refer {
  background:
    radial-gradient(circle at 88% 8%, rgba(242, 106, 46, 0.14), transparent 34%),
    #14110e;
  color: #fff;
}

.refer-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr);
  gap: 44px;
  align-items: center;
  max-width: 1180px;
  margin: 0 auto;
  padding: 66px 24px;
}

.refer-copy h2 {
  margin: 0;
  font-family: 'DM Serif Display', Georgia, serif;
  font-size: clamp(30px, 4.4vw, 48px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: #fff;
}

.refer-copy h2 span {
  color: #f26a2e;
  font-style: italic;
}

.refer-copy > p {
  max-width: 46ch;
  margin: 14px 0 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.65);
}

.refer-window {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 10px 0 0 !important;
  padding: 5px 9px;
  border: 1px solid rgba(242, 106, 46, 0.24);
  border-radius: 999px;
  font-size: 9.5px !important;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #f26a2e !important;
}

.window-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: #f26a2e;
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.12);
}

.refer-rewards {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 18px;
}

.refer-reward {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.refer-reward strong {
  font-family: 'DM Serif Display', Georgia, serif;
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #f26a2e;
}

.refer-reward span {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.42);
}

.refer-reward-line {
  width: 1px;
  height: 32px;
  background: rgba(242, 106, 46, 0.22);
}

.refer-cap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 12px 0 0 !important;
  font-size: 9.5px !important;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: rgba(255, 255, 255, 0.42) !important;
}

.cap-dot {
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: #f26a2e;
}

.refer-share {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 22px;
}

.refer-note {
  margin-top: 10px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
}

.refer-note a {
  color: #f26a2e;
  font-weight: 700;
}

.invite-card {
  position: relative;
  overflow: hidden;
  padding: 20px;
  border: 1px solid rgba(242, 106, 46, 0.35);
  border-radius: 20px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.03));
  backdrop-filter: blur(10px);
}

.invite-card::after {
  content: '';
  position: absolute;
  right: -30px;
  bottom: -40px;
  width: 140px;
  height: 140px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(242, 106, 46, 0.18), transparent 68%);
}

.invite-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.invite-tag {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
}

.invite-code {
  margin: 16px 0 0;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #f26a2e;
}

.invite-hint {
  margin: 5px 0 0;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.invite-copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding: 8px 11px;
  border: 1px solid rgba(242, 106, 46, 0.35);
  border-radius: 9px;
  background: transparent;
  color: #f26a2e;
  font-size: 10.5px;
  font-weight: 800;
  cursor: pointer;
}

.invite-copy:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.invite-stamp {
  margin-top: 22px;
  padding-top: 12px;
  border-top: 1px dashed rgba(242, 106, 46, 0.25);
  font-family: Georgia, serif;
  font-size: 10px;
  font-style: italic;
  letter-spacing: 0.05em;
  color: rgba(255, 255, 255, 0.38);
}

/* ─── Hours ─── */
.hours {
  padding-top: 60px;
  padding-bottom: 24px;
}

.hours-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px;
  border: 1px solid #e9e0cf;
  border-radius: 18px;
  background: #fffdf9;
}

.hours-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 12px;
  background: #fbf0d5;
  color: #a97b22;
}

.hours-card h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #13251d;
}

.hours-card p {
  max-width: 68ch;
  margin: 6px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: #6b766f;
}

/* ─── Closing ─── */
.closing {
  padding-top: 46px;
  padding-bottom: 90px;
  text-align: center;
}

.closing h2 {
  margin: 0 auto;
}

.closing-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}

.closing .btn-ghost {
  border-color: #d9cfbc;
  background: transparent;
  color: #13251d;
}

.closing .btn-ghost:hover {
  border-color: #b84416;
  color: #b84416;
}

.closing-note {
  margin: 30px 0 0;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #9a9488;
}

/* ─── Responsive ─── */
@media (max-width: 960px) {
  .hero-inner,
  .refer-inner {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .hero-art {
    min-height: 280px;
    transform: scale(0.9);
  }

  .way-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 639px) {
  .hero {
    padding: 110px 18px 54px;
  }

  .hero-sub {
    font-size: 13.5px;
  }

  .hero-actions .btn-gold,
  .hero-actions .btn-ghost {
    flex: 1;
  }

  .countdown {
    max-width: none;
  }

  .hero-art {
    min-height: 240px;
    transform: scale(0.78);
    margin: -20px 0;
  }

  .ways,
  .hours,
  .closing {
    padding-left: 18px;
    padding-right: 18px;
  }

  .ways {
    padding-top: 52px;
  }

  .refer-inner {
    padding: 48px 18px;
  }

  .invite-code {
    font-size: 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .snow,
  .sparkle {
    display: none;
  }
}

/* ─── Light editorial hero (matches the December landing) ─────────── */
.xmas-page .hero {
  background-color: #fff;
  background-image: radial-gradient(rgba(20, 17, 14, 0.09) 1px, transparent 1px);
  background-size: 22px 22px;
  border-bottom: 1px solid #ece7df;
  color: #14110e;
}

.xmas-page .hero-pattern {
  display: none;
}

.xmas-page .hero .eyebrow {
  color: #b84416;
}

.xmas-page .hero h1 {
  color: #14110e;
}

.xmas-page .hero h1 span {
  color: #f26a2e;
}

.xmas-page .hero-sub {
  color: #6c655c;
}

.xmas-page .btn-gold {
  background: #f26a2e;
  color: #fff;
  box-shadow: 0 10px 24px rgba(242, 106, 46, 0.22);
}

.xmas-page .btn-gold:hover {
  background: #d95a26;
}

.xmas-page .btn-ghost {
  border-color: #d8d2c8;
  background: #fff;
  color: #14110e;
}

.xmas-page .btn-ghost:hover {
  border-color: rgba(242, 106, 46, 0.55);
  background: #fff7f2;
  color: #b84416;
}

.xmas-page .countdown {
  border-color: #e7e2da;
  background: #fff;
  backdrop-filter: none;
}

.xmas-page .countdown-number {
  color: #f26a2e;
}

.xmas-page .countdown-copy strong {
  color: #14110e;
}

.xmas-page .countdown-copy span {
  color: #6c655c;
}

.xmas-page .trust {
  color: #6c655c;
}

.xmas-page .trust .dot {
  background: #f26a2e;
}

.xmas-page .sparkle {
  display: none;
}

.xmas-page .gift-ribbon-v {
  background: linear-gradient(180deg, #fff6ea, #ffe1ca);
}

.xmas-page .gift-ribbon-h {
  background: linear-gradient(90deg, #fff6ea, #ffffff, #ffe1ca);
}

.xmas-page .gift-bow {
  border-color: #fff1e6;
}

.xmas-page .gift-tag {
  background: #f26a2e;
  color: #fff;
}

.xmas-page .gift-shadow {
  background: rgba(20, 17, 14, 0.12);
}

.xmas-page .hero-badge {
  border-color: #e7e2da;
  background: #fff;
  color: #b84416;
  backdrop-filter: none;
}
</style>
