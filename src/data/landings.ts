// SEO landing pages (custom puzzle maker, piece-count, audience) - a single
// source of truth shared by the React app and the prerender step
// (scripts/seo-build.mjs reads the same landings.json).
import data from './landings.json'
import type { Difficulty } from '@/types'

export type LandingKind = 'custom' | 'pieces' | 'audience' | 'topic'

/** A grid of hand-written puzzle pages, picked by slug, in the order given. */
export interface LandingGroup {
  heading: string
  intro?: string
  slugs: string[]
  /** Card badge: the recommended piece count (default) or the exact 300-piece grid. */
  badge?: 'recommended' | 'expert'
}

/** A headed block of copy: paragraphs, a bullet list, or both. */
export interface LandingSection {
  heading: string
  paras?: string[]
  items?: string[]
}

/**
 * Extra pictures loaded in the browser from `<base>/index.json` (images at
 * `<base>/<id>.webp`, thumbs at `<base>/t/<id>.webp`, or absolute `url`/`thumb`
 * per item). App packs are kept out of search unless explicitly prerendered.
 */
export interface LandingGallery {
  base: string
  heading: string
  intro: string
  /** Pictures are tall (2:3), so tiles keep that shape. */
  portrait?: boolean
  /** Include this local gallery in the landing page's prerendered HTML. */
  crawlable?: boolean
}

export interface LandingLink {
  href: string
  label: string
  note?: string
}

export interface LandingDaily {
  heading: string
  intro: string
  slugs: string[]
}

export interface Landing {
  /** URL path key (also the slug): `/<key>`. */
  key: string
  kind: LandingKind
  /** Difficulty preset to pre-select on visit (pieces/audience pages). */
  difficulty?: Difficulty
  title: string
  h1: string
  description: string
  lead: string
  paras: string[]
  /** Category keys surfaced as internal links. */
  categoryKeys: string[]
  faq: [string, string][]
  daily?: LandingDaily
  /** Puzzle grids; when absent, every puzzle is shown easiest first. */
  groups?: LandingGroup[]
  sections?: LandingSection[]
  related?: LandingLink[]
  gallery?: LandingGallery
}

const RAW = data as unknown as Record<string, Omit<Landing, 'key'>>

export const LANDINGS: Landing[] = Object.entries(RAW).map(([key, v]) => ({ key, ...v }))
export const LANDING_KEYS = new Set(LANDINGS.map((l) => l.key))

export function landingByKey(key: string): Landing | null {
  return LANDINGS.find((l) => l.key === key) ?? null
}
