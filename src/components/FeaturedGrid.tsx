// Cards for the hand-written puzzle pages (src/data/featuredPuzzles.mjs).
// Shared by the home page, the seniors page and the custom puzzle maker.
import { useUiStore } from '@/store/uiStore'
import { Icon } from '@/components/Icon'
import {
  featuredBadge,
  featuredBlurb,
  featuredPath,
  featuredRoute,
  type FeaturedPuzzle,
} from '@/data/featuredPuzzles.mjs'
import './FeaturedHome.css'

/** Open a puzzle page inside the app (the real href stays for crawlers and new tabs). */
export function openFeatured(e: React.MouseEvent, f: FeaturedPuzzle) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  useUiStore.getState().applyRoute('puzzle', featuredRoute(f))
  window.scrollTo({ top: 0 })
}

/**
 * Column spans (on a 12-column grid) that fill every row evenly, whatever the
 * count. Desktop uses 4 or 3 columns; any remainder becomes a row of larger
 * cards on top (5 cards = 2 big + 3). Phones use 2 columns, and an odd count
 * makes the first card full width.
 */
function spans(n: number): { desk: number; phone: number; big: boolean }[] {
  const cols = n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n % 4 >= 2 ? 4 : 3
  const extra = n % cols
  return Array.from({ length: n }, (_, i) => {
    const big = i < extra
    return {
      desk: big ? 12 / extra : 12 / cols,
      phone: n % 2 === 1 && i === 0 ? 12 : 6,
      big,
    }
  })
}

type BadgeMode = 'recommended' | 'expert'

export function PuzzleTile({
  f,
  span,
  badge = 'recommended',
}: {
  f: FeaturedPuzzle
  span?: ReturnType<typeof spans>[number]
  badge?: BadgeMode
}) {
  const style = span
    ? ({ '--span': span.desk, '--span-phone': span.phone } as React.CSSProperties)
    : undefined
  return (
    <li
      className={`fhome-card${span?.big ? ' fhome-card--big' : ''}`}
      style={style}
      data-phone-wide={span?.phone === 12 ? '' : undefined}
    >
      <a href={featuredPath(f)} onClick={(e) => openFeatured(e, f)}>
        <div className="fhome-card-media">
          <img src={f.thumb} alt={f.alt} width={f.width} height={f.height} loading="lazy" />
          <span className="fhome-badge">{featuredBadge(f, badge)}</span>
        </div>
        <div className="fhome-card-body">
          <h3>{f.h1}</h3>
          <p>{featuredBlurb(f)}</p>
          <span className="fhome-card-cta">
            Play puzzle <Icon name="arrow-right" size={16} />
          </span>
        </div>
      </a>
    </li>
  )
}

/** `row`: plain grid of up to 5 equal cards per row (home page). */
export function FeaturedGrid({
  items,
  badge,
  row = false,
}: {
  items: FeaturedPuzzle[]
  badge?: BadgeMode
  row?: boolean
}) {
  if (row) {
    return (
      <ul className="fhome-grid fhome-grid--row">
        {items.map((f) => (
          <PuzzleTile key={f.slug} f={f} badge={badge} />
        ))}
      </ul>
    )
  }
  const layout = spans(items.length)
  return (
    <ul className="fhome-grid fhome-grid--auto">
      {items.map((f, i) => (
        <PuzzleTile key={f.slug} f={f} span={layout[i]} badge={badge} />
      ))}
    </ul>
  )
}
