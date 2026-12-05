/**
 * Which commit is this deployment running?
 *
 * One URL that answers whether a push is live, without reading hashed filenames or opening a console. Useful precisely when a deploy looks like it did not
 * happen: if this returns an older hash than the repository, the code is fine and the pipeline is not.
 */
export default defineEventHandler(() => {
  const config = useRuntimeConfig()
  return {
    buildId: (config.public as any).buildId || 'dev',
    builtAt: (config.public as any).buildTime || '',
  }
})
