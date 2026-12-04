/**
 * Prints which commit is running.
 *
 * Twice now a change was reported as missing when the code was in the repository and the deployed bundle was older. A one-line stamp
 * in the console settles that in a second: open devtools, read the commit, compare it with the repository.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const id = (config.public as any).buildId || 'dev'
  // eslint-disable-next-line no-console
  console.info(`%c Erranders build ${id} `, 'background:#FF5C1A;color:#fff;font-weight:bold;padding:2px 6px;border-radius:4px')
  ;(window as any).__ERRANDERS_BUILD__ = id
})
