// "Show N more puzzles" gallery on a landing page (/christmas-jigsaw-puzzles).
//
// Deliberately kept out of search: nothing here is in the prerendered HTML, the
// photo list is only fetched after a click (crawlers don't click), and
// robots.txt disallows the image folder. Each photo opens straight into the
// preview -> /play (noindex), so it adds no URLs to the site.
import { useState } from 'react'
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
}

// Survives leaving for /play and coming back, so the grid stays open.
const loaded = new Map<string, GalleryItem[]>()

function toPuzzle(base: string, it: GalleryItem): PuzzleImage {
  return {
    id: `x-${it.id}`,
    url: `${base}/${it.id}.webp`,
    thumbUrl: `${base}/t/${it.id}.webp`,
    width: it.w,
    height: it.h,
  }
}

export function ExtraGallery({ gallery }: { gallery: LandingGallery }) {
  const [items, setItems] = useState<GalleryItem[] | null>(loaded.get(gallery.base) ?? null)
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')

  const show = async () => {
    setState('loading')
    try {
      const res = await fetch(`${gallery.base}/index.json`)
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { images: GalleryItem[] }
      loaded.set(gallery.base, data.images)
      setItems(data.images)
      setState('idle')
    } catch {
      setState('error')
    }
  }

  return (
    <div className="xgal" data-nosnippet>
      <h2 className="section-title ghome-faq-title">{gallery.heading}</h2>
      <p className="ghome-about-lead">{gallery.intro}</p>

      {items ? (
        <ul className="xgal-grid">
          {items.map((it) => (
            <li key={it.id}>
              <button
                type="button"
                className="xgal-item"
                onClick={() => useUiStore.getState().openPreview(toPuzzle(gallery.base, it))}
              >
                <img
                  src={`${gallery.base}/t/${it.id}.webp`}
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
      ) : (
        <div className="xgal-cta">
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={show}
            disabled={state === 'loading'}
          >
            {state === 'loading' ? <Spinner size={18} /> : null}
            {gallery.button}
          </button>
          {state === 'error' ? (
            <p className="xgal-error">Those puzzles didn't load. Please try again.</p>
          ) : null}
        </div>
      )}
    </div>
  )
}
