// Landing pages (/jigsaw-puzzles-for-seniors, /christmas-jigsaw-puzzles,
// /300-piece-jigsaw-puzzles). Content comes from src/data/landings.json via the
// store's landingKey. A page lists its own puzzle groups when it has them;
// otherwise every hand-written puzzle page is shown, easiest first.
// scripts/seo-build.mjs prerenders the same content in the same order.
import { useEffect } from 'react'
import { landingByKey, LANDING_KEYS, type LandingLink } from '@/data/landings'
import { FEATURED_PUZZLES, featuredBySlug } from '@/data/featuredPuzzles.mjs'
import { useUiStore } from '@/store/uiStore'
import { applyLandingHead } from './landingSeo'
import { DailyLandingPuzzle } from './DailyLandingPuzzle'
import { FeaturedGrid } from './FeaturedGrid'
import { ExtraGallery } from './ExtraGallery'
import { AD_SLOTS, AdSlot } from './AdSlot'
import './GalleryHome.css'

/** Gentlest puzzles first; ties keep their original order. */
const EASIEST_FIRST = [...FEATURED_PUZZLES].sort(
  (a, b) => a.recommended.pieces - b.recommended.pieces,
)

/** Follow a link to another landing page inside the app; anything else loads normally. */
function openLink(e: React.MouseEvent, l: LandingLink) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  const key = l.href.replace(/^\/+/, '')
  if (key === '') {
    e.preventDefault()
    useUiStore.getState().goHome()
  } else if (key === 'create-a-custom-jigsaw-puzzle') {
    e.preventDefault()
    useUiStore.getState().showCustom()
  } else if (LANDING_KEYS.has(key)) {
    e.preventDefault()
    useUiStore.getState().showLanding(key)
  }
}

export function LandingPage() {
  const landingKey = useUiStore((s) => s.landingKey)
  const landing = landingKey ? landingByKey(landingKey) : null

  useEffect(() => {
    if (!landing) return
    const cleanup = applyLandingHead(landing)
    if (landing.difficulty) useUiStore.getState().setDifficulty(landing.difficulty)
    return cleanup
  }, [landing])

  if (!landing) return null

  return (
    <div className="gallery">
      <h1 className="sr-only">{landing.h1}</h1>

      <section className="ghome-about" aria-labelledby="landing-title">
        <div className="ghome-head">
          <div className="ghome-head-text">
            <span className="ghome-eyebrow">Free online jigsaw puzzles</span>
            <h2 className="section-title" id="landing-title">
              {landing.h1}
            </h2>
          </div>
        </div>
        <p className="ghome-about-lead">{landing.lead}</p>
        {landing.daily ? <DailyLandingPuzzle daily={landing.daily} /> : null}
        {landing.gallery && !landing.gallery.crawlable ? <ExtraGallery gallery={landing.gallery} /> : null}
        {landing.paras.map((p, i) => (
          <p className="ghome-about-lead" key={i}>
            {p}
          </p>
        ))}

        {landing.groups ? (
          landing.groups.map((g) => (
            <div key={g.heading}>
              <h2 className="section-title ghome-faq-title">{g.heading}</h2>
              {g.intro ? <p className="ghome-about-lead">{g.intro}</p> : null}
              <FeaturedGrid items={g.slugs.map(featuredBySlug)} badge={g.badge} />
            </div>
          ))
        ) : (
          <>
            <h2 className="section-title ghome-faq-title">Pick a puzzle</h2>
            <FeaturedGrid items={EASIEST_FIRST} />
          </>
        )}

        {/* Keyed by page: switching landing pages without a reload requests new ads. */}
        <AdSlot key={`${landingKey}-1`} slot={AD_SLOTS.landing} />

        {landing.gallery?.crawlable ? <ExtraGallery gallery={landing.gallery} /> : null}

        {landing.sections?.map((s) => (
          <div key={s.heading}>
            <h2 className="section-title ghome-faq-title">{s.heading}</h2>
            {s.paras?.map((p, i) => (
              <p className="ghome-about-lead" key={i}>
                {p}
              </p>
            ))}
            {s.items ? (
              <ul className="ghome-about-lead">
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}

        {landing.sections?.length ? <AdSlot key={`${landingKey}-2`} slot={AD_SLOTS.landing} /> : null}

        <h2 className="section-title ghome-faq-title">Frequently asked questions</h2>
        <dl className="ghome-faq">
          {landing.faq.map(([q, a]) => (
            <div className="ghome-faq-item" key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>

        {landing.related ? (
          <>
            <h2 className="section-title ghome-faq-title">More ways to play</h2>
            <ul className="ghome-about-lead">
              {landing.related.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={(e) => openLink(e, l)}>
                    {l.label}
                  </a>
                  {l.note ? ` - ${l.note}` : null}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>
    </div>
  )
}
