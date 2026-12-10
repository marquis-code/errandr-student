<template>
  <div class="share-page" :class="`theme-${theme}`">
    <div class="share-dots" aria-hidden="true" />
    <header class="share-head">
      <NuxtLink to="/" class="share-logo"><img :src="isDark ? logoWhite : logoDark" alt="Erranders" /></NuxtLink>
      <span>Erranders Wrapped · {{ data?.year || 2026 }}</span>
      <NuxtLink to="/wrapped" class="share-cta">Make yours</NuxtLink>
    </header>

    <main v-if="loading" class="share-loading"><div class="share-loader" /><p>Opening this Wrapped…</p></main>
    <main v-else-if="error" class="share-simple">
      <p class="share-kicker">Erranders Wrapped</p>
      <h1>This Wrapped<br /><em>couldn’t be found.</em></h1>
      <p class="share-copy">The link may have expired, or the recap was never shared. You can make your own in a few taps.</p>
      <NuxtLink to="/wrapped" class="share-primary">Make my Wrapped <ArrowRight class="h-4 w-4" /></NuxtLink>
    </main>
    <main v-else-if="!data?.hasData" class="share-simple">
      <p class="share-kicker">Erranders Wrapped {{ data?.year || 2026 }}</p>
      <h1>Their Wrapped is<br /><em>still being written.</em></h1>
      <p class="share-copy">No completed orders this year yet. The next campus moment is one order away.</p>
      <NuxtLink to="/wrapped" class="share-primary">Make my Wrapped <ArrowRight class="h-4 w-4" /></NuxtLink>
    </main>
    <main v-else class="share-content">
      <p class="share-kicker">Erranders Wrapped · {{ data.year }}</p>
      <h1><span>{{ displayName }}’s</span><br /><em>year, wrapped.</em></h1>
      <p class="share-copy">{{ data.profile.campus || 'Campus life' }} · {{ data.personality.title }}</p>

      <div class="share-hero">
        <div class="share-emoji" aria-hidden="true">{{ data.personality.emoji }}</div>
        <div>
          <p class="share-hero-label">Certified</p>
          <strong>{{ data.personality.title.replace('The ', '') }}</strong>
          <p>{{ data.personality.description }}</p>
        </div>
      </div>

      <div class="share-stats">
        <div><strong>{{ data.stats.orders }}</strong><span>orders</span></div>
        <div><strong>{{ data.stats.itemCount }}</strong><span>items</span></div>
        <div><strong>{{ data.stats.runners }}</strong><span>Ninjas</span></div>
      </div>

      <section class="share-pair">
        <article class="share-card">
          <p class="share-card-label">Happy place</p>
          <div class="share-vendor">
            <div class="share-logo-box">
              <span>{{ vendorInitials }}</span>
              <img v-if="data.topVendor?.logo && !vendorError" :src="data.topVendor.logo" alt="" @error="vendorError = true" />
            </div>
            <strong>{{ data.topVendor?.name || 'Campus' }}</strong>
          </div>
          <p class="share-card-note">{{ data.topVendor?.count || 0 }} orders · at this point, it’s a committed relationship.</p>
        </article>
        <article class="share-card">
          <p class="share-card-label">Signature order</p>
          <div class="share-item"><span aria-hidden="true">🍽️</span><strong>{{ data.topItem?.name || 'The usual' }}</strong></div>
          <p class="share-card-note">{{ data.topItem?.count || 0 }} times · some things are just meant to be.</p>
        </article>
      </section>

      <section class="share-ninja">
        <div class="share-runner">
          <span>{{ runnerInitials }}</span>
          <img v-if="data.topRunner?.avatar && !runnerError" :src="data.topRunner.avatar" alt="" @error="runnerError = true" />
        </div>
        <div>
          <p class="share-card-label">Their Errand Ninja</p>
          <strong>{{ data.topRunner?.name || 'The campus Ninjas' }}</strong>
          <p>{{ data.topRunner?.deliveries || data.stats.runners }} deliveries · knows the hostel better than Google Maps.</p>
        </div>
        <span class="share-star" aria-hidden="true">★</span>
      </section>

      <div class="share-actions">
        <button type="button" class="share-primary" @click="sharePage"><Share2 class="h-4 w-4" /> Share this Wrapped</button>
        <button type="button" class="share-secondary" @click="copyLink"><Copy class="h-4 w-4" /> Copy link</button>
      </div>
      <div class="share-socials">
        <a :href="whatsappUrl" target="_blank" rel="noopener">WhatsApp</a>
        <a :href="xUrl" target="_blank" rel="noopener">X</a>
      </div>
      <NuxtLink to="/wrapped" class="share-own">Make your own Wrapped <ArrowRight class="h-4 w-4" /></NuxtLink>
    </main>

    <footer class="share-foot"><span>Erranders Company Limited</span><span>erranders.org/wrapped</span></footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowRight, Copy, Share2 } from 'lucide-vue-next';
import logoDark from '@/assets/img/logo-light.png';
import logoWhite from '@/assets/img/logo-light-white.png';
import { wrapped_api } from '@/api_factory/modules/wrapped';
import { useCustomToast } from '@/composables/core/useCustomToast';

definePageMeta({ layout: false });

const route = useRoute();
const { showToast } = useCustomToast();
const loading = ref(true);
const error = ref(false);
const data = ref<any>(null);
const vendorError = ref(false);
const runnerError = ref(false);

const isDark = computed(() => theme.value === 'ink');
const theme = computed(() => 'cream');
const token = computed(() => String(route.params.token || ''));
const displayName = computed(() => {
  const raw = String(data.value?.profile?.firstName || 'Their').trim();
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : 'Their';
});
const vendorInitials = computed(() => {
  const name = String(data.value?.topVendor?.name || 'E').trim();
  return name.split(/\s+/).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase();
});
const runnerInitials = computed(() => {
  const name = String(data.value?.topRunner?.name || 'EN').trim();
  return name.split(/\s+/).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase();
});
const pageUrl = computed(() => `https://www.erranders.org/wrapped?share=${token.value}`);
const shareText = computed(() => `${displayName.value} got their ${data.value?.year || 2026} Erranders Wrapped. ${data.value?.personality?.title || ''} energy. See it at ${pageUrl.value}`);
const whatsappUrl = computed(() => `https://wa.me/?text=${encodeURIComponent(shareText.value)}`);
const xUrl = computed(() => `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText.value)}`);

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(pageUrl.value);
    showToast({ title: 'Link copied', message: 'Send it to the group chat.', toastType: 'success' });
  } catch {
    showToast({ title: 'Copy failed', message: pageUrl.value, toastType: 'info' });
  }
};

const sharePage = async () => {
  try {
    if (navigator.share) {
      await navigator.share({ title: `Erranders Wrapped ${data.value.year}`, text: shareText.value, url: pageUrl.value });
    } else {
      await copyLink();
    }
  } catch {
    // Share cancelled.
  }
};

onMounted(async () => {
  try {
    const res: any = await wrapped_api.getPublic(token.value);
    data.value = res?.data?.data ?? res?.data;
    if (!data.value) error.value = true;
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
});

useHead(() => ({
  title: data.value?.profile?.firstName
    ? `${displayName.value}’s Erranders Wrapped ${data.value.year}`
    : 'Erranders Wrapped 2026',
  meta: [
    { name: 'description', content: 'A year of campus orders, cravings and Errand Ninjas — wrapped.' },
    { name: 'robots', content: 'noindex, follow' },
    { property: 'og:title', content: data.value?.profile?.firstName ? `${displayName.value}’s Erranders Wrapped` : 'Erranders Wrapped 2026' },
    { property: 'og:description', content: 'See their year on Erranders, wrapped.' },
    { property: 'og:image', content: 'https://www.erranders.org/og/wrapped.png' },
    { property: 'og:url', content: pageUrl.value },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
}));
</script>

<style scoped>
.share-page { --bg:#fbf8f3; --fg:#14110e; --muted:#6c655c; --line:#e7e2da; --accent:#f26a2e; position:relative; min-height:100dvh; overflow:hidden; background:var(--bg); color:var(--fg); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.share-dots { position:absolute; inset:0; background-image:radial-gradient(var(--line) 1px,transparent 1px); background-size:26px 26px; opacity:.55; pointer-events:none; }
.share-head { position:relative; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:12px; max-width:920px; margin:0 auto; padding:20px 22px 0; font-size:9px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); }
.share-logo img { height:32px; width:auto; display:block; }
.share-cta { color:var(--accent); text-decoration:none; }
.share-content, .share-simple, .share-loading { position:relative; z-index:2; max-width:760px; margin:0 auto; padding:48px 22px 70px; }
.share-kicker { margin:0 0 12px; font-size:9px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--accent); }
.share-content h1, .share-simple h1 { margin:0; font-family:Georgia,serif; font-size:clamp(46px,10vw,82px); font-weight:500; line-height:.94; letter-spacing:-.05em; }
.share-content h1 em, .share-simple h1 em { color:var(--accent); font-style:italic; }
.share-copy { max-width:520px; margin-top:16px; font-size:13px; line-height:1.6; color:var(--muted); }
.share-hero { display:flex; gap:16px; align-items:flex-start; margin-top:28px; padding:18px; border:1px solid var(--line); border-radius:18px; background:#fff; }
.share-emoji { display:grid; place-items:center; width:58px; height:58px; border-radius:17px; background:#fff1e8; color:var(--accent); font-size:28px; flex:none; }
.share-hero-label, .share-card-label { margin:0 0 3px; font-size:8px; font-weight:800; letter-spacing:.13em; text-transform:uppercase; color:var(--muted); }
.share-hero strong { display:block; font-size:21px; font-weight:900; letter-spacing:-.02em; }
.share-hero p:last-child { margin:4px 0 0; font-size:11px; line-height:1.5; color:var(--muted); }
.share-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:9px; margin-top:16px; }
.share-stats div { border-top:2px solid var(--accent); padding-top:10px; }
.share-stats strong { display:block; font-size:30px; font-weight:800; letter-spacing:-.05em; }
.share-stats span { font-size:8px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); }
.share-pair { display:grid; gap:9px; margin-top:16px; }
.share-card { border:1px solid var(--line); border-radius:16px; padding:14px; background:#fff; }
.share-vendor { display:flex; align-items:center; gap:10px; margin-top:5px; }
.share-logo-box { position:relative; width:44px; height:44px; border-radius:12px; overflow:hidden; display:grid; place-items:center; background:#fff1e8; color:#b84416; font-size:14px; font-weight:900; flex:none; }
.share-logo-box img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.share-vendor strong, .share-item strong { font-size:15px; font-weight:800; overflow:hidden; display:-webkit-box; -webkit-line-clamp:1; -webkit-box-orient:vertical; }
.share-card-note { margin:7px 0 0; font-size:10px; line-height:1.4; color:var(--muted); }
.share-item { display:flex; align-items:center; gap:8px; margin-top:5px; }
.share-item span { font-size:24px; }
.share-ninja { display:flex; align-items:center; gap:12px; margin-top:16px; padding:16px; border:1px solid var(--line); border-radius:18px; background:#fff; }
.share-runner { position:relative; width:58px; height:58px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:#fff1e8; color:#b84416; font-weight:900; flex:none; border:2px solid #fff; }
.share-runner img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.share-ninja strong { display:block; font-size:16px; font-weight:900; }
.share-ninja p:last-child { margin:3px 0 0; font-size:10px; line-height:1.4; color:var(--muted); }
.share-star { margin-left:auto; color:var(--accent); font-size:22px; }
.share-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:22px; }
.share-primary, .share-secondary { display:inline-flex; align-items:center; justify-content:center; gap:7px; border-radius:12px; padding:12px 16px; font-size:11px; font-weight:800; cursor:pointer; text-decoration:none; }
.share-primary { background:var(--accent); color:#fff; border:1px solid var(--accent); }
.share-secondary { background:transparent; color:var(--fg); border:1px solid var(--line); }
.share-socials { display:flex; gap:7px; margin-top:9px; }
.share-socials a { border:1px solid var(--line); border-radius:999px; padding:6px 10px; font-size:9px; font-weight:800; color:var(--fg); text-decoration:none; }
.share-own { display:inline-flex; align-items:center; gap:6px; margin-top:24px; font-size:11px; font-weight:800; color:var(--accent); text-decoration:none; }
.share-loading { display:flex; align-items:center; justify-content:center; min-height:60vh; flex-direction:column; gap:10px; color:var(--muted); font-size:11px; }
.share-loader { width:28px; height:28px; border:2px solid var(--line); border-top-color:var(--accent); border-radius:50%; animation:spin 1s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.share-foot { position:relative; z-index:2; display:flex; justify-content:space-between; gap:10px; max-width:920px; margin:0 auto; padding:16px 22px 24px; border-top:1px solid var(--line); font-size:8px; color:var(--muted); }
@media (min-width: 700px) {
  .share-pair { grid-template-columns:1fr 1fr; }
  .share-content, .share-simple { padding-top:64px; }
  .share-head { padding-top:28px; }
}
</style>
