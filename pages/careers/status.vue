<template>
  <div class="status-page">
    <header class="status-nav">
      <NuxtLink to="/careers" class="status-logo"><img :src="logo" alt="Erranders" /></NuxtLink>
      <NuxtLink to="/careers" class="status-back"><span>←</span> Open roles</NuxtLink>
    </header>

    <main class="status-main">
      <section v-if="!application" class="status-grid">
        <div class="status-copy">
          <p class="status-kicker">Erranders People</p>
          <h1>Check your<br /><em>application.</em></h1>
          <p class="status-lede">Enter the reference from your confirmation email and the email address you applied with.</p>
          <div class="status-points">
            <div><span>01</span><p>Find your <strong>APP-…</strong> reference in the confirmation email.</p></div>
            <div><span>02</span><p>Use the exact email address on the application.</p></div>
            <div><span>03</span><p>We’ll show your current stage and what happens next.</p></div>
          </div>
        </div>

        <aside class="status-card">
          <div class="status-card-head">
            <span class="status-card-icon"><FileSearch class="h-5 w-5" /></span>
            <div><p>Application lookup</p><h2>Find your status.</h2></div>
          </div>
          <form class="status-form" @submit.prevent="lookup">
            <div class="status-field">
              <label for="reference">Application reference</label>
              <input id="reference" v-model.trim="reference" name="reference" placeholder="APP-XXXXXXXX-XXXX" autocomplete="off" spellcheck="false" required />
              <small>It starts with APP- and is in your confirmation email.</small>
            </div>
            <div class="status-field">
              <label for="email">Email address</label>
              <input id="email" v-model.trim="email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required />
            </div>
            <p v-if="error" class="status-error"><span>!</span>{{ error }}</p>
            <button :disabled="loading" class="status-primary">
              {{ loading ? 'Checking your application…' : 'Check my status' }}
              <ArrowRight v-if="!loading" class="h-4 w-4" />
            </button>
          </form>
          <div class="status-help">
            <Mail class="h-3.5 w-3.5" />
            <p>Can’t find your reference? Email <a href="mailto:people@erranders.org">people@erranders.org</a>.</p>
          </div>
        </aside>
      </section>

      <section v-else class="status-result">
        <div class="status-result-top">
          <div>
            <p class="status-kicker">Application {{ application.reference }}</p>
            <h1>{{ application.firstName }}, you’re<br /><em>{{ stageLabel(application.stage) }}.</em></h1>
            <p class="status-lede">You applied for <strong>{{ application.opening?.title }}</strong>. We’ll update this page as your application moves forward.</p>
          </div>
          <span class="status-stage-pill" :class="{ closed: isClosed }">{{ application.stage }}</span>
        </div>

        <div v-if="!isClosed" class="status-card status-timeline-card">
          <div class="status-card-head">
            <span class="status-card-icon"><FileSearch class="h-5 w-5" /></span>
            <div><p>Your progress</p><h2>{{ stageIndex + 1 }} of {{ stages.length }} stages</h2></div>
          </div>
          <div class="status-timeline">
            <div v-for="(stage, index) in stages" :key="stage.key" class="status-step" :class="{ done: index <= stageIndex, current: index === stageIndex }">
              <span class="status-dot">{{ index < stageIndex ? '✓' : index + 1 }}</span>
              <div><p>{{ stage.label }}</p><small>{{ stage.note }}</small></div>
            </div>
          </div>
        </div>
        <div v-else class="status-card status-closed">
          <span class="status-card-icon"><X class="h-5 w-5" /></span>
          <div><p class="status-kicker">Application closed</p><h2>This application is no longer active.</h2><p>You’re welcome to apply again when another role opens.</p></div>
        </div>

        <div class="status-result-foot">
          <p>Last updated {{ new Date(application.updatedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
          <div><button class="status-ghost" @click="reset">Check another application</button><NuxtLink to="/careers" class="status-ghost">Back to open roles</NuxtLink></div>
        </div>
      </section>
    </main>

    <footer class="status-footer"><img :src="logo" alt="Erranders" /><span>People &amp; Operations · people@erranders.org</span></footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowRight, FileSearch, Mail, X } from 'lucide-vue-next';
import logo from '@/assets/img/logo-light.png';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

definePageMeta({ layout: false });
const route = useRoute();
const reference = ref(String(route.query.reference || ''));
const email = ref(String(route.query.email || ''));
const application = ref<any>(null);
const loading = ref(false);
const error = ref('');
const stages = [
  { key: 'new', label: 'Application received', note: 'Your application is in the queue.' },
  { key: 'screening', label: 'Under review', note: 'Our People team is reading it.' },
  { key: 'interview', label: 'Interview', note: 'Shortlisted for a conversation.' },
  { key: 'offer', label: 'Offer', note: 'We want you on the team.' },
  { key: 'hired', label: 'Hired', note: 'Onboarding has started.' },
];
const isClosed = computed(() => ['rejected', 'withdrawn'].includes(application.value?.stage));
const stageIndex = computed(() => {
  const index = stages.findIndex((stage) => stage.key === application.value?.stage);
  return index === -1 ? 0 : index;
});
const stageLabel = (stage: string) => ({ new: 'in the queue', screening: 'under review', interview: 'interviewing', offer: 'at offer stage', hired: 'hired', rejected: 'not moving forward', withdrawn: 'withdrawn' } as any)[stage] || stage;
const lookup = async () => {
  if (!reference.value || !email.value) { error.value = 'Enter your reference and the email you applied with.'; return; }
  loading.value = true; error.value = '';
  try {
    const { data } = await GATEWAY_ENDPOINT.get('/people/public/applications/status', { params: { reference: reference.value, email: email.value } });
    application.value = data;
  } catch (e: any) {
    const message = e?.response?.data?.message;
    error.value = Array.isArray(message) ? message.join(', ') : message || 'No application matched those details. Check both fields and try again.';
  } finally { loading.value = false; }
};
const reset = () => { application.value = null; error.value = ''; };
onMounted(() => { if (reference.value && email.value) lookup(); });
useHead({ title: 'Check your Erranders application status', meta: [{ name: 'robots', content: 'noindex' }] });
</script>

<style scoped>
.status-page { --ink:#14110e; --paper:#fbf8f3; --line:#e7e2da; --accent:#f26a2e; min-height:100dvh; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.status-nav { max-width:1060px; margin:0 auto; padding:22px; display:flex; align-items:center; justify-content:space-between; }
.status-logo img, .status-footer img { height:31px; width:auto; display:block; }
.status-back { display:inline-flex; align-items:center; gap:7px; font-size:10px; font-weight:800; color:#6c655c; text-decoration:none; }
.status-back span { font-size:15px; line-height:1; }
.status-main { max-width:1060px; margin:0 auto; padding:54px 22px 80px; }
.status-grid { display:grid; gap:36px; align-items:start; }
.status-kicker { margin:0 0 12px; color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.16em; text-transform:uppercase; }
.status-main h1 { margin:0; font-family:Georgia,serif; font-size:clamp(46px,8vw,76px); line-height:.94; letter-spacing:-.055em; font-weight:500; }
.status-main h1 em { color:var(--accent); font-style:italic; }
.status-lede { max-width:520px; margin:20px 0 0; font-size:13px; line-height:1.7; color:#6c655c; }
.status-points { display:grid; gap:12px; margin-top:32px; max-width:430px; }
.status-points > div { display:flex; gap:11px; align-items:flex-start; }
.status-points span { flex:none; display:grid; place-items:center; width:24px; height:24px; border:1px solid var(--line); border-radius:50%; background:#fff; color:var(--accent); font-size:8px; font-weight:900; }
.status-points p { margin:2px 0 0; font-size:11px; line-height:1.55; color:#6c655c; }
.status-points strong { color:var(--ink); }

.status-card { border:1px solid var(--line); border-radius:22px; background:#fff; padding:24px; box-shadow:0 26px 55px -42px rgba(20,17,14,.45); }
.status-card-head { display:flex; align-items:flex-start; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--line); }
.status-card-icon { flex:none; display:grid; place-items:center; width:40px; height:40px; border-radius:12px; background:#fff1e8; color:var(--accent); }
.status-card-head p { margin:1px 0 4px; font-size:8px; font-weight:900; letter-spacing:.13em; text-transform:uppercase; color:#6c655c; }
.status-card-head h2 { margin:0; font-family:Georgia,serif; font-size:27px; font-weight:500; letter-spacing:-.035em; }
.status-form { display:grid; gap:17px; margin-top:20px; }
.status-field { display:block; }
.status-field label { display:block; margin-bottom:7px; font-size:10px; font-weight:800; color:#45413c; }
.status-field input { display:block; width:100%; box-sizing:border-box; border:1px solid var(--line); border-radius:11px; background:#fbf8f3; padding:12px 13px; font-size:13px; color:var(--ink); outline:none; font-family:inherit; transition:border-color .15s, box-shadow .15s, background .15s; }
.status-field input::placeholder { color:#aaa197; }
.status-field input:focus { border-color:var(--accent); background:#fff; box-shadow:0 0 0 3px rgba(242,106,46,.11); }
.status-field small { display:block; margin-top:6px; font-size:9px; color:#8d857b; }
.status-error { display:flex; gap:8px; margin:0; border:1px solid #f2c7c1; border-radius:10px; background:#fff5f3; padding:10px; color:#a52a1e; font-size:10px; line-height:1.5; }
.status-error span { flex:none; display:grid; place-items:center; width:16px; height:16px; border-radius:50%; background:#a52a1e; color:#fff; font-size:9px; font-weight:900; }
.status-primary { display:inline-flex; align-items:center; justify-content:center; gap:7px; width:100%; border:0; border-radius:11px; background:var(--accent); padding:13px 16px; font-size:11px; font-weight:800; color:#fff; cursor:pointer; transition:filter .15s, transform .15s; }
.status-primary:hover { filter:brightness(1.04); transform:translateY(-1px); }
.status-primary:disabled { opacity:.6; cursor:wait; transform:none; }
.status-help { display:flex; align-items:flex-start; gap:7px; margin-top:16px; padding-top:15px; border-top:1px solid var(--line); color:#8d857b; font-size:9px; line-height:1.5; }
.status-help svg { flex:none; margin-top:1px; }
.status-help p { margin:0; }
.status-help a { color:var(--accent); font-weight:800; text-decoration:none; }

.status-result { max-width:760px; }
.status-result-top { display:flex; align-items:flex-start; justify-content:space-between; gap:18px; }
.status-stage-pill { flex:none; border:1px solid #f2d0b9; border-radius:999px; background:#fff5ed; padding:7px 10px; color:#b84416; font-size:8px; font-weight:900; letter-spacing:.11em; text-transform:uppercase; }
.status-stage-pill.closed { border-color:#e6dfd6; background:#f5f1ea; color:#6c655c; }
.status-timeline-card { margin-top:28px; }
.status-timeline { display:grid; gap:0; margin-top:22px; border-left:1px solid var(--line); padding-left:22px; }
.status-step { position:relative; display:flex; gap:12px; padding:0 0 23px; }
.status-step:last-child { padding-bottom:0; }
.status-dot { position:absolute; left:-33px; display:grid; place-items:center; width:21px; height:21px; border-radius:50%; border:1px solid var(--line); background:#fff; color:#8d857b; font-size:9px; font-weight:800; }
.status-step.done .status-dot { background:var(--accent); border-color:var(--accent); color:#fff; }
.status-step.current .status-dot { box-shadow:0 0 0 4px rgba(242,106,46,.14); }
.status-step p { margin:0; font-size:12px; font-weight:800; }
.status-step small { display:block; margin-top:3px; font-size:10px; color:#6c655c; }
.status-closed { display:flex; gap:14px; align-items:flex-start; margin-top:28px; background:#f5f1ea; }
.status-closed h2 { margin:6px 0 6px; font-family:Georgia,serif; font-size:26px; font-weight:500; }
.status-closed p:last-child { margin:0; font-size:11px; line-height:1.6; color:#6c655c; }
.status-result-foot { display:flex; flex-direction:column; gap:14px; margin-top:22px; }
.status-result-foot > p { margin:0; font-size:10px; color:#8d857b; }
.status-result-foot > div { display:flex; flex-wrap:wrap; gap:8px; }
.status-ghost { display:inline-flex; align-items:center; border:1px solid var(--line); border-radius:10px; background:#fff; padding:10px 14px; font-size:10px; font-weight:800; color:var(--ink); text-decoration:none; cursor:pointer; }
.status-footer { max-width:1060px; margin:0 auto; padding:20px 22px 30px; border-top:1px solid var(--line); display:flex; justify-content:space-between; gap:12px; color:#6c655c; font-size:9px; }
@media (min-width:800px) { .status-grid { grid-template-columns:1fr .82fr; gap:64px; align-items:center; } .status-card { position:sticky; top:20px; padding:28px; } .status-main { padding-top:78px; } .status-result-foot { flex-direction:row; align-items:center; justify-content:space-between; } }
@media (max-width:420px) { .status-main { padding-top:36px; } .status-result-top { flex-direction:column; } .status-stage-pill { align-self:flex-start; } .status-card { padding:20px; } }
</style>
