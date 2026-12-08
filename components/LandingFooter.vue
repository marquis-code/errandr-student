<template>
  <footer class="site-footer">
    <div class="footer-ribbon" aria-hidden="true" />
    <div class="footer-glow" aria-hidden="true" />

    <div class="footer-inner">
      <div class="footer-cta">
        <div class="footer-cta-copy">
          <p class="footer-kicker">
            <span aria-hidden="true">✦</span>
            {{ isChristmasSeason ? 'Christmas on Erranders' : 'Erranders' }}
          </p>
          <h2>One less errand.<br /><span>One more moment.</span></h2>
        </div>
        <div class="footer-cta-actions">
          <NuxtLink to="/vendors" class="footer-btn is-gold">
            Order something
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink to="/errands/custom" class="footer-btn is-ghost">Send an errand</NuxtLink>
        </div>
      </div>

      <div class="footer-grid">
        <div class="footer-brand">
          <NuxtLink to="/" aria-label="Erranders home">
            <img :src="logoWhite" alt="Erranders" class="footer-logo" />
          </NuxtLink>
          <p class="footer-brand-line">
            Food, errands, meal plans and a place to sell what you no longer need.
          </p>
          <a
            href="https://www.instagram.com/erranders.official1/"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-social"
            aria-label="Erranders on Instagram"
          >
            <Instagram class="h-4 w-4" aria-hidden="true" />
            <span>@erranders.official1</span>
          </a>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Platform</p>
          <NuxtLink to="/vendors" class="footer-link">Food</NuxtLink>
          <NuxtLink to="/errands/custom" class="footer-link">Errands</NuxtLink>
          <NuxtLink to="/dashboard/recurring-orders" class="footer-link">Meal Autopilot</NuxtLink>
          <NuxtLink to="/market-pool" class="footer-link">Declutter</NuxtLink>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Company</p>
          <NuxtLink to="/about" class="footer-link">About us</NuxtLink>
          <NuxtLink to="/contact" class="footer-link">Contact</NuxtLink>
          <NuxtLink to="/faq" class="footer-link">FAQ</NuxtLink>
          <NuxtLink to="/christmas" class="footer-link">Christmas</NuxtLink>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Partners</p>
          <NuxtLink to="/vendor-signup" class="footer-link">Sell on Erranders</NuxtLink>
          <NuxtLink to="/dispatch" class="footer-link">Ride with us</NuxtLink>
          <a
            href="https://decluttered.erranders.org"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-link"
          >
            Student Barter
          </a>
          <NuxtLink to="/terms" class="footer-link">Terms</NuxtLink>
        </div>
      </div>

      <div class="footer-company">
        <div class="footer-company-main">
          <p class="footer-company-label">A product of</p>
          <p class="footer-company-name">ERRANDERS COMPANY LIMITED</p>
        </div>
        <p class="footer-company-note">
          Campus food, errands and student commerce — built for the way students actually live.
        </p>
      </div>

      <div class="footer-bottom">
        <p>© {{ year }} Erranders Company Limited. All rights reserved.</p>
        <div class="footer-legal">
          <NuxtLink to="/privacy">Privacy</NuxtLink>
          <span aria-hidden="true">·</span>
          <NuxtLink to="/refund">Refunds</NuxtLink>
          <span aria-hidden="true">·</span>
          <span class="footer-product">Product of ERRANDERS COMPANY LIMITED</span>
        </div>
      </div>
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
.site-footer {
  position: relative;
  overflow: hidden;
  margin-top: 48px;
  background:
    radial-gradient(circle at 78% 0%, rgba(245, 212, 138, 0.14), transparent 32%),
    radial-gradient(circle at 2% 100%, rgba(242, 106, 46, 0.12), transparent 36%),
    linear-gradient(135deg, #061f18 0%, #0b2d22 58%, #061f18 100%);
  color: #fff;
}

.footer-ribbon {
  height: 3px;
  background: linear-gradient(90deg, #d8a94e, #2f6b4f 45%, #d8a94e);
  opacity: 0.9;
}

.footer-glow {
  position: absolute;
  right: -120px;
  top: -150px;
  width: 420px;
  height: 420px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(245, 212, 138, 0.12), transparent 68%);
  pointer-events: none;
}

.footer-inner {
  position: relative;
  z-index: 1;
  max-width: 1180px;
  margin: 0 auto;
  padding: 48px 24px 22px;
}

.footer-cta {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  padding-bottom: 38px;
  border-bottom: 1px solid rgba(245, 212, 138, 0.18);
}

.footer-kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 12px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #f5d48a;
}

.footer-cta h2 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(34px, 4.4vw, 54px);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.04;
  color: #fff;
}

.footer-cta h2 span {
  color: #f5d48a;
  font-style: italic;
}

.footer-cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  flex: none;
}

.footer-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 12px 17px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.footer-btn.is-gold {
  background: #f5d48a;
  color: #08251b;
}

.footer-btn.is-gold:hover {
  background: #ffe5ab;
  transform: translateY(-1px);
}

.footer-btn.is-ghost {
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #fff;
}

.footer-btn.is-ghost:hover {
  border-color: rgba(245, 212, 138, 0.55);
  color: #f5d48a;
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 0.7fr));
  gap: 36px;
  padding: 38px 0;
}

.footer-brand {
  min-width: 0;
}

.footer-logo {
  height: 38px;
  width: auto;
  object-fit: contain;
}

.footer-brand-line {
  max-width: 30ch;
  margin: 15px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.55);
}

.footer-social {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 18px;
  padding: 7px 10px;
  border: 1px solid rgba(245, 212, 138, 0.24);
  border-radius: 999px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
  font-weight: 700;
  text-decoration: none;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.footer-social:hover {
  border-color: rgba(245, 212, 138, 0.55);
  color: #f5d48a;
}

.footer-heading {
  margin: 0 0 13px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #f5d48a;
}

.footer-link {
  display: block;
  width: fit-content;
  margin-bottom: 9px;
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.15s ease, transform 0.15s ease;
}

.footer-link:hover {
  color: #f5d48a;
  transform: translateX(2px);
}

.footer-company {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  padding: 24px 0;
  border-top: 1px solid rgba(245, 212, 138, 0.2);
  border-bottom: 1px solid rgba(245, 212, 138, 0.12);
}

.footer-company-main {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px 12px;
}

.footer-company-label {
  margin: 0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(245, 212, 138, 0.72);
}

.footer-company-name {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(18px, 2.4vw, 25px);
  font-weight: 500;
  letter-spacing: 0.03em;
  color: #f5d48a;
}

.footer-company-note {
  max-width: 34ch;
  margin: 0;
  font-size: 10px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.38);
  text-align: right;
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 20px;
  padding-top: 20px;
  color: rgba(255, 255, 255, 0.34);
  font-size: 9.5px;
}

.footer-bottom p {
  margin: 0;
}

.footer-legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.footer-legal a {
  color: rgba(255, 255, 255, 0.5);
  font-weight: 700;
  text-decoration: none;
}

.footer-legal a:hover {
  color: #f5d48a;
}

.footer-product {
  color: rgba(245, 212, 138, 0.6);
  font-weight: 700;
}

@media (max-width: 900px) {
  .footer-inner {
    padding: 38px 20px 20px;
  }

  .footer-cta {
    align-items: flex-start;
    flex-direction: column;
    gap: 20px;
    padding-bottom: 28px;
  }

  .footer-grid {
    grid-template-columns: 1.3fr 1fr;
    gap: 28px 20px;
    padding: 30px 0;
  }

  .footer-brand {
    grid-column: 1 / -1;
  }

  .footer-company {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
    padding: 20px 0;
  }

  .footer-company-note {
    max-width: 44ch;
    text-align: left;
  }
}

@media (max-width: 560px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
  }

  .footer-cta h2 {
    font-size: clamp(32px, 9vw, 42px);
  }

  .footer-cta-actions {
    width: 100%;
  }

  .footer-btn {
    flex: 1;
    justify-content: center;
  }

  .footer-company-name {
    font-size: 17px;
  }

  .footer-legal {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .footer-legal > span[aria-hidden] {
    display: none;
  }
}
</style>
