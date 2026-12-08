<template>
  <section class="rounded-2xl border border-gray-100 bg-white p-3.5">
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <h3 class="text-[15px] font-bold leading-tight tracking-tight text-gray-900">Campus leaderboard</h3>
        <p class="mt-0.5 truncate text-[10.5px] font-medium text-gray-400">Top orderers and riders this month</p>
      </div>

      <div class="flex shrink-0 rounded-lg bg-gray-50 p-0.5">
        <button
          v-for="type in types"
          :key="type.key"
          type="button"
          class="rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-all"
          :class="activeType === type.key ? 'bg-white text-parentPrimary shadow-sm' : 'text-gray-400 hover:text-gray-700'"
          @click="activeType = type.key"
        >
          {{ type.label }}
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="mt-3 space-y-2">
      <div v-for="i in 5" :key="i" class="h-12 rounded-xl bg-gray-50 animate-pulse" />
    </div>

    <!-- Empty -->
    <div v-else-if="leaders.length === 0" class="mt-3 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-8">
      <span class="grid h-10 w-10 place-items-center rounded-full border border-gray-100 bg-white text-lg shadow-sm">🏆</span>
      <p class="mt-2 text-[12px] font-bold text-gray-400">Leaderboard is being updated…</p>
    </div>

    <!-- Rows -->
    <div v-else class="mt-2.5 divide-y divide-gray-50">
      <div
        v-for="(student, index) in leaders"
        :key="student._id"
        class="flex items-center gap-2.5 py-2.5"
      >
        <span
          class="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-bold"
          :class="getRankClass(index)"
        >
          #{{ index + 1 }}
        </span>

        <div class="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
          <img v-if="student.avatar" :src="student.avatar" class="h-full w-full object-cover" :alt="student.firstName" />
          <span v-else class="grid h-full w-full place-items-center bg-parentPrimary/10 text-[10px] font-bold uppercase text-parentPrimary">
            {{ student.firstName?.[0] }}{{ student.lastName?.[0] }}
          </span>
        </div>

        <div class="min-w-0 flex-1">
          <p class="truncate text-[13px] font-bold leading-tight text-gray-900">
            {{ student.firstName }} {{ student.lastName }}
          </p>
          <p class="mt-0.5 truncate text-[10px] font-medium text-gray-400">{{ student.faculty || 'Campus' }}</p>
        </div>

        <p class="shrink-0 text-[12px] font-bold text-parentPrimary">{{ getScoreLabel(student) }}</p>
      </div>
    </div>

    <p class="mt-2 border-t border-gray-50 pt-2 text-[10px] font-medium text-gray-400">
      Updated live · resets every 30 days
    </p>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRewards } from '@/composables/modules/rewards';

const { loading, leaders, fetchLeaderboard } = useRewards();
const activeType = ref<'points' | 'orders' | 'deliveries'>('points');

const types = [
  { key: 'points', label: 'Ranks' },
  { key: 'orders', label: 'Hunger' },
  { key: 'deliveries', label: 'Hustle' }
];

const loadLeaderboard = () => {
  fetchLeaderboard(activeType.value);
};

const getRankClass = (index: number) => {
  if (index === 0) return 'bg-amber-100 text-amber-800';
  if (index === 1) return 'bg-gray-100 text-gray-700';
  if (index === 2) return 'bg-orange-100 text-orange-700';
  return 'bg-gray-50 text-gray-400';
};

const getScoreLabel = (student: any) => {
  if (activeType.value === 'orders') return `${student.totalOrders || 0} orders`;
  if (activeType.value === 'deliveries') return `${student.totalDeliveries || 0} hustles`;
  return `${(student.points || 0).toLocaleString()} pts`;
};

watch(activeType, loadLeaderboard);
onMounted(loadLeaderboard);
</script>
