// Public Firebase web client IDs. Firestore rules control data access.
const config = location.hostname === "predator65.github.io" && location.pathname.startsWith("/squad-xi/") ? {
  "apiKey": "AIzaSyBHAKkLd-13YVrIX48iKvszRjS5KNq87zM",
  "authDomain": "squad-x-5c8b4.firebaseapp.com",
  "projectId": "squad-x-5c8b4",
  "appId": "1:483922631369:web:ed6d0bbeb2af5e43150b18"
} : {}
if (['localhost','127.0.0.1'].includes(location.hostname) && !config.apiKey) {
  try {
    Object.assign(config, (await import('./firebase-local.js')).default)
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
  }
}
export default config
