<template>
  <ClientOnly>
    <Transition name="pwa-install">
      <div v-if="visible" class="pwa-install-shell" role="dialog" aria-modal="false" aria-labelledby="pwa-install-title">
        <div class="pwa-install-card">
          <button type="button" class="pwa-install-close" aria-label="Close" @click="dismiss"><X class="h-4 w-4" /></button>
          <div class="pwa-install-top">
            <span class="pwa-install-icon"><Download class="h-6 w-6" /></span>
            <div>
              <p class="pwa-install-kicker">ERRANDERS ON YOUR HOME SCREEN</p>
              <h2 id="pwa-install-title">Keep campus life one tap away.</h2>
            </div>
          </div>
          <p class="pwa-install-copy">Install Erranders for faster launches, order alerts and a full-screen app experience. No app store needed.</p>

          <div class="pwa-install-perks">
            <span><CheckCircle2 class="h-3.5 w-3.5" /> Faster access</span>
            <span><CheckCircle2 class="h-3.5 w-3.5" /> Order alerts</span>
            <span><CheckCircle2 class="h-3.5 w-3.5" /> Works offline</span>
          </div>

          <div v-if="showIosHelp" class="pwa-install-ios">
            <p>On iPhone: tap <Share2 class="h-4 w-4" /> <b>Share</b>, then <b>Add to Home Screen</b>.</p>
          </div>

          <div class="pwa-install-actions">
            <button type="button" class="pwa-install-primary" @click="install">
              {{ isIos && !deferredPrompt ? 'How to add' : 'Add to Home Screen' }}
              <ArrowRight class="h-4 w-4" />
            </button>
            <button type="button" class="pwa-install-later" @click="dismiss">Not now</button>
          </div>
        </div>
      </div>
    </Transition>
  </ClientOnly>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { X, Download, ArrowRight, CheckCircle2, Share2 } from 'lucide-vue-next'

const STORAGE_KEY = 'erranders_pwa_install_prompt'
const deferredPrompt = ref<any>(null)
const visible = ref(false)
const showIosHelp = ref(false)
let promptTimer: ReturnType<typeof setTimeout> | null = null

const isIos = computed(() => {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
})

const isStandalone = () => {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true
}

const recentlyDismissed = () => {
  try {
    const until = Number(localStorage.getItem(STORAGE_KEY) || 0)
    return until > Date.now()
  } catch { return false }
}

const showPrompt = () => {
  if (isStandalone() || recentlyDismissed()) return
  if (deferredPrompt.value || isIos.value) visible.value = true
}

const dismiss = () => {
  visible.value = false
  try { localStorage.setItem(STORAGE_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000)) } catch {}
}

const install = async () => {
  if (deferredPrompt.value) {
    deferredPrompt.value.prompt()
    const choice = await deferredPrompt.value.userChoice
    deferredPrompt.value = null
    if (choice?.outcome === 'accepted') {
      visible.value = false
    } else {
      dismiss()
    }
    return
  }
  if (isIos.value) showIosHelp.value = true
}

const onBeforeInstall = (event: Event) => {
  event.preventDefault()
  deferredPrompt.value = event
  if (!isStandalone() && !recentlyDismissed()) {
    window.setTimeout(() => { visible.value = true }, 1800)
  }
}

const onInstalled = () => {
  visible.value = false
  deferredPrompt.value = null
}

onMounted(() => {
  if (isStandalone()) return
  window.addEventListener('beforeinstallprompt', onBeforeInstall)
  window.addEventListener('appinstalled', onInstalled)
  promptTimer = setTimeout(showPrompt, 6000)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  window.removeEventListener('appinstalled', onInstalled)
  if (promptTimer) clearTimeout(promptTimer)
})
</script>

<style scoped>
.pwa-install-shell { position: fixed; z-index: 999998; left: 0; right: 0; bottom: 0; padding: 12px 12px calc(12px + env(safe-area-inset-bottom)); pointer-events: none; }
.pwa-install-card { position: relative; width: 100%; max-width: 430px; margin: 0 auto; border: 1px solid #eadfd2; border-radius: 19px; background: #fffdf8; padding: 18px 18px 15px; color: #17110c; box-shadow: 0 22px 55px rgba(30,18,7,.22); pointer-events: auto; }
.pwa-install-close { position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid #e4dacd; border-radius: 999px; background: #fff; color: #817568; }
.pwa-install-top { display: flex; align-items: center; gap: 11px; padding-right: 24px; }
.pwa-install-icon { display: grid; place-items: center; flex: none; width: 45px; height: 45px; border-radius: 13px; background: #f26a2e; color: #fff; }
.pwa-install-kicker { margin: 0 0 3px; color: #b34c21; font-size: 6.5px; font-weight: 900; letter-spacing: .14em; }
.pwa-install-card h2 { margin: 0; font-size: 18px; line-height: 1.05; font-weight: 900; letter-spacing: -.04em; }
.pwa-install-copy { margin: 12px 0 11px; color: #71665b; font-size: 10px; line-height: 1.5; }
.pwa-install-perks { display: flex; flex-wrap: wrap; gap: 6px 10px; }
.pwa-install-perks span { display: inline-flex; align-items: center; gap: 4px; color: #39704a; font-size: 8px; font-weight: 800; }
.pwa-install-perks svg { color: #299354; }
.pwa-install-ios { margin-top: 10px; border-radius: 8px; background: #fff1e7; padding: 9px 10px; }
.pwa-install-ios p { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 0; color: #7b3f23; font-size: 9px; line-height: 1.4; }
.pwa-install-actions { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin-top: 13px; }
.pwa-install-primary { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; border-radius: 9px; background: #f26a2e; padding: 11px 13px; color: #fff; font: inherit; font-size: 10px; font-weight: 900; }
.pwa-install-primary:hover { background: #d8561f; }
.pwa-install-later { border: 1px solid #e3d8ca; border-radius: 9px; background: transparent; padding: 11px 13px; color: #786d61; font: inherit; font-size: 9px; font-weight: 800; }
.pwa-install-enter-active, .pwa-install-leave-active { transition: opacity .25s ease, transform .25s ease; }
.pwa-install-enter-from, .pwa-install-leave-to { opacity: 0; transform: translateY(18px); }
@media (min-width: 700px) { .pwa-install-shell { padding-bottom: 24px; } .pwa-install-card { margin-left: 24px; margin-right: auto; } }
</style>
