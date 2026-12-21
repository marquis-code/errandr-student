<template>
  <footer class="landing-footer">
    <div class="footer-shell">
      <section class="footer-cta">
        <div>
          <p class="footer-kicker"><span aria-hidden="true">✦</span>{{ isChristmasSeason ? 'Christmas on Erranders' : 'Erranders' }}</p>
          <h2>Making campus life easier,<br /><em>one errand at a time.</em></h2>
        </div>
        <div class="footer-cta-actions">
          <NuxtLink to="/vendors" class="footer-cta-primary">Order something <ArrowRight class="h-4 w-4" aria-hidden="true" /></NuxtLink>
          <NuxtLink to="/errands/custom" class="footer-cta-ghost">Send an errand</NuxtLink>
        </div>
      </section>

      <div class="footer-grid">
        <div class="footer-brand">
          <NuxtLink to="/" aria-label="Erranders home"><img :src="logoWhite" alt="Erranders" class="footer-logo" /></NuxtLink>
          <p>Food, errands, meal plans and a place to sell what you no longer need.</p>
          <a href="https://www.instagram.com/erranders.official1/" target="_blank" rel="noopener noreferrer" class="footer-social"><Instagram class="h-4 w-4" aria-hidden="true" /><span>@erranders.official1</span></a>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Platform</p>
          <NuxtLink to="/vendors">Food</NuxtLink>
          <NuxtLink to="/errands/custom">Errands</NuxtLink>
          <NuxtLink to="/dashboard/recurring-orders">Meal Autopilot</NuxtLink>
          <NuxtLink to="/market-pool">Declutter</NuxtLink>
          <a href="https://decluttered.up.railway.app/" target="_blank" rel="noopener noreferrer">Student Barter</a>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Company</p>
          <NuxtLink to="/about">About us</NuxtLink>
          <NuxtLink to="/careers">Careers</NuxtLink>
          <NuxtLink to="/contact">Contact</NuxtLink>
          <NuxtLink to="/faq">FAQ</NuxtLink>
          <NuxtLink to="/terms">Terms</NuxtLink>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Partners</p>
          <NuxtLink to="/vendor-signup">Sell on Erranders</NuxtLink>
          <NuxtLink to="/dispatch">Ride with us</NuxtLink>
        </div>
      </div>

      <div class="footer-features">
        <NuxtLink to="/christmas" class="footer-feature">
          <div><p class="footer-feature-kicker">Festive</p><h3>Christmas on Erranders</h3></div><ArrowRight class="h-4 w-4" aria-hidden="true" />
        </NuxtLink>
        <NuxtLink to="/wrapped" class="footer-feature">
          <div><p class="footer-feature-kicker">Your year</p><h3>Erranders Wrapped</h3></div><ArrowRight class="h-4 w-4" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="footer-bottom">
        <p>© {{ year }} Erranders Company Limited. All rights reserved.</p>
        <p class="footer-note">Campus food, errands and student commerce, built for the way students actually live.</p>
        <div class="footer-legal"><NuxtLink to="/privacy">Privacy</NuxtLink><NuxtLink to="/refund">Refunds</NuxtLink></div>
      </div>

      <div class="footer-watermark" aria-hidden="true">Erranders</div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ArrowRight, Instagram } from 'lucide-vue-next';
import logoWhite from '@/assets/img/logo-light-white.png';

const year = new Date().getFullYear();
const isChristmasSeason = computed(() => new Date().getMonth() === 11);
</script>

<style scoped>
.landing-footer { background: #14110e; color: #fbf8f3; padding: 18px 18px 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; overflow: hidden; }
.footer-shell { max-width: 1320px; margin: 0 auto; }
.footer-cta { display: flex; align-items: flex-end; justify-content: space-between; gap: 28px; border-radius: 26px; background: #f26a2e; color: #14110e; padding: 42px 44px; }
.footer-kicker { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 16px; font-size: 9px; font-weight: 900; letter-spacing: .17em; text-transform: uppercase; color: #14110e; }
.footer-kicker span { font-size: 13px; }
.footer-cta h2 { margin: 0; font-size: clamp(40px, 5vw, 68px); line-height: .96; letter-spacing: -.055em; font-weight: 900; }
.footer-cta h2 em { display: block; font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; letter-spacing: -.05em; color: #fff; }
.footer-cta-actions { display: flex; flex-wrap: wrap; gap: 8px; flex: none; padding-bottom: 5px; }
.footer-cta-primary, .footer-cta-ghost { display: inline-flex; align-items: center; gap: 7px; border-radius: 999px; padding: 12px 17px; font-size: 11px; font-weight: 800; text-decoration: none; }
.footer-cta-primary { background: #14110e; color: #fff; }
.footer-cta-primary:hover { background: #2a241f; }
.footer-cta-ghost { border: 1px solid rgba(20,17,14,.45); color: #14110e; }
.footer-cta-ghost:hover { background: rgba(20,17,14,.08); }

.footer-grid { display: grid; grid-template-columns: 1.55fr repeat(3, .75fr); gap: 36px; padding: 48px 10px 34px; }
.footer-brand { min-width: 0; }
.footer-logo { width: 185px; height: auto; display: block; }
.footer-brand > p { max-width: 290px; margin: 18px 0 0; font-size: 12px; line-height: 1.65; color: rgba(251,248,243,.55); }
.footer-social { display: inline-flex; align-items: center; gap: 7px; margin-top: 20px; border: 1px solid rgba(251,248,243,.17); border-radius: 999px; padding: 8px 11px; color: rgba(251,248,243,.7); font-size: 10px; font-weight: 700; text-decoration: none; }
.footer-social:hover { border-color: #f26a2e; color: #f26a2e; }
.footer-col { display: flex; flex-direction: column; gap: 9px; }
.footer-heading { margin: 2px 0 5px; color: #f26a2e; font-size: 8px; font-weight: 900; letter-spacing: .16em; text-transform: uppercase; }
.footer-col a { color: rgba(251,248,243,.82); font-size: 11px; font-weight: 600; text-decoration: none; }
.footer-col a:hover { color: #f26a2e; }

.footer-features { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 10px 38px; }
.footer-feature { display: flex; align-items: center; justify-content: space-between; gap: 18px; min-height: 78px; border: 1px solid rgba(251,248,243,.13); border-radius: 14px; padding: 15px 18px; color: #fff; text-decoration: none; transition: border-color .15s, background .15s; }
.footer-feature:hover { border-color: rgba(242,106,46,.65); background: rgba(242,106,46,.08); }
.footer-feature svg { color: #f26a2e; flex: none; }
.footer-feature-kicker { margin: 0 0 4px; color: #f26a2e; font-size: 8px; font-weight: 900; letter-spacing: .14em; text-transform: uppercase; }
.footer-feature h3 { margin: 0; font-size: 13px; font-weight: 800; }
.footer-bottom { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; border-top: 1px solid rgba(251,248,243,.13); padding: 20px 10px 24px; color: rgba(251,248,243,.45); font-size: 9px; }
.footer-note { max-width: 340px; margin: 0; line-height: 1.5; }
.footer-legal { display: flex; gap: 16px; }
.footer-legal a { color: rgba(251,248,243,.65); text-decoration: none; }
.footer-legal a:hover { color: #f26a2e; }
.footer-watermark { overflow: hidden; height: .78em; color: rgba(251,248,243,.055); font-size: clamp(115px, 22vw, 330px); font-weight: 900; line-height: .82; letter-spacing: -.08em; white-space: nowrap; user-select: none; }

@media (max-width: 850px) {
  .footer-cta { align-items: flex-start; flex-direction: column; padding: 30px 24px; }
  .footer-grid { grid-template-columns: 1fr 1fr; gap: 30px 22px; padding-top: 36px; }
  .footer-brand { grid-column: 1 / -1; }
}
@media (max-width: 540px) {
  .landing-footer { padding: 12px 12px 0; }
  .footer-cta { border-radius: 20px; padding: 25px 19px; }
  .footer-cta h2 { font-size: 40px; }
  .footer-cta-actions { width: 100%; }
  .footer-cta-primary, .footer-cta-ghost { flex: 1; justify-content: center; }
  .footer-grid { grid-template-columns: 1fr 1fr; gap: 26px 18px; padding-left: 6px; padding-right: 6px; }
  .footer-features { grid-template-columns: 1fr; padding-left: 6px; padding-right: 6px; }
  .footer-bottom { align-items: flex-start; flex-direction: column; padding-left: 6px; padding-right: 6px; }
  .footer-watermark { font-size: 115px; }
}
</style>
