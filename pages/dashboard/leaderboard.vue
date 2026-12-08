<template>
  <div class="leaderboard-page space-y-3 pb-28">
    <!-- Podium: one compact card, not three posters -->
    <section v-if="podium.length" class="rounded-2xl border border-gray-100 bg-white p-3.5">
      <div class="mb-2.5 flex items-center justify-between gap-2">
        <p class="text-[10px] font-bold uppercase tracking-[0.08em] text-gray-400">Top performers</p>
        <span class="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
          <Trophy class="h-3 w-3" aria-hidden="true" /> Resets Sunday 12PM
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <div
          v-for="(leader, idx) in podium"
          :key="idx"
          class="relative flex flex-col items-center rounded-xl border px-1.5 pb-2.5 pt-4 text-center"
          :class="idx === 0 ? 'border-amber-200 bg-amber-50/60' : 'border-gray-100 bg-gray-50/60'"
        >
          <span
            class="absolute right-1.5 top-1.5 grid h-5 min-w-[20px] place-items-center rounded-md px-1 text-[9px] font-bold"
            :class="idx === 0 ? 'bg-amber-100 text-amber-800' : idx === 1 ? 'bg-gray-200 text-gray-700' : 'bg-orange-100 text-orange-700'"
          >
            #{{ idx + 1 }}
          </span>

          <div class="h-10 w-10 overflow-hidden rounded-xl border border-white bg-white shadow-sm">
            <img v-if="leader.avatar" :src="leader.avatar" class="h-full w-full object-cover" :alt="leader.firstName" />
            <span v-else class="grid h-full w-full place-items-center bg-parentPrimary/10 text-[11px] font-bold uppercase text-parentPrimary">
              {{ initials(leader) }}
            </span>
          </div>

          <p class="mt-2 line-clamp-2 text-[11.5px] font-bold leading-tight text-gray-900">
            {{ leader.firstName }} {{ leader.lastName }}
          </p>
          <p class="mt-1 text-[12px] font-black text-parentPrimary">
            {{ leader.points.toLocaleString() }}
            <span class="text-[9px] font-bold text-gray-400">PTS</span>
          </p>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 gap-3 lg:grid-cols-12">
      <div class="lg:col-span-8">
        <RewardsLeaderboard />
      </div>

      <aside class="space-y-3 lg:col-span-4">
        <section class="rounded-2xl border border-gray-100 bg-white p-3.5">
          <p class="text-[10px] font-bold uppercase tracking-[0.08em] text-gray-400">Hall of Fame perks</p>
          <div class="mt-2.5 space-y-2.5">
            <div v-for="perk in perks" :key="perk.title" class="flex items-start gap-2.5">
              <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gray-50 text-[13px]">{{ perk.icon }}</span>
              <div class="min-w-0">
                <p class="text-[12px] font-bold text-gray-900">{{ perk.title }}</p>
                <p class="text-[10.5px] leading-snug text-gray-500">{{ perk.desc }}</p>
              </div>
            </div>
          </div>
        </section>

        <p class="rounded-xl border border-parentPrimary/10 bg-parentPrimary/[0.04] p-3 text-[10.5px] font-medium leading-relaxed text-gray-500">
          Resets every 30 days. Top earners in each faculty get a badge and a digital certificate.
        </p>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Trophy } from 'lucide-vue-next';
import { computed, onMounted, onBeforeUnmount } from 'vue';
import { useRewards } from '@/composables/modules/rewards';

definePageMeta({
  layout: 'student'
});

const { leaders, fetchLeaderboard } = useRewards();

onMounted(() => {
  document.querySelector('main.dash')?.classList.add('leaderboard-white');
  fetchLeaderboard('points');
});

onBeforeUnmount(() => {
  document.querySelector('main.dash')?.classList.remove('leaderboard-white');
});

const podium = computed(() => {
  return leaders.value.slice(0, 3).map((leader) => ({
    ...leader,
    firstName: leader.firstName || 'Student',
    lastName: leader.lastName || '',
    points: leader.points || 0,
    avatar: leader.avatar
  }));
});

const initials = (leader: any) =>
  `${leader.firstName?.[0] || ''}${leader.lastName?.[0] || ''}`.toUpperCase() || 'S';

const perks = [
  { icon: '🚀', title: 'Priority dispatch', desc: 'Orders are prioritized by top-tier errands.' },
  { icon: '🏦', title: 'Zero service fees', desc: 'No service charges for top-3 performers.' },
  { icon: '🎁', title: 'VIP merch', desc: 'Exclusive Errandr hoodies and swag kits.' }
];

useHead({
  title: 'Leaderboard - Errandr',
  meta: [{ name: 'description', content: 'See the top performers on your campus leaderboard.' }]
});
</script>

<style scoped>
.leaderboard-page {
  background: #fff;
}

@media (max-width: 639px) {
  /* Cancel the layout's page padding so the white sheet runs edge to edge, with 16px content. */
  .leaderboard-page {
    margin: -0.625rem -1rem;
    padding: 0.625rem 1rem 7rem;
  }
}

.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

<style>
/* The layout paints the page beige; this page is deliberately white. */
main.dash.leaderboard-white {
  background: #fff;
}
</style>
