import { AD_SLOTS, AdUnit } from './AdSlot'
import './PlayAd.css'

/**
 * Fixed-size banner strip below the game (728x90 desktop, 320x100 phone; the
 * sizes come from PlayAd.css). It sits outside the .game element, so
 * fullscreen mode hides it, and the timer bar keeps it away from the pieces.
 */
export function PlayAd() {
  return (
    <aside className="play-ad" aria-label="Advertisement">
      <span className="play-ad-label">Advertisement</span>
      <div className="play-ad-box">
        <AdUnit slot={AD_SLOTS.play} className="play-ad-ins" />
      </div>
    </aside>
  )
}
