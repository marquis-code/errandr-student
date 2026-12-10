<template>
  <div v-if="isChristmasSeason" class="xmas-divider" aria-hidden="true">
    <span class="divider-mark" />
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
  height: 1px;
  margin: 26px auto;
  background: #ece7df;
}

.divider-mark {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 34px;
  height: 2px;
  transform: translate(-50%, -50%);
  background: #f26a2e;
}

@media (max-width: 639px) {
  .xmas-divider {
    width: calc(100% - 32px);
    margin: 20px auto;
  }
}
</style>
