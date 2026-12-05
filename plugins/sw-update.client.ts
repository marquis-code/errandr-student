/**
 * Applies a new deployment without asking.
 *
 * The service worker already activates immediately (skipWaiting + clientsClaim), but the page that is open keeps running the old
 * bundle until it reloads. When a new worker takes control, reload once — guarded so a reload loop is impossible.
 */
export default defineNuxtPlugin(() => {
  if (!import.meta.client || !('serviceWorker' in navigator)) return

  let reloading = false

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return
    reloading = true
    window.location.reload()
  })

  const check = async () => {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      await registration?.update()
    } catch {
      // offline, or the worker is not registered yet — the next load will try again
    }
  }

  // On first load, and whenever the app comes back to the foreground.
  void check()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void check()
  })
})
