// Home page: intro, three big action tiles, the 100-photo gallery, the
// hand-written puzzle pages (src/data/featuredPuzzles.mjs) in two card rows,
// other ways to play, and About + FAQ side by side.
// The prerender step (buildHome in scripts/seo-build.mjs) emits the same
// content as static HTML from the same data modules.
import { useEffect } from 'react'
import { useUiStore } from '@/store/uiStore'
import { Icon, type IconName } from '@/components/Icon'
import { SITE, absUrl, setMeta, setCanonical, setJsonLd, removeJsonLd, resetHead } from '@/lib/seo'
import { HOME_TITLE, HOME_DESC, HOME_FAQ } from '@/data/homeCopy.mjs'
import {
  FEATURED_PUZZLES,
  featuredPath,
  featuredSection,
} from '@/data/featuredPuzzles.mjs'
import { FeaturedGrid } from './FeaturedGrid'
import { ExtraGallery } from './ExtraGallery'
import { AD_SLOTS, AdSlot } from './AdSlot'
import './FeaturedHome.css'

/** 100 mixed photos shown under the intro - loaded in the browser, kept out of search (see ExtraGallery). */
const MORE_GALLERY = {
  base: '/more',
  heading: 'Pick a puzzle to play',
  intro:
    'Mountains and lakes, castles, waterfalls, foxes, owls and tigers, tulip fields, Venice, Santorini and more. Tap any picture, pick your piece count and play.',
}
const CHRISTMAS = FEATURED_PUZZLES.filter((f) => featuredSection(f) === 'christmas')
const MORE = FEATURED_PUZZLES.filter((f) => featuredSection(f) !== 'christmas')

type Tone = 'cyan' | 'yellow'

/** Open a landing page inside the app; the real href stays for crawlers and new tabs. */
function openLanding(e: React.MouseEvent, slug: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  if (slug === 'create-a-custom-jigsaw-puzzle') useUiStore.getState().showCustom()
  else useUiStore.getState().showLanding(slug)
  window.scrollTo({ top: 0 })
}

/** "More ways to play" tiles. */
const WAYS: { slug: string; label: string; icon: IconName; tone: Tone }[] = [
  { slug: 'christmas-jigsaw-puzzles', label: 'Christmas jigsaw puzzles', icon: 'snowflake', tone: 'cyan' },
  { slug: 'winter-jigsaw-puzzles', label: 'Winter jigsaw puzzles', icon: 'snowflake', tone: 'yellow' },
  { slug: '300-piece-jigsaw-puzzles', label: '300 piece jigsaw puzzles', icon: 'puzzle', tone: 'cyan' },
  { slug: 'jigsaw-puzzles-for-adults', label: 'Jigsaw puzzles for adults', icon: 'users', tone: 'yellow' },
  { slug: 'jigsaw-puzzles-for-seniors', label: 'Jigsaw puzzles for seniors', icon: 'senior', tone: 'cyan' },
  { slug: 'create-a-custom-jigsaw-puzzle', label: 'Make a puzzle from your photo', icon: 'camera', tone: 'yellow' },
]

/** schema.org @graph: WebSite, Organization, WebPage, the featured puzzles, FAQ. */
function homeGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': absUrl('/#website'),
        url: absUrl('/'),
        name: SITE,
        description: HOME_DESC,
        inLanguage: 'en',
        publisher: { '@id': absUrl('/#organization') },
      },
      {
        '@type': 'Organization',
        '@id': absUrl('/#organization'),
        name: SITE,
        url: absUrl('/'),
        logo: { '@type': 'ImageObject', url: absUrl('/logo.png') },
      },
      {
        '@type': 'WebPage',
        '@id': absUrl('/#webpage'),
        url: absUrl('/'),
        name: 'Free Online Jigsaw Puzzles',
        isPartOf: { '@id': absUrl('/#website') },
        inLanguage: 'en',
        mainEntity: { '@id': absUrl('/#puzzles') },
      },
      {
        '@type': 'ItemList',
        '@id': absUrl('/#puzzles'),
        name: 'Free online jigsaw puzzles',
        numberOfItems: FEATURED_PUZZLES.length,
        itemListElement: FEATURED_PUZZLES.map((f, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: f.h1,
          url: absUrl(featuredPath(f)),
          image: f.thumb,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': absUrl('/#faq'),
        mainEntity: HOME_FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }
}

export function GalleryHome() {
  useEffect(() => {
    document.title = HOME_TITLE
    setMeta('description', HOME_DESC)
    setCanonical('/')
    setJsonLd('ld-home', homeGraph())
    return () => {
      resetHead()
      removeJsonLd('ld-home')
    }
  }, [])

  return (
    <div className="fhome">
      <header className="fhome-intro">
        <h1>Free Online Jigsaw Puzzles</h1>
        <p>
          {FEATURED_PUZZLES.length} hand-picked jigsaw puzzles, each with its own story - from a glowing Christmas market
          to a steam train in the Scottish Highlands. Free to play in your browser at 12 to 300
          pieces. No download, no sign-up.
        </p>
      </header>

      <nav className="fhome-actions" aria-label="Start playing">
        <a
          className="fhome-action fhome-action--primary"
          href="#puzzles"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('puzzles')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
        >
          <span className="fhome-action-label">Play puzzles</span>
          <Icon name="puzzle" size={40} className="fhome-action-icon" />
        </a>
        <a
          className="fhome-action fhome-action--cyan"
          href="/christmas-jigsaw-puzzles"
          onClick={(e) => openLanding(e, 'christmas-jigsaw-puzzles')}
        >
          <span className="fhome-action-label">Christmas puzzles</span>
          <Icon name="snowflake" size={40} className="fhome-action-icon" />
        </a>
        <a
          className="fhome-action fhome-action--yellow"
          href="/create-a-custom-jigsaw-puzzle"
          onClick={(e) => openLanding(e, 'create-a-custom-jigsaw-puzzle')}
        >
          <span className="fhome-action-label">Make a puzzle</span>
          <Icon name="camera" size={40} className="fhome-action-icon" />
        </a>
      </nav>

      <section id="puzzles" className="fhome-section fhome-more-gallery" aria-label="More jigsaw puzzles">
        <ExtraGallery gallery={MORE_GALLERY} dense />
      </section>

      <AdSlot slot={AD_SLOTS.home} />

      <section className="fhome-section" aria-labelledby="fhome-xmas">
        <h2 id="fhome-xmas" className="fhome-head">Christmas and winter jigsaw puzzles</h2>
        <FeaturedGrid items={CHRISTMAS} row />
      </section>

      <section className="fhome-section" aria-labelledby="fhome-more">
        <h2 id="fhome-more" className="fhome-head">More free jigsaw puzzles</h2>
        <FeaturedGrid items={MORE} row />
      </section>

      <section className="fhome-section" aria-labelledby="fhome-ways">
        <h2 id="fhome-ways" className="fhome-head">More ways to play</h2>
        <ul className="fhome-ways">
          {WAYS.map((w) => (
            <li key={w.slug}>
              <a className={`fhome-way fhome-way--${w.tone}`} href={`/${w.slug}`} onClick={(e) => openLanding(e, w.slug)}>
                <Icon name={w.icon} size={34} className="fhome-way-icon" />
                <strong>{w.label}</strong>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="fhome-section fhome-split">
        <section className="fhome-about" aria-labelledby="fhome-about">
          <h2 id="fhome-about">About JigsawJam</h2>
          <p>
            JigsawJam is a home for free online jigsaw puzzles you can play right in your browser - no
            login, no app and no downloads. Instead of thousands of look-alike pictures, every puzzle
            here is chosen by hand and comes with its own page: what is in the photo, the story behind
            it, the best piece count and tips for solving it.
          </p>
          <p>
            Every puzzle can be played at 12, 48, 108 or 300 pieces, on a phone, tablet or computer.
            Pick a quick 12-piece warm-up or settle in with a 300-piece challenge.
          </p>
        </section>

        <section className="fhome-faq-wrap" aria-labelledby="fhome-faq">
          <h2 id="fhome-faq">Frequently asked questions</h2>
          <dl className="fhome-faq">
            {HOME_FAQ.map((f) => (
              <div key={f.q}>
                <dt>{f.q}</dt>
                <dd>{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  )
}
