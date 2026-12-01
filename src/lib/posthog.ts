import type { PostHog } from 'posthog-js'

// PostHog project token. Like the Firebase config, it is a write-only key
// meant to ship to every visitor's browser, so hardcoding it is safe and
// means analytics works on any deploy without configuring env vars.
const POSTHOG_TOKEN = 'phc_ytZW3K6VNfP9dioWScS8SejD6ZBdvLbtEjd7sGxaXoFv'

type EventParams = Record<string, string | number>

// Only run in a real browser on the live site: skips the Node prerender step
// and keeps local `npm run dev` sessions out of the stats.
const enabled =
  typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname)

let client: PostHog | undefined
const pending: Array<[string, EventParams | undefined]> = []

// posthog-js is ~130 KB gzipped, as big as the whole app. Load it as a
// separate chunk once the page has loaded so it never delays the first paint
// or the game; events sent before then are queued and flushed.
if (enabled) {
  const load = (): void => {
    import('posthog-js')
      .then(({ default: posthog }) => {
        posthog.init(POSTHOG_TOKEN, {
          api_host: 'https://us.i.posthog.com',
          defaults: '2025-05-24',
          // The app changes pages with history.pushState, so record a pageview
          // on every in-app navigation, not just the first load.
          capture_pageview: 'history_change',
          // Anonymous visitors only - no login, so no person profiles needed.
          person_profiles: 'identified_only',
        })
        client = posthog
        for (const [name, params] of pending.splice(0)) capturePosthog(name, params)
      })
      .catch(() => {
        /* blocked by an ad-blocker or offline - ignore */
      })
  }
  if (document.readyState === 'complete') load()
  else window.addEventListener('load', load, { once: true })
}

/** Forward one custom event to PostHog. Never throws. */
export function capturePosthog(name: string, params?: EventParams): void {
  if (!enabled) return
  if (!client) {
    if (pending.length < 50) pending.push([name, params])
    return
  }
  try {
    client.capture(name, params)
  } catch {
    /* never let analytics break the game */
  }
}
