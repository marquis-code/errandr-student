<template>
  <div class="onboard-page">
    <header class="onboard-nav"><NuxtLink to="/"><img :src="logo" alt="Erranders" /></NuxtLink><span>Team onboarding</span></header>
    <main v-if="loading" class="onboard-state">Opening your onboarding…</main>
    <main v-else-if="error" class="onboard-state"><h1>This link isn’t valid.</h1><p>Ask your People lead for a fresh onboarding link.</p></main>
    <main v-else class="onboard-main">
      <p class="onboard-kicker">Welcome to Erranders</p>
      <h1>{{ staff.firstName }}, let’s get<br /><em>you started.</em></h1>
      <p class="onboard-lede">{{ staff.role }} · {{ staff.campus?.shortName }}. Complete the tasks and sign your documents below.</p>

      <section class="onboard-card">
        <div class="onboard-card-head"><div><p class="onboard-label">Your checklist</p><h2>{{ doneCount }}/{{ tasks.length }} complete</h2></div><div class="onboard-ring">{{ tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0 }}%</div></div>
        <div class="onboard-tasks"><button v-for="task in tasks" :key="task._id" class="onboard-task" :class="{ done: task.done }" @click="toggleTask(task)"><span>{{ task.done ? '✓' : '○' }}</span><span>{{ task.title }}</span></button></div>
      </section>

      <section class="onboard-card">
        <p class="onboard-label">Documents to sign</p>
        <div class="onboard-docs"><div v-for="doc in documents" :key="doc._id" class="onboard-doc"><div><p>{{ doc.title }}</p><span v-if="doc.status === 'signed'">Signed{{ doc.signedName ? ' · ' + doc.signedName : '' }}</span><span v-else>Awaiting your signature</span></div><a v-if="doc.url" :href="doc.url" target="_blank" class="onboard-open">Open</a><button v-if="doc.status !== 'signed'" class="onboard-sign" @click="openSign(doc)">Sign</button><template v-else><a :href="certificateUrl(doc)" target="_blank" class="onboard-open">Certificate</a><span class="onboard-signed">✓</span></template></div><p v-if="!documents.length" class="onboard-muted">No documents to sign yet.</p></div>
      </section>

      <section class="onboard-card onboard-meta"><div><p class="onboard-label">Campus</p><p>{{ staff.campus?.name }}</p></div><div><p class="onboard-label">Shift</p><p>{{ staff.shiftStart || '09:00' }}–{{ staff.shiftEnd || '17:00' }}</p></div><div><p class="onboard-label">Start date</p><p>{{ staff.startDate ? new Date(staff.startDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }) : 'To be confirmed' }}</p></div></section>
    </main>

    <div v-if="signDoc" class="onboard-modal" @click.self="signDoc = null"><div class="onboard-modal-card"><p class="onboard-label">Sign document</p><h2>{{ signDoc.title }}</h2><p>Type your full name to sign this document. This records your acceptance.</p><input v-model.trim="signName" placeholder="Full name" /><p v-if="signError" class="onboard-error">{{ signError }}</p><div class="onboard-modal-actions"><button class="onboard-ghost" @click="signDoc = null">Cancel</button><button class="onboard-primary" :disabled="signing" @click="sign">{{ signing ? 'Signing…' : 'Sign document' }}</button></div></div></div>
    <footer class="onboard-footer"><img :src="logo" alt="Erranders" /><span>People &amp; Operations · people@erranders.org</span></footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import logo from '@/assets/img/logo-light.png';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

definePageMeta({ layout: false });
const route = useRoute();
const loading = ref(true);
const error = ref(false);
const staff = ref<any>(null);
const documents = ref<any[]>([]);
const signDoc = ref<any>(null);
const signName = ref('');
const signError = ref('');
const signing = ref(false);
const tasks = computed(() => staff.value?.onboardingTasks || []);
const doneCount = computed(() => tasks.value.filter((t: any) => t.done).length);
const load = async () => { loading.value = true; try { const { data } = await GATEWAY_ENDPOINT.get(`/people/public/onboarding/${route.params.token}`); staff.value = data.staff; documents.value = data.documents || []; } catch { error.value = true; } finally { loading.value = false; } };
const certificateUrl = (doc: any) => `${GATEWAY_ENDPOINT.defaults.baseURL}/people/public/onboarding/${route.params.token}/documents/${doc._id}/certificate`;
const toggleTask = async (task: any) => { try { await GATEWAY_ENDPOINT.patch(`/people/public/onboarding/${route.params.token}/tasks/${task._id}`, { done: !task.done }); await load(); } catch { /* keep state */ } };
const openSign = (doc: any) => { signDoc.value = doc; signName.value = ''; signError.value = ''; };
const sign = async () => {
  if (!signName.value) { signError.value = 'Type your full name to sign.'; return; }
  signing.value = true;
  try { await GATEWAY_ENDPOINT.post(`/people/public/onboarding/${route.params.token}/documents/${signDoc.value._id}/sign`, { name: signName.value }); signDoc.value = null; await load(); } catch (e: any) { signError.value = e?.response?.data?.message || 'Could not sign. Try again.'; } finally { signing.value = false; }
};
onMounted(load);
useHead({ title: 'Erranders team onboarding', meta: [{ name: 'robots', content: 'noindex' }] });
</script>

<style scoped>
.onboard-page { --ink:#14110e; --paper:#fbf8f3; --line:#e7e2da; --accent:#f26a2e; min-height:100dvh; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.onboard-nav { max-width:980px; margin:0 auto; padding:22px; display:flex; align-items:center; justify-content:space-between; color:#6c655c; font-size:9px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; }
.onboard-nav img, .onboard-footer img { height:31px; width:auto; }
.onboard-main { max-width:760px; margin:0 auto; padding:55px 22px 70px; }
.onboard-kicker { margin:0 0 12px; color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.16em; text-transform:uppercase; }
.onboard-main h1 { margin:0; font-family:Georgia,serif; font-size:clamp(44px,8vw,72px); line-height:.95; letter-spacing:-.05em; font-weight:500; }
.onboard-main h1 em { color:var(--accent); font-style:italic; }
.onboard-lede { max-width:520px; margin:18px 0 0; font-size:13px; line-height:1.7; color:#6c655c; }
.onboard-card { margin-top:20px; border:1px solid var(--line); border-radius:18px; background:#fff; padding:19px; }
.onboard-card-head { display:flex; align-items:center; justify-content:space-between; gap:14px; }
.onboard-label { margin:0 0 5px; font-size:8px; font-weight:900; letter-spacing:.15em; text-transform:uppercase; color:#6c655c; }
.onboard-card h2 { margin:0; font-size:17px; font-weight:900; }
.onboard-ring { display:grid; place-items:center; width:44px; height:44px; border:3px solid var(--accent); border-radius:50%; color:var(--accent); font-size:10px; font-weight:900; }
.onboard-tasks { display:grid; gap:6px; margin-top:15px; }
.onboard-task { display:flex; align-items:center; gap:10px; border:1px solid var(--line); border-radius:10px; background:#fff; padding:11px; text-align:left; font-size:11px; color:var(--ink); cursor:pointer; }
.onboard-task span:first-child { color:#a39b90; font-size:15px; }
.onboard-task.done { background:#f1faf5; border-color:#c9e8d7; color:#22734b; }
.onboard-task.done span:first-child { color:#22734b; }
.onboard-docs { display:grid; gap:7px; margin-top:8px; }
.onboard-doc { display:flex; align-items:center; gap:8px; border:1px solid var(--line); border-radius:10px; padding:11px; }
.onboard-doc > div { flex:1; min-width:0; }
.onboard-doc p { margin:0; font-size:11px; font-weight:800; }
.onboard-doc span { display:block; margin-top:2px; font-size:9px; color:#6c655c; }
.onboard-open { font-size:9px; font-weight:800; color:#6c655c; text-decoration:none; }
.onboard-sign { border:0; border-radius:7px; background:var(--accent); padding:7px 9px; font-size:9px; font-weight:800; color:#fff; cursor:pointer; }
.onboard-signed { color:#22734b; font-weight:900; }
.onboard-muted { margin:4px 0 0; font-size:11px; color:#6c655c; }
.onboard-meta { display:grid; gap:15px; grid-template-columns:1fr 1fr; }
.onboard-meta p:last-child { margin:0; font-size:11px; font-weight:700; }
.onboard-state { max-width:680px; margin:0 auto; padding:80px 22px; }
.onboard-state h1 { margin:0; font-family:Georgia,serif; font-size:50px; line-height:.95; font-weight:500; }
.onboard-state p { color:#6c655c; font-size:12px; }
.onboard-modal { position:fixed; inset:0; z-index:50; display:flex; align-items:end; justify-content:center; background:rgba(20,17,14,.45); padding:0; backdrop-filter:blur(4px); }
.onboard-modal-card { width:100%; max-width:440px; border-radius:20px 20px 0 0; background:#fff; padding:24px; }
.onboard-modal-card h2 { margin:0; font-family:Georgia,serif; font-size:28px; font-weight:500; }
.onboard-modal-card > p { margin:9px 0 0; font-size:11px; line-height:1.6; color:#6c655c; }
.onboard-modal-card input { margin-top:15px; width:100%; border:1px solid var(--line); border-radius:10px; background:var(--paper); padding:11px; font-size:12px; outline:none; }
.onboard-modal-actions { display:flex; gap:8px; margin-top:15px; }
.onboard-primary, .onboard-ghost { flex:1; border:0; border-radius:10px; padding:11px; font-size:10px; font-weight:800; cursor:pointer; }
.onboard-primary { background:var(--accent); color:#fff; }
.onboard-primary:disabled { opacity:.6; }
.onboard-ghost { background:#f5f1ea; color:var(--ink); }
.onboard-error { color:#b42318 !important; }
.onboard-footer { max-width:980px; margin:0 auto; padding:20px 22px 30px; border-top:1px solid var(--line); display:flex; justify-content:space-between; color:#6c655c; font-size:9px; }
@media (min-width:640px) { .onboard-modal { align-items:center; padding:20px; } .onboard-modal-card { border-radius:20px; } .onboard-meta { grid-template-columns:repeat(3,1fr); } }
</style>
