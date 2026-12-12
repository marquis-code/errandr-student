<template>
  <div class="careers-page">
    <header class="careers-nav">
      <NuxtLink to="/" class="careers-logo"><img :src="logo" alt="Erranders" /></NuxtLink>
      <nav class="careers-nav-right" aria-label="Careers navigation">
        <a href="#why">Why Erranders</a>
        <a href="#roles">Open roles</a>
        <NuxtLink to="/careers/status">Application status</NuxtLink>
      </nav>
    </header>

    <main>
      <!-- Hero -->
      <section class="careers-hero">
        <div class="careers-hero-copy">
          <p class="careers-kicker">Erranders People · Campus teams</p>
          <h1>Run your campus.<br /><em>Own the outcome.</em></h1>
          <p class="careers-lede">Erranders is built by students who know what campus actually feels like — the 7am queue, the walk to the gate, the 11pm craving. Join the team that moves everyday life for thousands of students.</p>
          <div class="careers-hero-actions">
            <a href="#roles" class="careers-primary">See open roles <ArrowRight class="h-4 w-4" /></a>
            <NuxtLink to="/careers/status" class="careers-ghost">Check my application</NuxtLink>
          </div>
          <div class="careers-proof">
            <span>Student-led campus teams</span>
            <span>Paid, real roles</span>
            <span>Real ownership</span>
          </div>
          <div class="careers-campus-row" aria-label="Erranders campuses">
            <span v-for="campus in campuses" :key="campus">{{ campus }}</span>
          </div>
        </div>

        <figure class="careers-hero-figure">
          <img src="/img/hero_student_delivery.jpg" alt="A student receiving a campus errand delivery at her hostel room" fetchpriority="high" />
          <div class="careers-photo-tag"><span class="careers-live-dot" /> On the ground</div>
          <figcaption>
            <p>A delivery lands in a campus room.</p>
            <span>This is the work. Real people, real days, real small wins.</span>
          </figcaption>
        </figure>
      </section>

      <!-- Manifesto -->
      <section id="why" class="careers-manifesto">
        <div class="careers-manifesto-head">
          <p class="careers-kicker">Why Erranders</p>
          <h2>Campus doesn’t need another app.<br /><em>It needs people who show up.</em></h2>
        </div>
        <div class="careers-manifesto-body">
          <p>We’re building the operating system for student life — food, errands, deliveries, vendors and the people who make campus move. Not from a boardroom. From the hostel corridor, the market stall and the gate.</p>
          <p>If you’ve ever wished campus life just <em>worked</em>, this is your chance to make it work for everyone else.</p>
        </div>
        <div class="careers-values">
          <article><span>01</span><h3>Student-first, always.</h3><p>Student budgets. Hostel Wi-Fi. Tight timetables. We design for the reality of campus, not an ideal version of it.</p></article>
          <article><span>02</span><h3>Own the outcome.</h3><p>Campus teams don’t “support” the work. They run the operation, solve the problems and feel the wins.</p></article>
          <article><span>03</span><h3>Move with care.</h3><p>Every order is someone’s lunch, deadline or small win. We move quickly and treat people properly.</p></article>
        </div>
      </section>

      <!-- Photo story / what the work looks like -->
      <section class="careers-work">
        <div class="careers-section-head">
          <div><p class="careers-kicker">The work, up close</p><h2>Energy you can feel.<br /><em>Problems worth solving.</em></h2></div>
          <p>You’ll move between hostels, food stalls, campus gates and the people who run them. No two days look the same.</p>
        </div>
        <div class="careers-photo-grid">
          <figure class="careers-photo-large">
            <img :src="heroStreetFood" alt="A student vendor serving food to another student on campus" loading="eager" />
            <figcaption><span>01</span><p>Serve the everyday.</p><small>Vendors, orders and handovers — you keep campus moving.</small></figcaption>
          </figure>
          <figure>
            <img :src="heroCampusFood" alt="A student food vendor serving a customer in the campus community" loading="eager" />
            <figcaption><span>02</span><p>Know the room.</p><small>Read a queue, fix a delay, make someone’s day easier.</small></figcaption>
          </figure>
          <figure>
            <img :src="heroCampusKitchen" alt="Food being prepared at a campus kitchen in the student community" loading="eager" />
            <figcaption><span>03</span><p>Make it feel human.</p><small>Solve the real problem in front of you, not the one in a deck.</small></figcaption>
          </figure>
        </div>
      </section>

      <!-- Roles -->
      <section id="roles" class="careers-roles">
        <div class="careers-section-head">
          <div><p class="careers-kicker">Open roles</p><h2>Find your campus.</h2></div>
          <span>{{ openings.length }} live {{ openings.length === 1 ? 'role' : 'roles' }}</span>
        </div>
        <div v-if="loading" class="careers-loading">Loading open roles…</div>
        <div v-else-if="error" class="careers-empty"><h3>We couldn’t load the roles.</h3><p>Please refresh the page or try again shortly.</p><button @click="load">Try again</button></div>
        <div v-else-if="!openings.length" class="careers-empty careers-empty-card">
          <p class="careers-kicker">Campus hiring</p>
          <h3>No open roles on your campus right now.</h3>
          <p>We’re growing campus by campus. If you can organise, hustle and care about students, tell us what you’d run — we keep good people close.</p>
          <div class="careers-empty-actions">
            <a :href="introMailto" class="careers-primary">Introduce yourself <ArrowRight class="h-4 w-4" /></a>
            <a href="https://www.instagram.com/erranders.official1/" target="_blank" rel="noopener" class="careers-ghost">Follow @erranders.official1</a>
          </div>
        </div>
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

      <!-- Process -->
      <section class="careers-process">
        <div class="careers-process-inner">
          <div class="careers-process-head"><p class="careers-kicker">What to expect</p><h2>Official. Human.<br /><em>Straightforward.</em></h2><p>No DMs, no ghosting. A real process, with real people reading your application.</p></div>
          <div class="careers-steps">
            <div><span>01</span><h3>Apply</h3><p>A real application, not a DM. Tell us what you’ve done and what you want to build.</p></div>
            <div><span>02</span><h3>Review</h3><p>Our People team reads every application and updates your status page.</p></div>
            <div><span>03</span><h3>Meet</h3><p>Shortlisted candidates have a conversation with the campus and People leads.</p></div>
            <div><span>04</span><h3>Onboard</h3><p>Offer, documents, campus orientation and your first-week plan — all tracked.</p></div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="careers-cta">
        <p class="careers-kicker">Start here</p>
        <h2>Your campus is waiting.</h2>
        <p>If you can organise, hustle and care about the student next to you, we’d like to meet you.</p>
        <div class="careers-cta-actions"><a :href="introMailto" class="careers-primary">Tell us what you’d run <ArrowRight class="h-4 w-4" /></a><a href="#roles" class="careers-ghost">Browse roles</a></div>
      </section>
    </main>

    <footer class="careers-footer">
      <div><img :src="logo" alt="Erranders" /><p>Campus commerce, errands and delivery. Built with students, for students.</p></div>
      <div><p>People &amp; Operations</p><NuxtLink to="/careers">Open roles</NuxtLink><NuxtLink to="/careers/status">Application status</NuxtLink><a href="mailto:people@erranders.org">people@erranders.org</a></div>
      <div><p>Erranders</p><NuxtLink to="/">Home</NuxtLink><NuxtLink to="/terms">Terms</NuxtLink><NuxtLink to="/privacy">Privacy</NuxtLink></div>
      <small>© {{ year }} Erranders Company Limited</small>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next';
import logo from '@/assets/img/logo-light.png';
import heroStreetFood from '@/assets/img/hero2.webp';
import heroCampusFood from '@/assets/img/hero8.webp';
import heroCampusKitchen from '@/assets/img/hero13.webp';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

definePageMeta({ layout: false });
const year = new Date().getFullYear();
const openings = ref<any[]>([]);
const loading = ref(true);
const error = ref(false);
const campuses = ['CMUL', 'UNILAG', 'UNIZIK', 'FUNAAB', 'OAU', 'UNN'];
const introMailto = 'mailto:people@erranders.org?subject=Introducing%20myself%20to%20Erranders&body=Hi%20Erranders%20People%20team%2C%0A%0AI%27d%20love%20to%20help%20run%20my%20campus.%0A%0AWhat%20I%27d%20run%3A%20%0AMy%20campus%3A%20%0AWhy%20me%3A%20%0A%0AThank%20you.';
const employment = (value: string) => String(value || 'role').replace(/_/g, ' ');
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
useHead({ title: 'Careers at Erranders — run your campus', meta: [{ name: 'description', content: 'Erranders is built by students, for students. Join a campus team running food, errands, vendors and deliveries across Nigeria.' }, { property: 'og:title', content: 'Careers at Erranders — run your campus' }, { property: 'og:description', content: 'Real campus work. Real ownership. Build the student community with Erranders.' }] });
</script>

<style scoped>
.careers-page { --ink:#14110e; --paper:#fbf8f3; --line:#e7e2da; --accent:#f26a2e; min-height:100dvh; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.careers-nav { max-width:1180px; margin:0 auto; padding:22px; display:flex; align-items:center; justify-content:space-between; gap:20px; }
.careers-logo img { height:34px; width:auto; display:block; }
.careers-nav-right { display:flex; align-items:center; gap:20px; font-size:10px; font-weight:800; }
.careers-nav-right a { color:var(--ink); text-decoration:none; }
.careers-hero { max-width:1180px; margin:0 auto; padding:34px 22px 58px; display:grid; gap:34px; border-bottom:1px solid var(--line); }
.careers-kicker { margin:0 0 13px; font-size:9px; font-weight:900; letter-spacing:.17em; text-transform:uppercase; color:var(--accent); }
.careers-hero h1, .careers-section-head h2, .careers-manifesto h2, .careers-process h2, .careers-cta h2 { margin:0; font-family:Georgia,serif; font-weight:500; letter-spacing:-.055em; line-height:.94; }
.careers-hero h1 { font-size:clamp(48px,8vw,86px); }
.careers-hero h1 em, .careers-section-head h2 em, .careers-manifesto h2 em, .careers-process h2 em { color:var(--accent); font-style:italic; }
.careers-lede { max-width:560px; margin:22px 0 0; font-size:14px; line-height:1.7; color:#6c655c; }
.careers-hero-actions { display:flex; flex-wrap:wrap; gap:9px; margin-top:26px; }
.careers-primary, .careers-ghost { display:inline-flex; align-items:center; justify-content:center; gap:7px; border-radius:12px; padding:13px 17px; font-size:12px; font-weight:800; text-decoration:none; }
.careers-primary { background:var(--accent); color:#fff; }
.careers-ghost { border:1px solid var(--line); color:var(--ink); background:#fff; }
.careers-proof { display:flex; flex-wrap:wrap; gap:8px 18px; margin-top:22px; }
.careers-proof span { position:relative; padding-left:12px; font-size:10px; font-weight:700; color:#6c655c; }
.careers-proof span::before { content:''; position:absolute; left:0; top:5px; width:5px; height:5px; border-radius:50%; background:var(--accent); }
.careers-campus-row { display:flex; flex-wrap:wrap; gap:6px; margin-top:22px; }
.careers-campus-row span { border:1px solid var(--line); border-radius:999px; background:#fff; padding:5px 9px; font-size:9px; font-weight:800; color:#6c655c; }
.careers-hero-figure { position:relative; margin:0; overflow:hidden; border-radius:24px; background:#e9e1d7; min-height:420px; }
.careers-hero-figure > img { width:100%; height:100%; min-height:420px; object-fit:cover; display:block; }
.careers-hero-figure::after { content:''; position:absolute; inset:0; background:linear-gradient(180deg,transparent 45%,rgba(20,17,14,.82) 100%); pointer-events:none; }
.careers-photo-tag { position:absolute; z-index:2; top:16px; left:16px; display:inline-flex; align-items:center; gap:6px; border-radius:999px; background:rgba(251,248,243,.92); padding:6px 10px; font-size:8px; font-weight:900; letter-spacing:.13em; text-transform:uppercase; color:var(--ink); backdrop-filter:blur(6px); }
.careers-live-dot { width:6px; height:6px; border-radius:50%; background:var(--accent); box-shadow:0 0 0 3px rgba(242,106,46,.15); }
.careers-hero-figure figcaption { position:absolute; z-index:2; left:20px; right:20px; bottom:20px; color:#fff; }
.careers-hero-figure figcaption p { margin:0; font-family:Georgia,serif; font-size:26px; line-height:1.05; letter-spacing:-.03em; }
.careers-hero-figure figcaption span { display:block; max-width:330px; margin-top:6px; font-size:10px; line-height:1.55; color:rgba(255,255,255,.72); }

.careers-manifesto { max-width:1180px; margin:0 auto; padding:64px 22px 70px; display:grid; gap:24px; }
.careers-manifesto h2 { font-size:clamp(38px,5vw,58px); max-width:980px; }
.careers-manifesto-body { max-width:720px; display:grid; gap:12px; }
.careers-manifesto-body p { margin:0; font-size:14px; line-height:1.75; color:#6c655c; }
.careers-manifesto-body p:first-child { font-size:17px; color:var(--ink); }
.careers-manifesto-body em { color:var(--accent); font-style:italic; }
.careers-values { display:grid; gap:1px; margin-top:18px; border-top:1px solid var(--line); }
.careers-values article { border-bottom:1px solid var(--line); padding:20px 0; display:grid; gap:6px; }
.careers-values span { color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.14em; }
.careers-values h3 { margin:0; font-size:18px; font-weight:900; letter-spacing:-.02em; }
.careers-values p { margin:0; max-width:620px; font-size:12px; line-height:1.65; color:#6c655c; }

.careers-work { max-width:1180px; margin:0 auto; padding:10px 22px 70px; }
.careers-section-head { display:flex; flex-direction:column; gap:14px; margin-bottom:28px; }
.careers-section-head h2 { font-size:clamp(34px,5vw,54px); }
.careers-section-head > p { max-width:420px; margin:0; font-size:12px; line-height:1.65; color:#6c655c; }
.careers-photo-grid { display:grid; gap:10px; }
.careers-photo-grid figure { position:relative; margin:0; overflow:hidden; border-radius:18px; background:#e9e1d7; min-height:260px; }
.careers-photo-grid img { width:100%; height:100%; min-height:260px; object-fit:cover; display:block; transition:transform .5s; }
.careers-photo-grid figure:hover img { transform:scale(1.025); }
.careers-photo-grid figure::after { content:''; position:absolute; inset:0; background:linear-gradient(180deg,transparent 38%,rgba(20,17,14,.88) 100%); pointer-events:none; }
.careers-photo-grid figcaption { position:absolute; z-index:2; left:16px; right:16px; bottom:16px; color:#fff; }
.careers-photo-grid figcaption > span { display:block; margin-bottom:7px; font-size:8px; font-weight:900; letter-spacing:.13em; color:rgba(255,255,255,.55); }
.careers-photo-grid figcaption p { margin:0; font-size:18px; font-weight:900; letter-spacing:-.02em; }
.careers-photo-grid figcaption small { display:block; max-width:300px; margin-top:4px; font-size:10px; line-height:1.5; color:rgba(255,255,255,.68); }
.careers-photo-large { grid-column:1/-1; min-height:390px !important; }
.careers-photo-large img { min-height:390px !important; }

.careers-roles { max-width:1180px; margin:0 auto; padding:16px 22px 70px; }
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
.careers-loading { padding:42px 0; text-align:center; color:#6c655c; font-size:12px; }
.careers-empty { padding:38px 0 0; color:#6c655c; font-size:12px; }
.careers-empty-card { border:1px solid var(--line); border-radius:20px; background:#fff; padding:28px; max-width:760px; }
.careers-empty-card h3 { margin:0 0 8px; color:var(--ink); font-family:Georgia,serif; font-size:clamp(28px,4vw,38px); line-height:1.02; font-weight:500; letter-spacing:-.03em; }
.careers-empty-card > p { margin:0; max-width:560px; line-height:1.65; }
.careers-empty-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:20px; }

.careers-process { background:var(--ink); color:#fff; padding:64px 22px; }
.careers-process-inner { max-width:1180px; margin:0 auto; }
.careers-process-head { display:grid; gap:18px; }
.careers-process h2 { color:#fff; font-size:clamp(36px,5vw,58px); }
.careers-process-head > p:last-child { max-width:420px; margin:0; font-size:12px; line-height:1.65; color:rgba(255,255,255,.55); }
.careers-steps { display:grid; gap:26px; margin-top:34px; }
.careers-steps > div { border-top:1px solid rgba(255,255,255,.15); padding-top:14px; }
.careers-steps span { color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.13em; }
.careers-steps h3 { margin:8px 0 5px; font-size:16px; font-weight:900; }
.careers-steps p { margin:0; font-size:11px; line-height:1.55; color:rgba(255,255,255,.55); }

.careers-cta { max-width:1180px; margin:0 auto; padding:64px 22px; text-align:center; }
.careers-cta h2 { font-size:clamp(42px,6vw,70px); }
.careers-cta > p:not(.careers-kicker) { max-width:480px; margin:16px auto 0; font-size:13px; line-height:1.65; color:#6c655c; }
.careers-cta-actions { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:24px; }

.careers-footer { max-width:1180px; margin:0 auto; padding:36px 22px 26px; display:grid; gap:28px; grid-template-columns:1fr; font-size:10px; border-top:1px solid var(--line); }
.careers-footer img { height:27px; width:auto; }
.careers-footer p { margin:9px 0 0; color:#6c655c; line-height:1.6; }
.careers-footer div:nth-child(2) > p, .careers-footer div:nth-child(3) > p { margin:0 0 10px; font-size:8px; font-weight:900; letter-spacing:.13em; text-transform:uppercase; color:#6c655c; }
.careers-footer a { display:block; margin:6px 0; color:var(--ink); text-decoration:none; font-weight:700; }
.careers-footer small { grid-column:1/-1; padding-top:18px; border-top:1px solid var(--line); color:#6c655c; font-size:9px; }
@media (min-width:700px) { .careers-hero { grid-template-columns:1.05fr .95fr; align-items:center; padding-top:46px; } .careers-hero-figure, .careers-hero-figure > img { min-height:540px; } .careers-values { grid-template-columns:repeat(3,1fr); gap:26px; border-top:1px solid var(--line); } .careers-values article { border-bottom:0; padding:20px 0 0; } .careers-photo-grid { grid-template-columns:1fr 1fr; } .careers-photo-large { grid-column:1/-1; } .careers-steps { grid-template-columns:repeat(4,1fr); } .careers-section-head { flex-direction:row; align-items:flex-end; justify-content:space-between; } .careers-process-head { grid-template-columns:1fr .8fr; align-items:end; } .careers-footer { grid-template-columns:1.4fr 1fr 1fr; } .careers-footer > div:first-child { grid-column:auto; } }
@media (min-width:980px) { .careers-photo-grid { grid-template-columns:1.2fr .9fr .9fr; } .careers-photo-large { grid-column:auto; } .careers-photo-grid figure, .careers-photo-grid img { min-height:430px; } }
@media (max-width:640px) { .careers-nav { padding:18px; } .careers-nav-right a:first-child { display:none; } .careers-hero { padding-top:18px; } .careers-hero-figure, .careers-hero-figure > img { min-height:380px; } .careers-hero-figure figcaption p { font-size:23px; } .careers-empty-card { padding:22px; } .careers-empty-actions a { width:100%; } }
</style>
