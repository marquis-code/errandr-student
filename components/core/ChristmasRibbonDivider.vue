<template>
  <div v-if="isChristmasSeason" class="xmas-divider" aria-hidden="true">
    <svg viewBox="0 0 1200 34" preserveAspectRatio="none">
      <path class="ribbon-green" d="M0 22C200 10 420 10 600 18s400 10 600-2" />
      <path class="ribbon-gold" d="M0 17C200 5 420 5 600 13s400 10 600-2" />
    </svg>
    <span class="divider-bow">
      <i class="bow-left" />
      <i class="bow-right" />
      <i class="bow-knot" />
      <i class="bow-tail bow-tail-left" />
      <i class="bow-tail bow-tail-right" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const isChristmasSeason = computed(() => new Date().getMonth() === 11);
</script>

<style scoped>
.xmas-divider {
  position: relative;
  width: min(1180px, calc(100% - 40px));
  height: 34px;
  margin: 2px auto;
}

.xmas-divider svg {
  display: block;
  width: 100%;
  height: 34px;
}

.ribbon-gold,
.ribbon-green {
  fill: none;
  stroke-linecap: round;
}

.ribbon-gold {
  stroke: #f26a2e;
  stroke-width: 1.8;
  opacity: 0.6;
  animation: divider-glow 7s ease-in-out infinite;
}

.ribbon-green {
  stroke: #f26a2e;
  stroke-width: 1.1;
  opacity: 0.32;
  animation: divider-glow 9s ease-in-out infinite reverse;
}

@keyframes divider-glow {
  0%, 100% { opacity: 0.32; }
  50% { opacity: 0.72; }
}

@media (prefers-reduced-motion: reduce) {
  .ribbon-gold,
  .ribbon-green {
    animation: none;
  }
}

.divider-bow {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 44px;
  height: 26px;
  transform: translate(-50%, -50%);
  background: #fbf8f1;
  padding: 2px 6px;
}

.divider-bow i {
  position: absolute;
  display: block;
}

.bow-left,
.bow-right {
  top: 5px;
  width: 15px;
  height: 11px;
  border: 1.6px solid #f26a2e;
  border-radius: 60% 45% 55% 50%;
  background: rgba(242, 106, 46, 0.12);
}

.bow-left {
  left: 3px;
  transform: rotate(-16deg);
}

.bow-right {
  right: 3px;
  transform: rotate(16deg);
}

.bow-knot {
  left: 20px;
  top: 9px;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #f26a2e;
}

.bow-tail {
  top: 17px;
  width: 1.4px;
  height: 9px;
  background: #f26a2e;
  opacity: 0.7;
}

.bow-tail-left {
  left: 19px;
  transform: rotate(16deg);
}

.bow-tail-right {
  right: 19px;
  transform: rotate(-16deg);
}

@media (max-width: 639px) {
  .xmas-divider {
    width: calc(100% - 32px);
    height: 26px;
  }

  .xmas-divider svg {
    height: 26px;
  }

  .divider-bow {
    transform: translate(-50%, -50%) scale(0.86);
  }
}
</style>
