<template>
  <div class="apply-page">
    <header class="apply-nav"><NuxtLink to="/careers"><img :src="logo" alt="Erranders" /></NuxtLink><NuxtLink to="/careers" class="apply-back">← All roles</NuxtLink></header>

    <main v-if="loading" class="apply-state">Loading role…</main>
    <main v-else-if="error" class="apply-state"><h1>This role isn’t available.</h1><p>It may have closed. See the other open roles.</p><NuxtLink to="/careers" class="apply-primary">Browse careers</NuxtLink></main>
    <main v-else-if="success" class="apply-success"><p class="apply-kicker">Application received</p><h1>You’re in the<br /><em>queue.</em></h1><p>We sent a confirmation to {{ form.email }}. Keep this reference to check your status.</p><div class="apply-reference">{{ success }}</div><div class="apply-success-actions"><NuxtLink :to="`/careers/status?reference=${success}`" class="apply-primary">Check status <ArrowRight class="h-4 w-4" /></NuxtLink><NuxtLink to="/careers" class="apply-ghost">See other roles</NuxtLink></div></main>

    <main v-else-if="opening" class="apply-layout">
      <section class="apply-intro">
        <NuxtLink to="/careers" class="apply-back">← All roles</NuxtLink>
        <p class="apply-kicker">{{ opening.campus?.shortName }} · {{ employment(opening.employmentType) }}</p>
        <h1>{{ opening.title }}</h1>
        <p class="apply-dept">{{ opening.department }} · {{ opening.location || [opening.campus?.city, opening.campus?.state].filter(Boolean).join(', ') }}</p>
        <div class="apply-copy"><p>{{ opening.description }}</p><template v-if="opening.requirements"><h2>What we’re looking for</h2><p>{{ opening.requirements }}</p></template></div>
        <div class="apply-note"><span>✦</span><p>This is an official Erranders application. There is no fee, no DM required, and every applicant gets a status page.</p></div>
      </section>

      <section class="apply-form-wrap">
        <div class="apply-form-head"><p class="apply-kicker">Apply for this role</p><h2>Tell us about you.</h2><p>Fields marked * are required. Your CV is uploaded securely.</p></div>
        <form class="apply-form" @submit.prevent="submit">
          <div class="apply-grid"><label>First name *<input v-model.trim="form.firstName" required autocomplete="given-name" /></label><label>Last name *<input v-model.trim="form.lastName" required autocomplete="family-name" /></label></div>
          <label>Email address *<input v-model.trim="form.email" type="email" required autocomplete="email" /></label>
          <label>Phone number<input v-model.trim="form.phone" type="tel" autocomplete="tel" placeholder="080..." /></label>
          <label>CV / résumé *<span class="apply-upload" :class="{ 'has-file': resumeName }"><input type="file" accept=".pdf,.doc,.docx" required @change="pickResume" /><span>{{ resumeUploading ? 'Uploading…' : resumeName || 'Upload PDF or Word document (max 10MB)' }}</span><Paperclip class="h-4 w-4" /></span></label>
          <label>Portfolio / LinkedIn <span class="apply-optional">(optional)</span><input v-model.trim="form.portfolioUrl" type="url" placeholder="https://" /></label>
          <label v-for="field in opening.formFields || []" :key="field.key">{{ field.label }} <span v-if="field.required">*</span><textarea v-if="field.type === 'textarea'" v-model="answers[field.key]" :required="field.required" :placeholder="field.placeholder || ''" rows="4" /><select v-else-if="field.type === 'select'" v-model="answers[field.key]" :required="field.required"><option value="">Select an option</option><option v-for="option in field.options || []" :key="option" :value="option">{{ option }}</option></select><input v-else v-model="answers[field.key]" :type="field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text'" :required="field.required" :placeholder="field.placeholder || ''" /></label>
          <label class="apply-consent"><input v-model="consent" type="checkbox" required /><span>I confirm the information is accurate and consent to Erranders processing it for recruitment.</span></label>
          <p v-if="submitError" class="apply-error">{{ submitError }}</p>
          <button type="submit" class="apply-primary apply-submit" :disabled="submitting || resumeUploading">{{ submitting ? 'Submitting application…' : 'Submit application' }} <ArrowRight class="h-4 w-4" /></button>
        </form>
      </section>
    </main>

    <footer class="apply-footer"><img :src="logo" alt="Erranders" /><span>People &amp; Operations · people@erranders.org</span></footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowRight, Paperclip } from 'lucide-vue-next';
import logo from '@/assets/img/logo-light.png';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

definePageMeta({ layout: false });
const route = useRoute();
const loading = ref(true);
const error = ref(false);
const opening = ref<any>(null);
const submitting = ref(false);
const submitError = ref('');
const success = ref('');
const consent = ref(false);
const resumeName = ref('');
const resumeUploading = ref(false);
const resumeUrl = ref('');
const form = reactive({ firstName: '', lastName: '', email: '', phone: '', portfolioUrl: '' });
const answers = reactive<Record<string, any>>({});
const employment = (value: string) => String(value || 'role').replace(/_/g, ' ');

const pickResume = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  resumeName.value = file.name;
  resumeUploading.value = true;
  try {
    const body = new FormData();
    body.append('file', file);
    const { data } = await GATEWAY_ENDPOINT.post('/upload?resourceType=raw', body, { headers: { 'Content-Type': 'multipart/form-data' } });
    resumeUrl.value = data?.url || data?.imageUrl || '';
    if (!resumeUrl.value) throw new Error('Upload failed');
  } catch {
    resumeName.value = '';
    submitError.value = 'Could not upload your CV. Please try again.';
  } finally {
    resumeUploading.value = false;
  }
};

const submit = async () => {
  if (!consent.value) { submitError.value = 'Please accept the privacy consent.'; return; }
  if (!resumeUrl.value) { submitError.value = 'Please upload your CV.'; return; }
  submitting.value = true;
  submitError.value = '';
  try {
    const { data } = await GATEWAY_ENDPOINT.post('/people/public/applications', {
      openingId: opening.value._id,
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      portfolioUrl: form.portfolioUrl,
      resumeUrl: resumeUrl.value,
      answers,
      source: 'careers-page',
    });
    success.value = data?.reference || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e: any) {
    submitError.value = e?.response?.data?.message || 'Could not submit your application. Please try again.';
  } finally {
    submitting.value = false;
  }
};

onMounted(async () => {
  try {
    const { data } = await GATEWAY_ENDPOINT.get(`/people/public/openings/${route.params.slug}`);
    opening.value = data;
  } catch { error.value = true; } finally { loading.value = false; }
});
useHead(() => ({ title: opening.value ? `${opening.value.title} — Erranders Careers` : 'Erranders Careers', meta: [{ name: 'description', content: opening.value?.description || 'Apply for a role at Erranders.' }] }));
</script>

<style scoped>
.apply-page { --ink:#14110e; --paper:#fbf8f3; --line:#e7e2da; --accent:#f26a2e; min-height:100dvh; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.apply-nav { max-width:1180px; margin:0 auto; padding:21px 22px; display:flex; align-items:center; justify-content:space-between; }
.apply-nav img, .apply-footer img { height:31px; width:auto; }
.apply-back { font-size:10px; font-weight:800; color:#6c655c; text-decoration:none; }
.apply-layout { max-width:1180px; margin:0 auto; padding:32px 22px 60px; display:grid; gap:44px; }
.apply-kicker { margin:0 0 12px; color:var(--accent); font-size:9px; font-weight:900; letter-spacing:.16em; text-transform:uppercase; }
.apply-intro h1 { margin:0; font-family:Georgia,serif; font-size:clamp(44px,7vw,76px); line-height:.95; letter-spacing:-.05em; font-weight:500; }
.apply-dept { margin:12px 0 0; font-size:11px; color:#6c655c; font-weight:700; }
.apply-copy { margin-top:30px; max-width:520px; font-size:13px; line-height:1.7; color:#6c655c; white-space:pre-line; }
.apply-copy h2 { margin:24px 0 7px; font-family:Georgia,serif; font-size:24px; color:var(--ink); font-weight:500; }
.apply-copy p { margin:0; }
.apply-note { display:flex; gap:10px; max-width:520px; margin-top:28px; padding:14px; border:1px solid var(--line); border-radius:14px; background:#fff; font-size:10px; line-height:1.6; color:#6c655c; }
.apply-note span { color:var(--accent); }
.apply-form-wrap { background:#fff; border:1px solid var(--line); border-radius:22px; padding:24px; box-shadow:0 24px 60px -45px rgba(20,17,14,.5); }
.apply-form-head h2 { margin:0; font-family:Georgia,serif; font-size:36px; font-weight:500; letter-spacing:-.04em; }
.apply-form-head > p:last-child { margin:7px 0 0; font-size:11px; color:#6c655c; }
.apply-form { display:grid; gap:14px; margin-top:23px; }
.apply-form label { display:grid; gap:6px; font-size:10px; font-weight:800; color:#45413c; }
.apply-form input:not([type]), .apply-form input[type=text], .apply-form input[type=email], .apply-form input[type=tel], .apply-form input[type=url], .apply-form input[type=number], .apply-form textarea, .apply-form select { width:100%; border:1px solid var(--line); border-radius:11px; background:#fbf8f3; padding:11px 12px; font-size:12px; color:var(--ink); outline:none; font-family:inherit; }
.apply-form textarea { resize:vertical; }
.apply-form input:focus, .apply-form textarea:focus, .apply-form select:focus { border-color:var(--accent); background:#fff; box-shadow:0 0 0 3px rgba(242,106,46,.1); }
.apply-grid { display:grid; gap:14px; }
.apply-optional { color:#a39b90; font-weight:500; }
.apply-upload { position:relative; display:flex; align-items:center; justify-content:space-between; gap:10px; border:1px dashed #cfc8be; border-radius:11px; padding:12px; color:#6c655c; font-size:10px; font-weight:600; cursor:pointer; }
.apply-upload.has-file { border-color:var(--accent); color:var(--accent); }
.apply-upload input { position:absolute; inset:0; opacity:0; cursor:pointer; }
.apply-consent { display:flex !important; grid-template-columns:auto 1fr; align-items:start; gap:8px !important; font-size:10px !important; font-weight:500 !important; color:#6c655c !important; line-height:1.5; }
.apply-consent input { width:14px; height:14px; margin-top:2px; accent-color:var(--accent); }
.apply-primary, .apply-ghost { display:inline-flex; align-items:center; justify-content:center; gap:7px; border-radius:11px; padding:12px 16px; font-size:11px; font-weight:800; text-decoration:none; border:0; cursor:pointer; }
.apply-primary { background:var(--accent); color:#fff; }
.apply-primary:disabled { opacity:.55; cursor:wait; }
.apply-ghost { background:#fff; color:var(--ink); border:1px solid var(--line); }
.apply-submit { width:100%; margin-top:5px; }
.apply-error { margin:0; border-radius:9px; background:#fff0ed; padding:10px; color:#b42318; font-size:10px; line-height:1.5; }
.apply-state, .apply-success { max-width:680px; margin:0 auto; padding:80px 22px; }
.apply-state h1, .apply-success h1 { margin:0; font-family:Georgia,serif; font-size:52px; font-weight:500; line-height:.95; letter-spacing:-.05em; }
.apply-success h1 em { color:var(--accent); font-style:italic; }
.apply-state p, .apply-success p { max-width:440px; margin:18px 0; font-size:13px; line-height:1.65; color:#6c655c; }
.apply-reference { display:inline-block; border:1px solid var(--line); border-radius:10px; background:#fff; padding:12px 15px; font-family:monospace; font-size:16px; font-weight:800; letter-spacing:.05em; }
.apply-success-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:22px; }
.apply-footer { max-width:1180px; margin:0 auto; padding:20px 22px 30px; border-top:1px solid var(--line); display:flex; justify-content:space-between; gap:12px; color:#6c655c; font-size:9px; }
@media (min-width:800px) { .apply-layout { grid-template-columns:.95fr 1.05fr; align-items:start; padding-top:50px; } .apply-form-wrap { padding:30px; position:sticky; top:20px; } .apply-grid { grid-template-columns:1fr 1fr; } }
</style>
