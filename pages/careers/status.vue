<template>
  <div class="status-page">
    <header class="status-nav"><NuxtLink to="/careers"><img :src="logo" alt="Erranders" /></NuxtLink><NuxtLink to="/careers" class="status-back">← Open roles</NuxtLink></header>
    <main class="status-main">
      <section v-if="!application">
        <p class="status-kicker">Erranders People</p>
        <h1>Check your<br /><em>application.</em></h1>
        <p class="status-lede">Enter the reference from your confirmation email and the email you applied with.</p>
        <form class="status-form" @submit.prevent="lookup">
          <label>Application reference<input v-model.trim="reference" placeholder="APP-…" required /></label>
          <label>Email address<input v-model.trim="email" type="email" placeholder="you@example.com" required /></label>
          <p v-if="error" class="status-error">{{ error }}</p>
          <button :disabled="loading" class="status-primary">{{ loading ? 'Checking…' : 'Check my status' }} <ArrowRight class="h-4 w-4" /></button>
        </form>
      </section>

      <section v-else class="status-result">
        <p class="status-kicker">Application {{ application.reference }}</p>
        <h1>{{ application.firstName }}, you’re<br /><em>{{ stageLabel(application.stage) }}.</em></h1>
        <p class="status-lede">You applied for <strong>{{ application.opening?.title }}</strong>. We’ll update this page as your application moves forward.</p>
        <div class="status-timeline">
          <div v-for="(stage, index) in stages" :key="stage.key" class="status-step" :class="{ done: index <= stageIndex, current: index === stageIndex }">
            <span class="status-dot">{{ index < stageIndex ? '✓' : index + 1 }}</span>
            <div><p>{{ stage.label }}</p><small>{{ stage.note }}</small></div>
          </div>
        </div>
        <p class="status-meta">Last updated {{ new Date(application.updatedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
        <NuxtLink to="/careers" class="status-ghost">Back to open roles</NuxtLink>
      </section>
    </main>
    <footer class="status-footer"><img :src="logo" alt="Erranders" /><span>people@erranders.org</span></footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowRight } from 'lucide-vue-next';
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
const stageIndex = computed(() => Math.max(0, stages.findIndex((stage) => stage.key === application.value?.stage) === -1 ? 0 : stages.findIndex((stage) => stage.key === application.value?.stage)));
const stageLabel = (stage: string) => ({ new: 'in the queue', screening: 'under review', interview: 'interviewing', offer: 'at offer stage', hired: 'hired', rejected: 'not moving forward', withdrawn: 'withdrawn' } as any)[stage] || stage;
const lookup = async () => {
  loading.value = true; error.value = '';
  try {
    const { data } = await GATEWAY_ENDPOINT.get('/people/public/applications/status', { params: { reference: reference.value, email: email.value } });
    application.value = data;
  } catch (e: any) { error.value = e?.response?.data?.message || 'No application matched those details.'; } finally { loading.value = false; }
};
onMounted(() => { if (reference.value && email.value) lookup(); });
useHead({ title: 'Check your Erranders application status', meta: [{ name: 'robots', content: 'noindex' }] });
</script>

<style scoped>
.status-page { --ink:#14110e; --paper:#fbf8f3; --line:#e7e2da; --accent:#f26a2e; min-height:100dvh; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.status-nav { max-width:1000px; margin:0 auto; padding:22px; display:flex; align-items:center; justify-content:space-between; }
.status-nav img, .status-footer img { height:31px; width:auto; }
.status-back { font-size:10px; font-weight:800; color:#6c655c; text-decoration:none; }
.status-main { max-width:760px; margin:0 auto; padding:65px 22px 80px; }
.status-kicker { margin:0 0 12px; color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.16em; text-transform:uppercase; }
.status-main h1 { margin:0; font-family:Georgia,serif; font-size:clamp(46px,8vw,76px); line-height:.95; letter-spacing:-.055em; font-weight:500; }
.status-main h1 em { color:var(--accent); font-style:italic; }
.status-lede { max-width:520px; margin:20px 0 0; font-size:13px; line-height:1.7; color:#6c655c; }
.status-form { display:grid; gap:14px; max-width:480px; margin-top:30px; }
.status-form label { display:grid; gap:6px; font-size:10px; font-weight:800; color:#45413c; }
.status-form input { border:1px solid var(--line); border-radius:11px; background:#fff; padding:12px; font-size:12px; outline:none; }
.status-form input:focus { border-color:var(--accent); box-shadow:0 0 0 3px rgba(242,106,46,.1); }
.status-primary { display:inline-flex; align-items:center; justify-content:center; gap:7px; border:0; border-radius:11px; background:var(--accent); padding:12px 16px; font-size:11px; font-weight:800; color:#fff; cursor:pointer; }
.status-primary:disabled { opacity:.6; }
.status-error { margin:0; border-radius:9px; background:#fff0ed; padding:10px; color:#b42318; font-size:10px; }
.status-timeline { display:grid; gap:0; margin-top:32px; border-left:1px solid var(--line); padding-left:22px; }
.status-step { position:relative; display:flex; gap:12px; padding:0 0 23px; }
.status-dot { position:absolute; left:-33px; display:grid; place-items:center; width:21px; height:21px; border-radius:50%; border:1px solid var(--line); background:var(--paper); color:#6c655c; font-size:9px; font-weight:800; }
.status-step.done .status-dot { background:var(--accent); border-color:var(--accent); color:#fff; }
.status-step.current .status-dot { box-shadow:0 0 0 4px rgba(242,106,46,.14); }
.status-step p { margin:0; font-size:12px; font-weight:800; }
.status-step small { display:block; margin-top:3px; font-size:10px; color:#6c655c; }
.status-meta { margin:4px 0 20px; font-size:10px; color:#6c655c; }
.status-ghost { display:inline-flex; border:1px solid var(--line); border-radius:10px; background:#fff; padding:10px 14px; font-size:10px; font-weight:800; color:var(--ink); text-decoration:none; }
.status-footer { max-width:1000px; margin:0 auto; padding:20px 22px 30px; border-top:1px solid var(--line); display:flex; justify-content:space-between; color:#6c655c; font-size:9px; }
@media (min-width:700px) { .status-main { padding-top:90px; } }
</style>
