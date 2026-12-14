<template>
  <div class="christmas-gift" :class="{ 'is-open': isOpen }" role="button" tabindex="0" aria-label="Open the Christmas gift" @click="openGift" @keydown.enter.prevent="openGift" @keydown.space.prevent="openGift">
    <div class="gift-shadow" />
    <div class="gift-glow" />

    <div class="gift-box" />
    <div class="gift-mouth" />
    <div class="gift-ribbon-v" />
    <div class="gift-ribbon-h" />

    <!-- Goodies fly out of the open box. -->
    <div class="gift-goodies">
      <span
        v-for="(goodie, index) in goodies"
        :key="index"
        class="gift-goodie"
        :style="{
          '--tx': goodie.x,
          '--ty': goodie.y,
          '--rot': goodie.rotate,
          '--delay': goodie.delay,
        }"
      >
        {{ goodie.emoji }}
      </span>
    </div>

    <!-- Lid + bow lift together, then settle back. -->
    <div class="gift-top">
      <div class="gift-lid" />
      <div class="gift-bow gift-bow-left" />
      <div class="gift-bow gift-bow-right" />
    </div>

    <div class="gift-tag">25</div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const isOpen = ref(false);

/**
 * Ten pieces of Christmas post that shoot out of the box: gifts, coupons,
 * stars, sweets and cash. Values are CSS custom properties read by the burst
 * keyframes — varied enough that it never looks like a single repeated sprite.
 */
const goodies = [
  { emoji: '🎁', x: '-104px', y: '-128px', rotate: '-32deg', delay: '0s' },
  { emoji: '🎟️', x: '-62px', y: '-158px', rotate: '18deg', delay: '0.04s' },
  { emoji: '⭐', x: '-18px', y: '-176px', rotate: '-12deg', delay: '0s' },
  { emoji: '💸', x: '34px', y: '-164px', rotate: '28deg', delay: '0.08s' },
  { emoji: '🎄', x: '88px', y: '-132px', rotate: '20deg', delay: '0.02s' },
  { emoji: '🍬', x: '112px', y: '-88px', rotate: '-24deg', delay: '0.1s' },
  { emoji: '✨', x: '-112px', y: '-84px', rotate: '14deg', delay: '0.06s' },
  { emoji: '🛍️', x: '58px', y: '-104px', rotate: '-18deg', delay: '0.12s' },
  { emoji: '🎉', x: '-40px', y: '-118px', rotate: '36deg', delay: '0.09s' },
  { emoji: '🍫', x: '12px', y: '-146px', rotate: '-8deg', delay: '0.05s' },
];

let startTimer: ReturnType<typeof setTimeout> | null = null;
let closeTimer: ReturnType<typeof setTimeout> | null = null;
let repeatTimer: ReturnType<typeof setInterval> | null = null;

const openGift = () => {
  // Reset first so the class change reliably restarts the CSS animations.
  isOpen.value = false;
  if (closeTimer) clearTimeout(closeTimer);
  startTimer = setTimeout(() => {
    isOpen.value = true;
    closeTimer = setTimeout(() => {
      isOpen.value = false;
    }, 2400);
  }, 50);
};

onMounted(() => {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (reduceMotion) return;

  // Open once shortly after landing, then every few seconds so a visitor who
  // lingers still catches it. Never blocks interaction — the box is decorative.
  startTimer = setTimeout(openGift, 1600);
  repeatTimer = setInterval(openGift, 11000);
});

onBeforeUnmount(() => {
  if (startTimer) clearTimeout(startTimer);
  if (closeTimer) clearTimeout(closeTimer);
  if (repeatTimer) clearInterval(repeatTimer);
});
</script>

<style scoped>
.christmas-gift {
  position: relative;
  width: 230px;
  height: 250px;
  transform: rotate(-3deg);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform .2s ease;
}
.christmas-gift:active { transform: rotate(-3deg) scale(.97); }
.christmas-gift:focus-visible { outline: 2px solid #f26a2e; outline-offset: 8px; border-radius: 22px; }

.gift-shadow {
  position: absolute;
  bottom: 2px;
  left: 30px;
  width: 170px;
  height: 24px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.38);
  filter: blur(9px);
}

.gift-box {
  position: absolute;
  z-index: 1;
  bottom: 16px;
  left: 32px;
  width: 166px;
  height: 138px;
  border-radius: 16px;
  background: linear-gradient(135deg, #d94a3c, #9f1f1a);
  box-shadow: inset -16px -18px 34px rgba(0, 0, 0, 0.22);
  transform-origin: 50% 100%;
}

/* Dark mouth of the open box, revealed when the lid lifts. */
.gift-mouth {
  position: absolute;
  z-index: 2;
  bottom: 136px;
  left: 42px;
  width: 146px;
  height: 22px;
  border-radius: 50%;
  background: radial-gradient(ellipse at 50% 45%, #3d0b06 0%, #240503 70%, transparent 100%);
}

.gift-glow {
  position: absolute;
  z-index: 3;
  bottom: 108px;
  left: 46px;
  width: 138px;
  height: 110px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(255, 214, 190, 0.92), rgba(242, 106, 46, 0.2) 52%, transparent 72%);
  filter: blur(10px);
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.christmas-gift.is-open .gift-glow {
  opacity: 1;
  transform: scale(1.15);
}

.gift-ribbon-v {
  position: absolute;
  z-index: 2;
  bottom: 16px;
  left: 103px;
  width: 24px;
  height: 166px;
  background: linear-gradient(180deg, #fff6ea, #ffe1ca);
}

.gift-ribbon-h {
  position: absolute;
  z-index: 2;
  bottom: 92px;
  left: 32px;
  width: 166px;
  height: 22px;
  background: linear-gradient(90deg, #fff6ea, #ffffff, #ffe1ca);
}

/* Lid and bow are one rigid piece so the lid reads as physically lifting off. */
.gift-top {
  position: absolute;
  z-index: 5;
  inset: 0;
  transform-origin: 50% 76%;
}

.gift-lid {
  position: absolute;
  bottom: 144px;
  left: 20px;
  width: 190px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, #ef6454, #b5261f);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}

.gift-bow {
  position: absolute;
  bottom: 172px;
  width: 56px;
  height: 46px;
  border: 11px solid #fff1e6;
  background: transparent;
}

.gift-bow-left {
  left: 62px;
  border-radius: 62% 38% 52% 48%;
  transform: rotate(-20deg);
}

.gift-bow-right {
  right: 62px;
  border-radius: 38% 62% 48% 52%;
  transform: rotate(20deg);
}

.gift-tag {
  position: absolute;
  z-index: 6;
  right: 4px;
  bottom: 34px;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 16px;
  background: #f26a2e;
  color: #fff;
  font-size: 21px;
  font-weight: 900;
  transform: rotate(7deg);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
}

.gift-goodies {
  position: absolute;
  z-index: 6;
  left: 50%;
  bottom: 152px;
  width: 0;
  height: 0;
  pointer-events: none;
  transform: scale(1.14);
  transform-origin: 50% 100%;
}

.gift-goodie {
  position: absolute;
  left: 0;
  bottom: 0;
  font-size: 29px;
  line-height: 1;
  opacity: 0;
  transform: translate(-50%, 0) scale(0.35);
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.18));
  will-change: transform, opacity;
}

/* ── The burst ─────────────────────────────────────────────────────── */
.christmas-gift.is-open .gift-top {
  animation: gift-top-open 2.1s cubic-bezier(0.3, 0.9, 0.35, 1) both;
}

.christmas-gift.is-open .gift-box {
  animation: gift-box-pop 2.1s cubic-bezier(0.3, 0.9, 0.35, 1) both;
}

.christmas-gift.is-open .gift-tag {
  animation: gift-tag-swing 1.1s ease-in-out 2;
}

.christmas-gift.is-open .gift-goodie {
  animation: gift-goodie-burst 2.1s cubic-bezier(0.18, 0.89, 0.32, 1.18) var(--delay) both;
}

@keyframes gift-top-open {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  18% {
    transform: translateY(-58px) rotate(-7deg);
  }
  72% {
    transform: translateY(-50px) rotate(-5deg);
  }
}

@keyframes gift-box-pop {
  0%,
  100% {
    transform: scale(1);
  }
  12% {
    transform: scale(1.05, 0.96);
  }
  24% {
    transform: scale(0.98, 1.03);
  }
}

@keyframes gift-tag-swing {
  0%,
  100% {
    transform: rotate(7deg);
  }
  35% {
    transform: rotate(18deg);
  }
  70% {
    transform: rotate(-2deg);
  }
}

@keyframes gift-goodie-burst {
  0% {
    opacity: 0;
    transform: translate(-50%, 0) scale(0.35) rotate(0deg);
  }
  14% {
    opacity: 1;
  }
  58% {
    opacity: 1;
    transform: translate(calc(-50% + var(--tx)), var(--ty)) scale(1.05) rotate(var(--rot));
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--tx)), calc(var(--ty) + 34px)) scale(0.9)
      rotate(calc(var(--rot) + 48deg));
  }
}

/* On phones the copy sits directly above the box; a full burst would fly through the
   text. Keep the lid-and-glow moment and skip the goodies on small screens. */
@media (max-width: 860px) {
  .gift-goodie {
    display: block;
    font-size: 26px;
  }

  .gift-goodies {
    bottom: 132px;
    transform: scale(1);
    transform-origin: 50% 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .christmas-gift.is-open .gift-top,
  .christmas-gift.is-open .gift-box,
  .christmas-gift.is-open .gift-tag,
  .christmas-gift.is-open .gift-goodie {
    animation: none;
  }

  .christmas-gift .gift-glow {
    transition: none;
  }
}
</style>
