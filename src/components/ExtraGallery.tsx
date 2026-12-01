// Extra photo gallery on a landing page (/christmas-jigsaw-puzzles).
//
// Deliberately kept out of search: nothing here is in the prerendered HTML, and
// robots.txt disallows the gallery folder - including its index.json - so when
// Googlebot renders the page it can't fetch the list and the grid stays empty.
// Each photo opens straight into the preview -> /play (noindex), so it adds no
// URLs to the site.
import { useEffect, useState } from 'react'
import { useUiStore } from '@/store/uiStore'
import type { LandingGallery } from '@/data/landings'
import type { PuzzleImage } from '@/types'
import { Spinner } from './Spinner'
import './ExtraGallery.css'

interface GalleryItem {
  id: string
  name: string
  w: number
  h: number
  /** Absolute image/thumb URLs (app packs on the CDN). Default: `<base>/<id>.webp` and `<base>/t/<id>.webp`. */
  url?: string
  thumb?: string
}

/** index.json is either a flat `images` list or named `sections` (one per app pack). */
interface GallerySection {
  title: string | null
  images: GalleryItem[]
}

// Survives leaving for /play and coming back, so the grid stays open.
const loaded = new Map<string, GallerySection[]>()

const fullUrl = (base: string, it: GalleryItem) => it.url ?? `${base}/${it.id}.webp`
const thumbUrl = (base: string, it: GalleryItem) => it.thumb ?? `${base}/t/${it.id}.webp`

function toPuzzle(base: string, it: GalleryItem): PuzzleImage {
  return {
    id: `x-${it.id}`,
    url: fullUrl(base, it),
    thumbUrl: thumbUrl(base, it),
    width: it.w,
    height: it.h,
  }
}

/** `dense`: the home page's 6-column grid of square thumbnails. */
export function ExtraGallery({ gallery, dense = false }: { gallery: LandingGallery; dense?: boolean }) {
  // Tall pictures (the app's 2:3 art packs) keep their shape instead of a 3:2 crop.
  const portrait = !!gallery.portrait
  const gridClass = dense
    ? 'xgal-grid xgal-grid--dense'
    : portrait
      ? 'xgal-grid xgal-grid--portrait'
      : 'xgal-grid'
  const [sections, setSections] = useState<GallerySection[] | null>(loaded.get(gallery.base) ?? null)
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')

  const load = async () => {
    setState('loading')
    try {
      const res = await fetch(`${gallery.base}/index.json`)
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { images?: GalleryItem[]; sections?: GallerySection[] }
      const secs = data.sections ?? [{ title: null, images: data.images ?? [] }]
      loaded.set(gallery.base, secs)
      setSections(secs)
      setState('idle')
    } catch {
      setState('error')
    }
  }

  useEffect(() => {
    if (!loaded.has(gallery.base)) void load()
  }, [gallery.base])

  return (
    <div className="xgal" data-nosnippet>
      <h2 className="section-title ghome-faq-title">{gallery.heading}</h2>
      <p className="ghome-about-lead">{gallery.intro}</p>

      {sections ? (
        sections.map((sec, si) => (
          <div key={sec.title ?? si}>
            {sec.title ? <h3 className="xgal-pack">{sec.title}</h3> : null}
            <ul className={gridClass}>
              {sec.images.map((it) => (
                <li key={it.id}>
                  <button
                    type="button"
                    className="xgal-item"
                    style={portrait ? { aspectRatio: `${it.w} / ${it.h}` } : undefined}
                    onClick={() => useUiStore.getState().openPreview(toPuzzle(gallery.base, it))}
                  >
                    <img
                      src={thumbUrl(gallery.base, it)}
                      alt={`${it.name} jigsaw puzzle`}
                      width={400}
                      height={Math.round((400 * it.h) / it.w)}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : state === 'error' ? (
        <div className="xgal-cta">
          <p className="xgal-error">Those puzzles didn't load.</p>
          <button type="button" className="btn" onClick={load}>
            Try again
          </button>
        </div>
      ) : (
        <div className="xgal-cta">
          <Spinner size={28} />
        </div>
      )}
    </div>
  )
}
