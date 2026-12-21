<template>
  <div>
    <!-- Platform Closed Overlay -->
    <ClientOnly>
      <CorePlatformClosed v-if="isPlatformClosed && !isWrappedRoute && !isOrderShareRoute && !isAuthRoute && !isCareersRoute && !isOnboardingRoute" />
    </ClientOnly>

    <template v-if="!isPlatformClosed || isWrappedRoute || isOrderShareRoute || isAuthRoute || isCareersRoute || isOnboardingRoute">
      <VitePwaManifest />
      <UiToast />
      <CoreGlobalConfirmModal />
      <CoreNetworkStatusBanner />
      <UiGlobalLoader />
      <NuxtLayout class="z-10">
        <NuxtPage class="z-10" />
      </NuxtLayout>

      <!-- Campus scoping: the first-visit chooser, then the switching splash -->
      <ClientOnly>
        <CoreCampusPicker v-if="showCampusPicker" @close="closePicker" />
      </ClientOnly>

      <ChatWidget v-if="!isChristmasRoute && !isDecemberLanding && !isCampaignLanding && !isWrappedRoute && !isOrderShareRoute && !isCareersRoute && !isOnboardingRoute" />
      <CoreWhatsAppWidget v-if="!isChristmasRoute && !isDecemberLanding && !isCampaignLanding && !isWrappedRoute && !isOrderShareRoute && !isCareersRoute && !isOnboardingRoute" />

      <!--
        Suppressed while the campus picker is open: on a first visit the push
        prompt was rendering on top of the picker, asking for notifications
        before the user had even chosen a campus.
      -->
      <CorePushNotificationPrompt v-if="!showCampusPicker && !splashTarget && !isChristmasRoute && !isCampaignLanding && !isWrappedRoute && !isOrderShareRoute && !isCareersRoute && !isOnboardingRoute" />
      <CorePwaInstallPrompt v-if="!showCampusPicker && !splashTarget && !isAuthRoute && !isOrderShareRoute && !isOnboardingRoute" />
      <ClientOnly>
        <CorePartnerFeedbackModal
          v-if="!isAuthRoute && hasChosen && !showCampusPicker && !splashTarget && !onVendorSubdomain && !isWrappedRoute && !isOrderShareRoute && !isSupportRoute && !isCareersRoute && !isOnboardingRoute"
        />
      </ClientOnly>
      <CoreCallOverlay />
      <ClientOnly>
        <PaymentIssuePrompt />
      </ClientOnly>
      <RequirePhoneModal v-if="!showCampusPicker && !splashTarget && !isWrappedRoute && !isOrderShareRoute && !isCareersRoute && !isOnboardingRoute" />
      <GenderSetupModal v-if="!showCampusPicker && !splashTarget && !isWrappedRoute && !isOrderShareRoute && !isCareersRoute && !isOnboardingRoute" />

      <!-- Sits above every other overlay: it owns the screen while switching -->
      <ClientOnly>
        <CoreCampusSwitchSplash
          v-if="splashTarget"
          :institution="splashTarget"
          @finished="endCampusSwitch"
        />
      </ClientOnly>
    </template>
    
    <!-- Background Audio - Bottom Left -->
    <!-- <ClientOnly>
      <div class="fixed bottom-6 left-6 z-[999998]">
        <BackgroundAudio src="/audio/ambient-tranquility-serene-soundscapes-365048.mp3" />
      </div>
    </ClientOnly> -->
  </div>
</template>


<script setup lang="ts">
// Global app configuration
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRealtimeNotifications } from '@/composables/core/useRealtimeNotifications'
import { useCart } from '@/composables/modules/cart'
import { useStudentNotifications } from '@/composables/useStudentNotifications'
import { useUser } from '@/composables/modules/auth/user'
import { useWebRTC } from '@/composables/useWebRTC'
import { useInstitution, isVendorSubdomainHost, getSelectedInstitutionId } from '@/composables/useInstitution'

import { useAuth } from '@/composables/modules/auth'
import { useMarketPoolStore } from '@/stores/marketPool'
import PaymentIssuePrompt from '@/components/orders/PaymentIssuePrompt.vue'

const isPlatformClosed = ref(false)

const route = useRoute()
const {
  institutions,
  hasChosen,
  splashTarget,
  pickerRequested,
  restore,
  loadInstitutions,
  closePicker,
  endCampusSwitch
} = useInstitution()

// Restore the persisted campus (cookie + localStorage) before the first scoped
// request goes out, then warm the chooser's list in the background. The axios
// interceptor reads the cookie synchronously, so the header is already correct
// on the very first request of the page load.
restore()
loadInstitutions()

// A vendor storefront subdomain belongs entirely to one vendor: never cover it.
const onVendorSubdomain = ref(typeof window !== 'undefined' ? isVendorSubdomainHost() : false)

const isAuthRoute = computed(() => route.path.startsWith('/auth'))

// The Christmas and Black Friday pages are public marketing landings: the first-visit
// campus overlay would cover the hero and kill the campaign before a visitor sees it.
const isChristmasRoute = computed(
  () => route.path === '/christmas' || route.path.startsWith('/christmas/'),
)

const isCampaignLanding = computed(
  () => route.path === '/black-friday' || route.path.startsWith('/black-friday/'),
)

const isWrappedRoute = computed(
  () => route.path === '/wrapped' || route.path.startsWith('/wrapped/'),
)

// A shared order is a public read-only tracker. Campus onboarding, support chat
// and account prompts must not cover it, and the visitor does not need a campus
// selected to follow their delivery.
const isOrderShareRoute = computed(
  () => route.path.startsWith('/orders/share/'),
)

// Help pages should never be covered by a feedback request.
const isSupportRoute = computed(
  () => route.path === '/support' || route.path.startsWith('/support/'),
)

const isCareersRoute = computed(
  () => route.path === '/careers' || route.path.startsWith('/careers/'),
)

const isOnboardingRoute = computed(
  () => route.path.startsWith('/onboarding/'),
)

// The December landing hero is a full-bleed composition; floating support buttons sat on
// top of the gift. Keep the hero clean and leave support one tap away in the dashboard.
const isDecemberLanding = computed(
  () => route.path === '/' && new Date().getMonth() === 11,
)

/**
 * The chooser is a first-visit overlay, so it only appears when the visitor has
 * no campus AND the campus list actually loaded. An empty or failed list falls
 * through to the normal site instead of trapping the visitor behind a broken
 * overlay, and the auth routes are never blocked.
 */
const showCampusPicker = computed(() =>
  (pickerRequested.value || !hasChosen.value) &&
  !isAuthRoute.value &&
  !isChristmasRoute.value &&
  !isCampaignLanding.value &&
  !isWrappedRoute.value &&
  !isOrderShareRoute.value &&
  !isCareersRoute.value &&
  !isOnboardingRoute.value &&
  !onVendorSubdomain.value
)

const { initCart } = useCart()
const marketPoolStore = useMarketPoolStore()
const { isLoggedIn } = useUser()
const { requestPermissionAndRegister, listenForNotifications } = useStudentNotifications()
const { initSocketListeners } = useWebRTC()
const { checkRedirectResult } = useAuth()

// Check platform status
const checkPlatformStatus = async () => {
  try {
    const config = useRuntimeConfig()
    const baseUrl = (config.public.apiBase as string) || 'https://api.erranders.org'
    const cleanBase = baseUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '')
    /*
     * Platform-status requests are campus-scoped settings on the server. The
     * default request had no X-Institution-Id, so a campus admin's "close the
     * student app" wrote a campus row that the website never read. Send the
     * selected campus and bypass any stale browser cache; only that campus's
     * closure comes back true, other campuses stay open.
     */
    const campusId = getSelectedInstitutionId()
    const res = await $fetch<{ isStudentAppClosed: boolean; isClosed: boolean }>(`${cleanBase}/api/v1/settings/platform-status/public`, {
      headers: campusId ? { 'X-Institution-Id': campusId } : undefined,
      cache: 'no-store',
    })
    isPlatformClosed.value = res?.isStudentAppClosed ?? res?.isClosed ?? false
  } catch (e) {
    // If we can't reach the API, don't block the app
    isPlatformClosed.value = false
  }
}

initCart()
marketPoolStore.initCart()
useRealtimeNotifications()

onMounted(() => {
  checkPlatformStatus()
  checkRedirectResult()
  listenForNotifications()
  initSocketListeners()
  if (isLoggedIn.value && 'Notification' in window && Notification.permission === 'granted') {
    requestPermissionAndRegister()
  }
})

watch(isLoggedIn, (newVal) => {
  if (newVal && 'Notification' in window && Notification.permission === 'granted') {
    requestPermissionAndRegister()
  }
})

useHead({
  title: 'Erranders — Making Campus Life Easier, One Errand at a Time',
  htmlAttrs: {
    lang: 'en'
  },
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'format-detection', content: 'telephone=no' }
  ],
  link: [
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    { rel: 'shortcut icon', type: 'image/x-icon', href: '/favicon.ico' },
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
  ]
})

useSeoMeta({
  title: 'Erranders — Making Campus Life Easier, One Errand at a Time',
  ogTitle: 'Erranders — Making Campus Life Easier, One Errand at a Time',
  description: 'Erranders — making campus life easier, one errand at a time. Order food, send errands, track deliveries and manage your student services.',
  ogDescription: 'Erranders — making campus life easier, one errand at a time. Order food, send errands, track deliveries and manage your student services.',
  keywords: 'Erranders, making campus life easier, one errand at a time, campus delivery, student services, order food, track orders',
  author: 'Errandr Team',
  ogType: 'website',
  ogUrl: 'https://errandr.com/student',
  ogImage: 'https://errandr.com/og-image.jpg',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Erranders — Making Campus Life Easier, One Errand at a Time',
  twitterDescription: 'Erranders — making campus life easier, one errand at a time. Order food, send errands, track deliveries and manage your student services.',
  twitterImage: 'https://errandr.com/og-image.jpg'
})
</script>



<style>
/* Self-hosted variable Plus Jakarta Sans (200–800, upright and italic, latin + latin-ext). */
@font-face {
  font-family: 'Plus Jakarta Sans';
  font-style: normal;
  font-weight: 200 800;
  font-display: swap;
  src: url('/fonts/pjs-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+25A0, U+25CF, U+2665, U+2666, U+2705, U+2713, U+2717, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Plus Jakarta Sans';
  font-style: normal;
  font-weight: 200 800;
  font-display: swap;
  src: url('/fonts/pjs-latin-ext.woff2') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
@font-face {
  font-family: 'Plus Jakarta Sans';
  font-style: italic;
  font-weight: 200 800;
  font-display: swap;
  src: url('/fonts/pjs-latin-italic.woff2') format('woff2');
}
@font-face {
  font-family: 'Plus Jakarta Sans';
  font-style: italic;
  font-weight: 200 800;
  font-display: swap;
  src: url('/fonts/pjs-latin-ext-italic.woff2') format('woff2');
}

:root { --font-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; }

html, body, #__nuxt, button, input, select, textarea, h1, h2, h3, h4, label, .btn, .font-sans {
  font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif !important;
  font-optical-sizing: auto;
}
</style>
