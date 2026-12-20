import { useEffect, useRef } from 'react'
import './PlayAd.css'

/** AdSense publisher id (same as the loader script in index.html). */
const AD_CLIENT = 'ca-pub-9696904197260123'

/**
 * Display ad unit shown under the play area. Create it in AdSense →
 * Ads → By ad unit → Display ads, then paste its data-ad-slot number here.
 * While empty, the space is still reserved but no ad is requested.
 */
const PLAY_AD_SLOT = '6022319452'

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

/**
 * Fixed-size banner strip below the game (728x90 desktop, 320x100 phone; the
 * sizes come from PlayAd.css). It sits outside the .game element, so
 * fullscreen mode hides it, and the timer bar keeps it away from the pieces.
 */
export function PlayAd() {
  const insRef = useRef<HTMLModElement>(null)

  useEffect(() => {
    const ins = insRef.current
    if (!PLAY_AD_SLOT || !ins || ins.dataset.adsbygoogleStatus) return
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      /* ad blocked or script not loaded - the strip just stays empty */
    }
  }, [])

  return (
    <aside className="play-ad" aria-label="Advertisement">
      <span className="play-ad-label">Advertisement</span>
      <div className="play-ad-box">
        {PLAY_AD_SLOT ? (
          <ins
            ref={insRef}
            className="adsbygoogle play-ad-ins"
            data-ad-client={AD_CLIENT}
            data-ad-slot={PLAY_AD_SLOT}
          />
        ) : null}
      </div>
    </aside>
  )
}
