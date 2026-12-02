export interface FeaturedPuzzle {
  category: string
  id: string
  slug: string
  /** Catalogue file name when it differs from the URL category. */
  catalog?: string
  /** Home-page group: "christmas" or "more". */
  section?: 'christmas' | 'more'
  image: string
  thumb: string
  width: number
  height: number
  published: string
  updated: string
  title: string
  description: string
  h1: string
  alt: string
  lead: string
  recommended: { pieces: number; why: string }
  sections: { heading: string; paras?: string[]; items?: string[] }[]
  faq: { q: string; a: string }[]
}
export declare const FEATURED_PUZZLES: FeaturedPuzzle[]
export declare const FEATURED_LINKS: { href: string; label: string }[]
export declare const THEME_LINKS: { href: string; label: string }[]
export declare function featuredCatalog(f: FeaturedPuzzle): string
export declare function featuredRoute(f: FeaturedPuzzle): { category: string; id: string; slug: string }
export declare function featuredSection(f: FeaturedPuzzle): 'christmas' | 'more'
export declare function featuredBlurb(f: FeaturedPuzzle): string
export declare function featuredPath(f: FeaturedPuzzle): string
export declare function featuredByPath(path: string): FeaturedPuzzle | undefined
export declare function featuredFor(category: string, id: string): FeaturedPuzzle | undefined
export declare function featuredBySlug(slug: string): FeaturedPuzzle
export declare function featuredBadge(f: FeaturedPuzzle, mode?: 'recommended' | 'expert'): string
