<template>
  <div v-if="isChristmasSeason" class="xmas-fall" aria-hidden="true">
    <span
      v-for="(piece, index) in pieces"
      :key="index"
      class="fall-piece"
      :class="[piece.kind, { 'is-dot': piece.dot }]"
      :style="piece.style"
    >
      {{ piece.symbol }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const isChristmasSeason = computed(() => new Date().getMonth() === 11);

const palette = ['#f5d48a', '#ffe8b2', '#e2493c', '#2f6b4f', '#ffffff'];

const pieces = Array.from({ length: 68 }, (_, i) => {
  const kind = i % 6 === 0 ? 'ribbon' : i % 13 === 0 ? 'star' : 'confetti';
  const dot = kind === 'confetti' && i % 4 === 0;
  const size = kind === 'ribbon' ? 3 + (i % 3) : 6 + (i % 4) * 2;
  const height = kind === 'ribbon' ? 18 + (i % 4) * 6 : size;
  const color = palette[i % palette.length];

  return {
    kind,
    dot,
    symbol: kind === 'star' ? '✦' : '',
    style: {
      left: `${(i * 53 + 7) % 100}%`,
      '--w': `${size}px`,
      '--h': `${height}px`,
      '--drift': `${((i * 37) % 120) - 60}px`,
      '--spin': `${(i % 2 === 0 ? 1 : -1) * (180 + ((i * 47) % 540))}deg`,
      '--delay': `-${(i * 0.61) % 14}s`,
      '--duration': `${6.5 + (i % 6) * 1.4}s`,
      background: kind === 'star' ? 'transparent' : color,
      color,
      fontSize: kind === 'star' ? `${9 + (i % 3) * 3}px` : undefined,
    } as Record<string, string>,
  };
});
</script>

<style scoped>
.xmas-fall {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.fall-piece {
  position: absolute;
  top: -8%;
  display: block;
  width: var(--w);
  height: var(--h);
  border-radius: 1px;
  opacity: 0;
  box-shadow: 0 0 5px rgba(255, 255, 255, 0.16);
  animation-name: xmas-piece-fall;
  animation-duration: var(--duration);
  animation-delay: var(--delay);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: top, transform, opacity;
}

.fall-piece.is-dot {
  border-radius: 999px;
}

.fall-piece.ribbon {
  border-radius: 2px;
  box-shadow: 0 0 4px rgba(245, 212, 138, 0.35);
}

.fall-piece.star {
  display: grid;
  place-items: center;
  width: auto;
  height: auto;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none;
  font-weight: 800;
  line-height: 1;
  text-shadow: 0 0 8px rgba(245, 212, 138, 0.5);
}

@keyframes xmas-piece-fall {
  0% {
    top: -8%;
    opacity: 0;
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  7% {
    opacity: 0.9;
  }
  84% {
    opacity: 0.82;
  }
  100% {
    top: 106%;
    opacity: 0;
    transform: translate3d(var(--drift), 0, 0) rotate(var(--spin));
  }
}

@media (prefers-reduced-motion: reduce) {
  .xmas-fall {
    display: none;
  }
}
</style>
