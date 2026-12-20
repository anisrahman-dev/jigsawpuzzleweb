import { useEffect, useState } from 'react'
import { featuredBySlug } from '@/data/featuredPuzzles.mjs'
import type { LandingDaily } from '@/data/landings'
import { useUiStore } from '@/store/uiStore'
import type { Difficulty, PuzzleImage } from '@/types'

function localDay(now: Date) {
  // Number calendar dates independently of daylight-saving changes.
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000
}

export function DailyLandingPuzzle({ daily }: { daily: LandingDaily }) {
  const [day, setDay] = useState(() => localDay(new Date()))

  useEffect(() => {
    let timer: number
    function updateDay() {
      window.clearTimeout(timer)
      const now = new Date()
      setDay(localDay(now))
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      timer = window.setTimeout(updateDay, midnight.getTime() - now.getTime())
    }
    updateDay()
    document.addEventListener('visibilitychange', updateDay)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', updateDay)
    }
  }, [])

  const index = day % daily.slugs.length
  const puzzle = featuredBySlug(daily.slugs[index])

  function play(difficulty: Difficulty) {
    const image: PuzzleImage = {
      id: `c-${puzzle.id}`,
      url: puzzle.image,
      thumbUrl: puzzle.thumb,
      width: puzzle.width,
      height: puzzle.height,
    }
    useUiStore.getState().startPuzzle(image, difficulty)
  }

  return (
    <section className="landing-daily" aria-labelledby="landing-daily-title">
      <h2 className="section-title" id="landing-daily-title">{daily.heading}</h2>
      <div className="landing-daily-card">
        <img src={puzzle.thumb} alt={puzzle.alt} width={puzzle.width} height={puzzle.height} />
        <div className="landing-daily-body">
          <h3>{puzzle.h1}</h3>
          <p className="ghome-about-lead">{daily.intro}</p>
          <div className="landing-daily-actions">
            <button type="button" className="btn btn--primary" onClick={() => play('easy')}>
              Play 12 pieces
            </button>
            <button type="button" className="btn" onClick={() => play('medium')}>
              Play 48 pieces
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
