import { useEffect, useRef } from 'react'
import './AdSlot.css'

/** AdSense publisher id (same as the loader script in index.html). */
const AD_CLIENT = 'ca-pub-9696904197260123'

/** Display ad units (AdSense → Ads → By ad unit), all responsive. */
export const AD_SLOTS = {
  play: '6022319452',
  puzzle: '1783178190',
  landing: '9470096523',
  home: '8454554449',
} as const

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

/**
 * One AdSense unit in a box of fixed size, so the page never jumps when the ad
 * loads. The sizes come from CSS (AdSlot.css / PlayAd.css): responsive units
 * without data-ad-format fill exactly the box they are given.
 *
 * The site changes pages without reloading, so give each placement a `key`
 * that changes with the page: a new <ins> then requests a new ad.
 */
export function AdUnit({ slot, className = '' }: { slot: string; className?: string }) {
  const insRef = useRef<HTMLModElement>(null)

  useEffect(() => {
    const ins = insRef.current
    if (!ins || ins.dataset.adsbygoogleStatus) return
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      /* ad blocked or script not loaded - the box just stays empty */
    }
  }, [])

  return <ins ref={insRef} className={`adsbygoogle ${className}`} data-ad-client={AD_CLIENT} data-ad-slot={slot} />
}

/** Labelled ad block between sections of a content page. */
export function AdSlot({ slot }: { slot: string }) {
  return (
    <aside className="ad-slot" aria-label="Advertisement">
      <span className="ad-slot-label">Advertisement</span>
      <AdUnit slot={slot} className="ad-slot-ins" />
    </aside>
  )
}
