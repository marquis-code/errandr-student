import { useUser } from '@/composables/modules/auth/user'

/**
 * Bring people back to where they were.
 *
 * A guest who taps "Ask a pharmacist" is sent to sign in from the pharmacy page. Losing that page and landing on the dashboard is how a support flow loses
 * the question it was started for, so the path is remembered and restored once a token appears.
 */
export default defineNuxtPlugin(() => {
  if (!import.meta.client) return

  const { token } = useUser()
  const route = useRoute()

  watch(token, (value, previous) => {
    if (!value || previous) return

    const target = sessionStorage.getItem('erranders_return_to')
    if (!target) return
    sessionStorage.removeItem('erranders_return_to')

    // Only ever navigate within this site.
    if (!target.startsWith('/')) return
    if (target === route.fullPath) return
    navigateTo(target)
  })
})
