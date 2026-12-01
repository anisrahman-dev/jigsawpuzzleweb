// Tiny URL <-> app-state router (no dependency). Maps the History API path to a
// view + puzzle/landing, and back. Pure functions - no store import.
import { LANDING_KEYS } from '@/data/landings'
import { featuredByPath, featuredFor, featuredPath, featuredRoute } from '@/data/featuredPuzzles.mjs'
import type { View } from '@/store/uiStore'

/** URL path for the custom-puzzle-maker landing page. */
const CUSTOM_KEY = 'create-a-custom-jigsaw-puzzle'

/** A single puzzle's URL parts: category key, raw image id, and the descriptive slug. */
export interface PuzzleRef {
  category: string
  id: string
  slug: string
}

export interface Route {
  view: View
  /** Target puzzle for the puzzle-detail view. */
  puzzle: PuzzleRef | null
  /** Active SEO landing-page key (landing/custom views), else null. */
  landing: string | null
}

/** Kebab-case a string for use in a URL slug. */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Descriptive "<image-name>-by-<author>" slug for a puzzle URL. */
export function puzzleSlug(title: string, author: string): string {
  const t = slugify(title) || 'puzzle'
  const a = slugify(author)
  return a ? `${t}-by-${a}` : t
}

/** Build the URL path for a given app state. */
export function urlForRoute(view: View, puzzle: PuzzleRef | null = null, landing: string | null = null): string {
  if (view === 'puzzle' && puzzle) {
    // Hand-written puzzle pages live at a short /<category>/<slug> URL.
    const f = featuredFor(puzzle.category, puzzle.id)
    if (f) return featuredPath(f)
    return `/puzzle/${puzzle.category}/${puzzle.id}/${puzzle.slug}`
  }
  if (view === 'custom') return '/' + CUSTOM_KEY
  if (view === 'landing' && landing) return '/' + landing
  if (view === 'play') return '/play'
  return '/'
}

/** Parse the current browser location into an app state. */
export function parseRoute(): Route {
  const none = { puzzle: null, landing: null }
  if (typeof window === 'undefined') return { view: 'home', ...none }
  const path = window.location.pathname
  if (path === '/' || path === '') return { view: 'home', ...none }
  // The site is the home page, the hand-written puzzle pages, the seniors page
  // and the custom puzzle maker. Categories, events, search, the daily puzzle
  // and the generated /puzzle/... pages were removed (the host 301-redirects
  // their URLs to "/"), so anything else lands on home.
  if (path === '/play') return { view: 'play', ...none }
  const featured = featuredByPath(path)
  if (featured) return { view: 'puzzle', puzzle: featuredRoute(featured), landing: null }
  const slug = decodeURIComponent(path.replace(/^\/+|\/+$/g, ''))
  if (LANDING_KEYS.has(slug)) return { view: slug === CUSTOM_KEY ? 'custom' : 'landing', puzzle: null, landing: slug }
  return { view: 'home', ...none }
}

export function currentUrl(): string {
  return window.location.pathname + window.location.search
}
