<template>
  <div v-if="isChristmasSeason" class="santa-lane" aria-hidden="true">
    <div class="santa-ho">Ho ho ho!</div>
    <div class="santa-sleigh">
      <svg viewBox="0 0 380 140" fill="none">
        <!-- Reindeer -->
        <ellipse cx="95" cy="82" rx="33" ry="17" fill="#8b5a3c" />
        <path d="M70 94l-4 24M84 94l-2 24M108 94l2 24M120 92l5 24" stroke="#6f442c" stroke-width="5" stroke-linecap="round" />
        <path d="M121 76q12-22 26-18" stroke="#8b5a3c" stroke-width="12" stroke-linecap="round" />
        <ellipse cx="150" cy="58" rx="13" ry="9" fill="#9a6543" />
        <ellipse cx="163" cy="62" rx="8" ry="5.5" fill="#7c4e33" />
        <path d="M146 50l-7-14M150 48l-2-16M154 49l4-13" stroke="#5a3a26" stroke-width="2.5" stroke-linecap="round" />
        <circle cx="147" cy="55" r="1.7" fill="#25160e" />
        <circle cx="169" cy="62" r="4" fill="#e2493c" />
        <path d="M97 64q8 6 16 2M78 70q10 8 22 6" stroke="#d8a94e" stroke-width="2" stroke-linecap="round" opacity="0.8" />

        <!-- Sleigh -->
        <path d="M218 112c40 8 92 6 128-8" stroke="#d8a94e" stroke-width="4" stroke-linecap="round" />
        <path d="M228 88c8 22 64 26 96 8l10-26c-25 14-64 14-92 4z" fill="#b3261e" stroke="#7e1a15" stroke-width="2" />
        <path d="M232 86c-4-22 7-36 20-38l10 26" stroke="#8e1f18" stroke-width="8" stroke-linecap="round" />
        <path d="M240 78c20 8 56 8 80-2" stroke="#f5d48a" stroke-width="2" stroke-linecap="round" opacity="0.8" />

        <!-- Gift sack -->
        <path d="M314 66c-8-16 4-26 16-24 10 2 14 14 6 24z" fill="#7b4a2a" />
        <path d="M318 48q10-6 18 0" stroke="#f5d48a" stroke-width="2" />

        <!-- Santa -->
        <rect x="262" y="54" width="24" height="28" rx="9" fill="#c32b22" />
        <circle cx="274" cy="45" r="11" fill="#f2c6a0" />
        <path d="M263 46q11 13 22 0 2 10-11 12-13-2-11-12z" fill="#f8f5ef" />
        <path d="M263 40q11-12 24-2l-2-8q-10-8-20 2z" fill="#c32b22" />
        <path d="M261 33q14-4 26 0" stroke="#f8f5ef" stroke-width="4" stroke-linecap="round" />
        <circle cx="260" cy="24" r="4.5" fill="#f8f5ef" />
        <circle cx="271" cy="43" r="1.3" fill="#4a2a1c" />
        <circle cx="279" cy="43" r="1.3" fill="#4a2a1c" />
        <path d="M268 49q5 3 9 0" stroke="#c98b74" stroke-width="1.4" stroke-linecap="round" />
        <path d="M260 57q-18 6-26 26" stroke="#c32b22" stroke-width="7" stroke-linecap="round" />
        <path d="M287 62q14 4 20 18" stroke="#c32b22" stroke-width="6" stroke-linecap="round" />
        <path d="M262 82q12 5 24 0" stroke="#2d1a12" stroke-width="3" />

        <!-- Trail -->
        <path d="M0 92c28-18 52-20 76-6" stroke="#f5d48a" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round" opacity="0.6" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const isChristmasSeason = computed(() => new Date().getMonth() === 11);
</script>

<style scoped>
.santa-lane {
  position: absolute;
  top: 4px;
  left: 0;
  right: 0;
  height: 128px;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.santa-sleigh {
  position: absolute;
  top: 0;
  left: 0;
  width: 320px;
  filter: drop-shadow(0 10px 14px rgba(23, 19, 15, 0.12));
  animation: santa-flight 26s linear infinite;
}

.santa-sleigh svg {
  display: block;
  width: 100%;
  height: auto;
}

.santa-ho {
  position: absolute;
  top: 6px;
  left: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 13px;
  font-style: italic;
  font-weight: 700;
  color: #b3862f;
  opacity: 0;
  animation: santa-ho 26s linear infinite;
}

@keyframes santa-flight {
  0% { transform: translateX(calc(100vw + 40px)); }
  100% { transform: translateX(-360px); }
}

@keyframes santa-ho {
  0%, 68% { opacity: 0; transform: translateX(calc(100vw + 160px)); }
  70% { opacity: 0.65; }
  88% { opacity: 0.65; transform: translateX(-220px); }
  92%, 100% { opacity: 0; transform: translateX(-340px); }
}

@media (max-width: 639px) {
  .santa-sleigh {
    width: 230px;
  }

  .santa-lane {
    height: 96px;
    top: 0;
  }

  .santa-ho {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .santa-sleigh,
  .santa-ho {
    display: none;
  }
}
</style>
