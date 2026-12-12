<template>
  <div class="careers-page">
    <header class="careers-nav">
      <NuxtLink to="/" class="careers-logo"><img :src="logo" alt="Erranders" /></NuxtLink>
      <div class="careers-nav-right"><NuxtLink to="/careers/status">Application status</NuxtLink><NuxtLink to="/" class="careers-home">Back to Erranders</NuxtLink></div>
    </header>

    <main>
      <section class="careers-hero">
        <div class="careers-hero-inner">
          <p class="careers-kicker">Erranders People · {{ year }}</p>
          <h1>Build the campus<br /><em>you want to live in.</em></h1>
          <p class="careers-lede">We are expanding across Nigeria — and we are looking for the people who will run each campus like it is their own.</p>
          <div class="careers-hero-actions"><a href="#roles" class="careers-primary">See open roles <ArrowRight class="h-4 w-4" /></a><NuxtLink to="/careers/status" class="careers-ghost">Check my application</NuxtLink></div>
          <div class="careers-campus-row"><span v-for="campus in campusNames" :key="campus">{{ campus }}</span></div>
        </div>
        <div class="careers-hero-mark" aria-hidden="true"><span>E</span><small>People<br />Team</small></div>
      </section>

      <section id="roles" class="careers-roles">
        <div class="careers-section-head"><div><p class="careers-kicker">Open roles</p><h2>Find your campus.</h2></div><span>{{ openings.length }} live {{ openings.length === 1 ? 'role' : 'roles' }}</span></div>
        <div v-if="loading" class="careers-loading">Loading open roles…</div>
        <div v-else-if="error" class="careers-empty"><h3>We couldn’t load the roles.</h3><p>Please refresh the page or try again shortly.</p><button @click="load">Try again</button></div>
        <div v-else-if="!openings.length" class="careers-empty"><h3>No open roles right now.</h3><p>Follow Erranders on Instagram for the next campus opening.</p><a href="https://www.instagram.com/erranders.official1/" target="_blank" rel="noopener">@erranders.official1</a></div>
        <div v-else class="careers-groups">
          <div v-for="group in groups" :key="group.campus" class="careers-group">
            <div class="careers-group-head"><div><p>{{ group.campus }}</p><span>{{ group.location }}</span></div><span>{{ group.roles.length }}</span></div>
            <div class="careers-role-list">
              <NuxtLink v-for="role in group.roles" :key="role._id" :to="`/careers/${role.slug}`" class="careers-role">
                <div><p class="careers-role-dept">{{ role.department }} · {{ employment(role.employmentType) }}</p><h3>{{ role.title }}</h3><p class="careers-role-location">{{ role.location || group.location }} <span v-if="role.remote">· Remote-friendly</span></p></div>
                <span class="careers-role-arrow"><ArrowUpRight class="h-4 w-4" /></span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <section class="careers-process"><div class="careers-process-inner"><p class="careers-kicker">What to expect</p><h2>Official. Human. Straightforward.</h2><div class="careers-steps"><div><span>01</span><h3>Apply</h3><p>A real application, not a DM. Tell us what you have done and what you want to build.</p></div><div><span>02</span><h3>Review</h3><p>Our People team reads every application and updates your status page.</p></div><div><span>03</span><h3>Meet</h3><p>Shortlisted candidates have a conversation with the campus and People leads.</p></div><div><span>04</span><h3>Onboard</h3><p>Offer, documents, campus orientation and your first-week plan — all tracked.</p></div></div></div></section>
    </main>

    <footer class="careers-footer"><div><img :src="logo" alt="Erranders" /><p>Campus commerce, errands and delivery.</p></div><div><p>People &amp; Operations</p><NuxtLink to="/careers">Open roles</NuxtLink><NuxtLink to="/careers/status">Application status</NuxtLink><a href="mailto:people@erranders.org">people@erranders.org</a></div><div><p>Erranders</p><NuxtLink to="/">Home</NuxtLink><NuxtLink to="/terms">Terms</NuxtLink><NuxtLink to="/privacy">Privacy</NuxtLink></div><small>© {{ year }} Erranders Company Limited</small></footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next';
import logo from '@/assets/img/logo-light.png';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

definePageMeta({ layout: false });
const year = new Date().getFullYear();
const openings = ref<any[]>([]);
const loading = ref(true);
const error = ref(false);
const employment = (value: string) => String(value || 'role').replace(/_/g, ' ');
const campusNames = computed(() => [...new Set(openings.value.map((o) => o.campus?.shortName || o.campus?.name).filter(Boolean))].slice(0, 6));
const groups = computed(() => {
  const map = new Map<string, any>();
  for (const role of openings.value) {
    const key = role.campus?.shortName || role.campus?.name || 'Erranders';
    if (!map.has(key)) map.set(key, { campus: key, location: [role.campus?.city, role.campus?.state].filter(Boolean).join(', '), roles: [] });
    map.get(key).roles.push(role);
  }
  return [...map.values()];
});
const load = async () => { loading.value = true; error.value = false; try { const { data } = await GATEWAY_ENDPOINT.get('/people/public/openings'); openings.value = Array.isArray(data) ? data : []; } catch { error.value = true; } finally { loading.value = false; } };
onMounted(load);
useHead({ title: `Careers at Erranders — build campus with us`, meta: [{ name: 'description', content: 'Official Erranders careers. Find campus operations, recruitment, vendor and rider team roles across Nigeria.' }, { property: 'og:title', content: 'Careers at Erranders' }, { property: 'og:description', content: 'Build the campus you want to live in. See open roles at Erranders.' }] });
</script>

<style scoped>
.careers-page { --ink:#14110e; --paper:#fbf8f3; --line:#e7e2da; --accent:#f26a2e; min-height:100dvh; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.careers-nav { max-width:1180px; margin:0 auto; padding:22px 22px; display:flex; align-items:center; justify-content:space-between; gap:20px; }
.careers-logo img { height:34px; width:auto; display:block; }
.careers-nav-right { display:flex; align-items:center; gap:20px; font-size:10px; font-weight:800; }
.careers-nav-right a { color:var(--ink); text-decoration:none; }
.careers-nav-right .careers-home { color:var(--accent); }
.careers-hero { max-width:1180px; margin:0 auto; padding:50px 22px 64px; display:flex; justify-content:space-between; gap:30px; border-bottom:1px solid var(--line); }
.careers-hero-inner { max-width:700px; }
.careers-kicker { margin:0 0 13px; font-size:9px; font-weight:900; letter-spacing:.17em; text-transform:uppercase; color:var(--accent); }
.careers-hero h1, .careers-section-head h2, .careers-process h2 { margin:0; font-family:Georgia,serif; font-size:clamp(46px,7.5vw,88px); line-height:.93; letter-spacing:-.055em; font-weight:500; }
.careers-hero h1 em { color:var(--accent); font-style:italic; }
.careers-lede { max-width:520px; margin:22px 0 0; font-size:14px; line-height:1.65; color:#6c655c; }
.careers-hero-actions { display:flex; flex-wrap:wrap; gap:9px; margin-top:26px; }
.careers-primary, .careers-ghost { display:inline-flex; align-items:center; gap:7px; border-radius:12px; padding:13px 17px; font-size:12px; font-weight:800; text-decoration:none; }
.careers-primary { background:var(--accent); color:#fff; }
.careers-ghost { border:1px solid var(--line); color:var(--ink); background:#fff; }
.careers-campus-row { display:flex; flex-wrap:wrap; gap:6px; margin-top:28px; }
.careers-campus-row span { border:1px solid var(--line); border-radius:999px; background:#fff; padding:5px 9px; font-size:9px; font-weight:800; color:#6c655c; }
.careers-hero-mark { display:none; align-self:flex-end; width:150px; height:190px; background:var(--ink); color:#fff; border-radius:18px; padding:18px; transform:rotate(6deg); box-shadow:0 25px 50px -30px rgba(0,0,0,.5); }
.careers-hero-mark span { font-family:Georgia,serif; font-size:70px; color:var(--accent); line-height:1; }
.careers-hero-mark small { display:block; margin-top:22px; font-size:9px; font-weight:700; line-height:1.5; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.55); }
.careers-roles { max-width:1180px; margin:0 auto; padding:62px 22px; }
.careers-section-head { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; margin-bottom:28px; }
.careers-section-head h2, .careers-process h2 { font-size:clamp(34px,5vw,54px); }
.careers-section-head > span { font-size:10px; font-weight:800; color:#6c655c; }
.careers-groups { display:grid; gap:28px; }
.careers-group { display:grid; gap:10px; }
.careers-group-head { display:flex; justify-content:space-between; align-items:end; padding-bottom:10px; border-bottom:1px solid var(--line); }
.careers-group-head p { margin:0; font-size:12px; font-weight:900; }
.careers-group-head div span { display:block; margin-top:3px; font-size:10px; color:#6c655c; }
.careers-group-head > span { font-family:Georgia,serif; font-size:25px; color:var(--accent); }
.careers-role-list { display:grid; gap:7px; }
.careers-role { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:15px 0; border-bottom:1px solid var(--line); text-decoration:none; color:var(--ink); }
.careers-role:hover h3 { color:var(--accent); }
.careers-role-dept { margin:0 0 5px; font-size:8px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; color:#6c655c; }
.careers-role h3 { margin:0; font-size:18px; font-weight:900; letter-spacing:-.02em; transition:color .15s; }
.careers-role-location { margin:4px 0 0; font-size:10px; color:#6c655c; }
.careers-role-arrow { display:grid; place-items:center; width:29px; height:29px; border:1px solid var(--line); border-radius:50%; color:var(--accent); flex:none; }
.careers-loading, .careers-empty { padding:42px 0; text-align:center; color:#6c655c; font-size:12px; }
.careers-empty h3 { margin:0 0 6px; color:var(--ink); font-family:Georgia,serif; font-size:28px; font-weight:500; }
.careers-empty p { margin:0 0 14px; }
.careers-empty a, .careers-empty button { border:1px solid var(--line); border-radius:9px; background:#fff; padding:8px 12px; font-size:10px; font-weight:800; color:var(--ink); text-decoration:none; }
.careers-process { background:var(--ink); color:#fff; padding:62px 22px; }
.careers-process-inner { max-width:1180px; margin:0 auto; }
.careers-process h2 { color:#fff; }
.careers-steps { display:grid; gap:26px; margin-top:34px; }
.careers-steps > div { border-top:1px solid rgba(255,255,255,.15); padding-top:14px; }
.careers-steps span { color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.13em; }
.careers-steps h3 { margin:8px 0 5px; font-size:16px; font-weight:900; }
.careers-steps p { margin:0; font-size:11px; line-height:1.55; color:rgba(255,255,255,.55); }
.careers-footer { max-width:1180px; margin:0 auto; padding:36px 22px 26px; display:grid; gap:28px; grid-template-columns:1.4fr 1fr 1fr; font-size:10px; }
.careers-footer img { height:27px; width:auto; }
.careers-footer p { margin:9px 0 0; color:#6c655c; line-height:1.6; }
.careers-footer div:nth-child(2) > p, .careers-footer div:nth-child(3) > p { margin:0 0 10px; font-size:8px; font-weight:900; letter-spacing:.13em; text-transform:uppercase; color:#6c655c; }
.careers-footer a { display:block; margin:6px 0; color:var(--ink); text-decoration:none; font-weight:700; }
.careers-footer small { grid-column:1/-1; padding-top:18px; border-top:1px solid var(--line); color:#6c655c; font-size:9px; }
@media (min-width:700px) { .careers-hero-mark { display:block; } .careers-steps { grid-template-columns:repeat(4,1fr); } }
@media (max-width:640px) { .careers-footer { grid-template-columns:1fr 1fr; } .careers-footer > div:first-child { grid-column:1/-1; } .careers-section-head { align-items:flex-start; } }
</style>
