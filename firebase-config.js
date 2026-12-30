// Replace {} with your Firebase web app config to use a hosted backend.
const config = {}
if (['localhost','127.0.0.1'].includes(location.hostname) && !config.apiKey) {
  try {
    Object.assign(config, (await import('./firebase-local.js')).default)
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
  }
}
export default config
