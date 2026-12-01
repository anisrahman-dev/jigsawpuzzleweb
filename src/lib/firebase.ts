import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics'
import { capturePosthog } from './posthog'

// Firebase web app config. These values are public by design — they ship to
// every visitor's browser — so hardcoding them is safe and means Analytics
// works on any deploy without configuring env vars. Lock down data access with
// Firebase Security Rules / App Check, not by hiding this config.
const firebaseConfig = {
  apiKey: 'AIzaSyByaK_OQMYh6yzF8OtSatzlSV_-JdgP3bA',
  authDomain: 'jigsawjamweb.firebaseapp.com',
  projectId: 'jigsawjamweb',
  storageBucket: 'jigsawjamweb.firebasestorage.app',
  messagingSenderId: '337114226728',
  appId: '1:337114226728:web:89bda08de44f3fda3b151d',
  measurementId: 'G-SM6L910X32',
}

let app: FirebaseApp | undefined
let analytics: Analytics | undefined
type EventParams = Record<string, string | number>
const pending: Array<[string, EventParams | undefined]> = []

// Only initialize in the browser where Analytics is supported (skips the
// Node-based SSR/prerender build).
if (typeof window !== 'undefined') {
  app = initializeApp(firebaseConfig)
  isSupported()
    .then((supported) => {
      if (supported && app) {
        analytics = getAnalytics(app)
        // Flush events sent before Analytics finished loading.
        for (const [name, params] of pending.splice(0)) sendToFirebase(name, params)
      }
    })
    .catch(() => {
      /* Analytics unsupported (e.g. SSR/prerender, blocked) — ignore. */
    })
}

/** Send a custom event to Firebase Analytics and PostHog. No-op where they
 *  aren't available (SSR/prerender, ad-blockers, unsupported browsers). */
export function trackEvent(name: string, params?: EventParams): void {
  capturePosthog(name, params)
  sendToFirebase(name, params)
}

function sendToFirebase(name: string, params?: EventParams): void {
  if (!analytics) {
    if (typeof window !== 'undefined' && pending.length < 50) pending.push([name, params])
    return
  }
  try {
    logEvent(analytics, name, params)
  } catch {
    /* never let analytics break the game */
  }
}

// `human_interaction`: sent once per page load, on the visitor's first real
// tap, click, key press, scroll or wheel. Bots that only fetch the page never
// send it. `ms_to_interact` is how long after load it happened.
if (typeof window !== 'undefined') {
  const loadedAt = performance.now()
  const types = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'] as const
  const onFirst = (e: Event): void => {
    for (const t of types) window.removeEventListener(t, onFirst, true)
    trackEvent('human_interaction', {
      interaction_type: e.type,
      ms_to_interact: Math.round(performance.now() - loadedAt),
    })
  }
  for (const t of types) window.addEventListener(t, onFirst, { capture: true, passive: true })
}

export { app, analytics }
