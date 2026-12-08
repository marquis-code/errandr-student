<template>
  <section v-if="visible" class="xmas-hero">
    <div class="xmas-snow" aria-hidden="true">
      <span
        v-for="(flake, index) in flakes"
        :key="index"
        :style="{
          left: flake.left + '%',
          width: flake.size + 'px',
          height: flake.size + 'px',
          opacity: flake.opacity,
          animationDelay: flake.delay + 's',
          animationDuration: flake.duration + 's',
        }"
      />
    </div>

    <div class="xmas-copy">
      <p class="xmas-eyebrow"><span aria-hidden="true">✦</span> Erranders Christmas 2026</p>
      <h2>Christmas on campus,<br /><span>handled.</span></h2>
      <p class="xmas-body">
        Food runs, last-minute gifts and the errands nobody has time for — before the holidays
        close in.
      </p>

      <div class="xmas-actions">
        <NuxtLink to="/vendors" class="xmas-cta">
          Order for Christmas
          <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </NuxtLink>
        <NuxtLink to="/errands/custom" class="xmas-ghost">Send a Christmas errand</NuxtLink>
      </div>

      <div class="xmas-meta">
        <span class="xmas-chip">🎄 {{ countdownLabel }}</span>
        <span>Holiday service hours may vary · check vendor availability</span>
      </div>
    </div>

    <div class="xmas-art" aria-hidden="true">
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
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowRight } from 'lucide-vue-next';

const today = ref<Date | null>(null);
const visible = computed(() => {
  const now = today.value;
  return !!now && now.getMonth() === 11 && now.getDate() <= 26;
});

const countdownLabel = computed(() => {
  const now = today.value;
  if (!now) return 'December';
  const christmas = new Date(now.getFullYear(), 11, 25);
  const days = Math.max(0, Math.ceil((christmas.getTime() - now.getTime()) / 86400000));
  return days === 0 ? 'Merry Christmas' : `${days} day${days === 1 ? '' : 's'} to Christmas`;
});

const flakes = Array.from({ length: 16 }, (_, index) => ({
  left: (index * 61) % 100,
  size: 3 + (index % 3) * 2,
  opacity: 0.25 + (index % 4) * 0.13,
  delay: (index * 1.7) % 9,
  duration: 9 + (index % 5) * 2,
}));

onMounted(() => {
  today.value = new Date();
});
</script>

<style scoped>
.xmas-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 148px;
  gap: 16px;
  overflow: hidden;
  padding: 22px;
  border: 1px solid rgba(245, 212, 138, 0.32);
  border-radius: 22px;
  background:
    radial-gradient(circle at 86% 18%, rgba(245, 212, 138, 0.16), transparent 34%),
    radial-gradient(circle at 12% 110%, rgba(242, 106, 46, 0.18), transparent 42%),
    linear-gradient(125deg, #0a2a21 0%, #124a35 52%, #0a2a21 100%);
  color: #fff;
  box-shadow: 0 18px 40px rgba(10, 42, 33, 0.18);
}

.xmas-snow {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.xmas-snow span {
  position: absolute;
  top: -8px;
  border-radius: 999px;
  background: #fff;
  filter: blur(0.2px);
  animation-name: xmas-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes xmas-fall {
  to {
    transform: translate3d(18px, 360px, 0);
  }
}

.xmas-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.xmas-eyebrow {
  margin: 0;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: #f5d48a;
}

.xmas-copy h2 {
  margin: 0;
  font-size: clamp(23px, 4vw, 31px);
  font-weight: 850;
  letter-spacing: -0.035em;
  line-height: 1.03;
  color: #fff;
}

.xmas-copy h2 span {
  color: #f5d48a;
}

.xmas-body {
  max-width: 42ch;
  margin: 1px 0 2px;
  font-size: 12.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.7);
}

.xmas-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.xmas-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 13px;
  border-radius: 10px;
  background: #f5d48a;
  color: #0a2a21;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
}

.xmas-cta:hover {
  background: #ffe6ae;
}

.xmas-ghost {
  display: inline-flex;
  align-items: center;
  padding: 9px 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.86);
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: none;
}

.xmas-ghost:hover {
  border-color: rgba(245, 212, 138, 0.5);
  color: #f5d48a;
}

.xmas-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 10px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.55);
}

.xmas-chip {
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(245, 212, 138, 0.12);
  color: #f5d48a;
  font-weight: 800;
}

/* Gift box, drawn in CSS so it stays crisp and needs no asset. */
.xmas-art {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
}

.gift {
  position: relative;
  width: 120px;
  height: 128px;
}

.gift-shadow {
  position: absolute;
  bottom: 2px;
  left: 12px;
  width: 96px;
  height: 14px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.3);
  filter: blur(5px);
}

.gift-box {
  position: absolute;
  bottom: 10px;
  left: 12px;
  width: 96px;
  height: 74px;
  border-radius: 10px;
  background: linear-gradient(135deg, #e2493c, #a9231c);
  box-shadow: inset -10px -12px 22px rgba(0, 0, 0, 0.18);
}

.gift-lid {
  position: absolute;
  bottom: 76px;
  left: 6px;
  width: 108px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(135deg, #ee5a4d, #b72b23);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.22);
}

.gift-ribbon-v {
  position: absolute;
  bottom: 10px;
  left: 52px;
  width: 16px;
  height: 88px;
  background: linear-gradient(180deg, #ffe3a8, #e8bd6f);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05);
}

.gift-ribbon-h {
  position: absolute;
  bottom: 48px;
  left: 12px;
  width: 96px;
  height: 14px;
  background: linear-gradient(90deg, #f7d795, #ffe8b8, #f0c879);
}

.gift-bow {
  position: absolute;
  bottom: 88px;
  width: 34px;
  height: 30px;
  border: 7px solid #f5d48a;
  background: transparent;
}

.gift-bow-left {
  left: 30px;
  border-radius: 60% 40% 50% 50%;
  transform: rotate(-18deg);
}

.gift-bow-right {
  right: 30px;
  border-radius: 40% 60% 50% 50%;
  transform: rotate(18deg);
}

.gift-tag {
  position: absolute;
  right: -4px;
  bottom: 22px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #f5d48a;
  color: #0a2a21;
  font-size: 13px;
  font-weight: 900;
  transform: rotate(6deg);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.18);
}

@media (max-width: 639px) {
  .xmas-hero {
    grid-template-columns: 1fr;
    padding: 18px;
    border-radius: 18px;
  }

  .xmas-art {
    position: absolute;
    right: -16px;
    bottom: -18px;
    opacity: 0.4;
    transform: scale(0.82);
    transform-origin: bottom right;
  }

  .xmas-copy {
    gap: 6px;
  }

  .xmas-body {
    max-width: 32ch;
    padding-right: 54px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .xmas-snow {
    display: none;
  }
}
</style>
