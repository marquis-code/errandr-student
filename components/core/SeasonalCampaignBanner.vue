<template>
  <div v-if="visibleCampaign" class="campaign-ribbon" :class="visibleCampaign.tone">
    <span class="ribbon-icon" aria-hidden="true">{{ visibleCampaign.icon }}</span>
    <p class="ribbon-copy">
      <strong>{{ visibleCampaign.title }}</strong>
      <span>{{ visibleCampaign.body }}</span>
    </p>

    <button
      v-if="visibleCampaign.key === 'referral'"
      type="button"
      class="ribbon-cta"
      @click="shareReferral"
    >
      {{ visibleCampaign.cta }}
    </button>
    <NuxtLink v-else :to="visibleCampaign.to" class="ribbon-cta">
      {{ visibleCampaign.cta }}
    </NuxtLink>

    <button type="button" class="ribbon-close" aria-label="Dismiss campaign" @click="dismiss">
      <X class="h-3.5 w-3.5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { X } from 'lucide-vue-next';
import { useUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';

const { user } = useUser();
const { showToast } = useCustomToast();
const today = ref<Date | null>(null);
const dismissedKey = ref('');

const campaigns = computed(() => {
  const now = today.value;
  if (!now || now.getMonth() !== 11) return [];
  const day = now.getDate();
  const list: any[] = [];

  if (day >= 9 && day <= 11) {
    list.push({
      key: 'black-friday',
      icon: '🖤',
      tone: 'is-black',
      title: 'Black Friday · 3 days only.',
      body: 'Coupon drops at 12PM, 4PM and 8PM. Check the deals before they close.',
      cta: 'See deals',
      to: '/vendors',
    });
  } else if (day >= 14 && day <= 23) {
    list.push({
      key: 'referral',
      icon: '🎁',
      tone: 'is-green',
      title: 'Share the love, earn credit.',
      body: 'Invite a friend to Erranders and you both get rewarded.',
      cta: 'Invite a friend',
    });
  } else if (day >= 24 && day <= 26) {
    list.push({
      key: 'holiday',
      icon: '🎄',
      tone: 'is-green',
      title: 'Christmas service hours.',
      body: 'Holiday service hours apply and some vendors are closed. Check before ordering.',
      cta: 'Order now',
      to: '/vendors',
    });
  } else if (day >= 27) {
    list.push({
      key: 'new-year',
      icon: '✨',
      tone: 'is-green',
      title: 'Finish the year with Erranders.',
      body: 'Thank you for a wonderful December on campus.',
      cta: 'Order something',
      to: '/vendors',
    });
  } else {
    list.push({
      key: 'christmas-coming',
      icon: '🎄',
      tone: 'is-green',
      title: 'Christmas on Erranders.',
      body: 'Pre-order your favourites before the holiday rush.',
      cta: 'Start an order',
      to: '/vendors',
    });
  }

  return list;
});

const visibleCampaign = computed(() => {
  const campaign = campaigns.value[0];
  if (!campaign) return null;
  if (dismissedKey.value === campaign.key) return null;
  try {
    if (localStorage.getItem(`errandr_campaign_${campaign.key}`) === 'dismissed') return null;
  } catch {
    /* storage blocked */
  }
  return campaign;
});

const dismiss = () => {
  const campaign = campaigns.value[0];
  if (!campaign) return;
  try {
    localStorage.setItem(`errandr_campaign_${campaign.key}`, 'dismissed');
  } catch {
    /* storage blocked */
  }
  dismissedKey.value = campaign.key;
};

const shareReferral = async () => {
  const code = (user.value as any)?.referralCode;
  if (!code) {
    showToast({
      title: 'Referral code not ready',
      message: 'Open your profile once, then try again.',
      toastType: 'error',
    });
    return;
  }
  const url = `${window.location.origin}/auth/register?ref=${encodeURIComponent(code)}`;
  const text = `Join me on Erranders — campus food and errands, delivered. Use my code ${code}.`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Join Erranders', text, url });
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    showToast({ title: 'Invite copied', message: 'Send it to a friend.', toastType: 'success' });
  } catch {
    /* cancelled */
  }
};

watch(
  () => campaigns.value[0]?.key,
  () => {
    // Re-render when a campaign changes at midnight without a reload.
    dismissedKey.value = '';
  },
);

onMounted(() => {
  today.value = new Date();
});
</script>

<style scoped>
.campaign-ribbon {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  overflow: hidden;
  padding: 10px 12px;
  border: 1px solid rgba(245, 212, 138, 0.38);
  border-radius: 14px;
  background: linear-gradient(120deg, #0b2b22 0%, #14523a 55%, #0b2b22 100%);
  color: #fff;
  box-shadow: 0 6px 18px rgba(11, 43, 34, 0.12);
}

.campaign-ribbon::after {
  content: '';
  position: absolute;
  right: -40px;
  top: -70px;
  width: 160px;
  height: 160px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(245, 212, 138, 0.24), transparent 68%);
  pointer-events: none;
}

.campaign-ribbon.is-black {
  border-color: rgba(245, 212, 138, 0.5);
  background: linear-gradient(120deg, #0c0b09 0%, #292015 55%, #0c0b09 100%);
}

.campaign-ribbon.is-green {
  background: linear-gradient(120deg, #0b2b22 0%, #14523a 55%, #0b2b22 100%);
}

.ribbon-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 9px;
  background: rgba(245, 212, 138, 0.14);
  font-size: 14px;
}

.ribbon-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0;
  font-size: 11.5px;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.78);
}

.ribbon-copy strong {
  font-weight: 800;
  color: #f5d48a;
}

.ribbon-copy span {
  min-width: 0;
}

.ribbon-cta {
  flex: none;
  padding: 7px 11px;
  border: 0;
  border-radius: 8px;
  background: #f5d48a;
  color: #0b2b22;
  font-size: 10.5px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
}

.ribbon-close {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.55);
  cursor: pointer;
}

.ribbon-close:hover {
  color: #fff;
}

@media (max-width: 639px) {
  .campaign-ribbon {
    flex-wrap: wrap;
    border-radius: 12px;
  }

  .ribbon-copy {
    flex-basis: calc(100% - 48px);
  }

  .ribbon-cta {
    margin-left: 41px;
  }
}
</style>
