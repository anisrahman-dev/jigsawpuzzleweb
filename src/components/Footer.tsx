import { useUiStore } from '@/store/uiStore'
import {
  FEATURED_PUZZLES,
  featuredPath,
  featuredRoute,
  featuredSection,
  type FeaturedPuzzle,
} from '@/data/featuredPuzzles.mjs'
import { BrandMark } from './BrandMark'
import { Icon } from '@/components/Icon'
import './Footer.css'

const CHRISTMAS = FEATURED_PUZZLES.filter((f) => featuredSection(f) === 'christmas')
const MORE = FEATURED_PUZZLES.filter((f) => featuredSection(f) !== 'christmas')
const HERO = FEATURED_PUZZLES[0]

/** "Christmas Market Jigsaw Puzzle" -> "Christmas Market" for compact link lists. */
const shortName = (f: FeaturedPuzzle) => f.h1.replace(/ Jigsaw Puzzle$/, '')

/** Category landing pages built from the app's picture packs. */
const THEMES: { key: string; label: string }[] = [
  { key: 'animal-jigsaw-puzzles', label: 'Animal puzzles' },
  { key: 'flower-jigsaw-puzzles', label: 'Flower puzzles' },
  { key: 'landscape-jigsaw-puzzles', label: 'Landscape puzzles' },
  { key: 'summer-jigsaw-puzzles', label: 'Summer puzzles' },
  { key: 'airplane-jigsaw-puzzles', label: 'Airplane puzzles' },
  { key: 'fantasy-jigsaw-puzzles', label: 'Fantasy puzzles' },
  { key: 'vintage-jigsaw-puzzles', label: 'Classic & vintage puzzles' },
  { key: 'mystery-jigsaw-puzzles', label: 'Mystery puzzles' },
]

/** Open a hand-written puzzle page inside the app; the real href stays for crawlers. */
function openPuzzle(e: React.MouseEvent, f: FeaturedPuzzle) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  useUiStore.getState().applyRoute('puzzle', featuredRoute(f))
  window.scrollTo({ top: 0 })
}

function PuzzleLinks({ title, items }: { title: string; items: FeaturedPuzzle[] }) {
  return (
    <nav className="footer-col" aria-label={title}>
      <h2 className="footer-col-title">{title}</h2>
      <ul>
        {items.map((f) => (
          <li key={f.slug}>
            <a href={featuredPath(f)} onClick={(e) => openPuzzle(e, f)}>
              {shortName(f)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Site footer: brand + call to action, links to all 10 hand-written puzzle
 * pages, a "Play" column, and a bottom bar with copyright and photo credit.
 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <BrandMark size={28} />
            <a
              className="footer-cta"
              href={featuredPath(HERO)}
              onClick={(e) => openPuzzle(e, HERO)}
            >
              Play the puzzle of the season
              <Icon name="arrow-right" size={16} />
            </a>
          </div>

          <PuzzleLinks title="Christmas & winter" items={CHRISTMAS} />
          <PuzzleLinks title="More puzzles" items={MORE} />

          <nav className="footer-col" aria-label="Puzzle themes">
            <h2 className="footer-col-title">Puzzle themes</h2>
            <ul>
              {THEMES.map((t) => (
                <li key={t.key}>
                  <a
                    href={`/${t.key}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                      e.preventDefault()
                      useUiStore.getState().showLanding(t.key)
                      window.scrollTo({ top: 0 })
                    }}
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Play">
            <h2 className="footer-col-title">Play</h2>
            <ul>
              <li>
                <a
                  href="/christmas-jigsaw-puzzles"
                  onClick={(e) => {
                    e.preventDefault()
                    useUiStore.getState().showLanding('christmas-jigsaw-puzzles')
                    window.scrollTo({ top: 0 })
                  }}
                >
                  Christmas jigsaw puzzles
                </a>
              </li>
              <li>
                <a
                  href="/300-piece-jigsaw-puzzles"
                  onClick={(e) => {
                    e.preventDefault()
                    useUiStore.getState().showLanding('300-piece-jigsaw-puzzles')
                    window.scrollTo({ top: 0 })
                  }}
                >
                  300 piece jigsaw puzzles
                </a>
              </li>
              <li>
                <a
                  href="/jigsaw-puzzles-for-adults"
                  onClick={(e) => {
                    e.preventDefault()
                    useUiStore.getState().showLanding('jigsaw-puzzles-for-adults')
                    window.scrollTo({ top: 0 })
                  }}
                >
                  Jigsaw puzzles for adults
                </a>
              </li>
              <li>
                <a
                  href="/jigsaw-puzzles-for-seniors"
                  onClick={(e) => {
                    e.preventDefault()
                    useUiStore.getState().showLanding('jigsaw-puzzles-for-seniors')
                    window.scrollTo({ top: 0 })
                  }}
                >
                  Jigsaw puzzles for seniors
                </a>
              </li>
              <li>
                <a
                  href="/create-a-custom-jigsaw-puzzle"
                  onClick={(e) => {
                    e.preventDefault()
                    useUiStore.getState().showCustom()
                    window.scrollTo({ top: 0 })
                  }}
                >
                  Make a puzzle from your photo
                </a>
              </li>
              <li>
                <button type="button" onClick={() => useUiStore.getState().openHowTo()}>
                  How to play
                </button>
              </li>
              <li>
                <button type="button" onClick={() => useUiStore.getState().openSettings()}>
                  Settings
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} JigsawJam. All rights reserved.</p>
          <p>
            Photos from{' '}
            <a href="https://pixabay.com" target="_blank" rel="noreferrer">
              Pixabay
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  )
}
