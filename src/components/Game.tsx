import { useEffect, useRef, useState } from 'react'
import { useUiStore } from '@/store/uiStore'
import { usePuzzleStore } from '@/store/puzzleStore'
import { loadImage } from '@/api/pixabay'
import { SITE, setMeta } from '@/lib/seo'
import { useElementSize } from '@/hooks/useElementSize'
import { usePanZoom } from '@/hooks/usePanZoom'
import { useFullscreen } from '@/hooks/useFullscreen'
import { PuzzleBoard } from './PuzzleBoard'
import { Controls } from './Controls'
import { Timer } from './Timer'
import { CompletionModal } from './CompletionModal'
import { ZoomControls } from './ZoomControls'
import { Spinner } from './Spinner'
import { loadProgress } from '@/lib/playSession'

// The board needs room to build. 200px tall lets it start on a phone held
// sideways (even an iPhone SE, ~225px of play area) - the board scales to fit.
const MIN_STAGE_H = 200

type LoadState = 'idle' | 'loading' | 'ready' | 'error'

/** Orchestrates a single play session: load image → build puzzle → render board. */
export function Game() {
  const selectedImage = useUiStore((s) => s.selectedImage)
  const difficulty = useUiStore((s) => s.difficulty)
  const goHome = useUiStore((s) => s.goHome)

  const [wrapRef, size] = useElementSize<HTMLDivElement>()
  usePanZoom(wrapRef)
  const gameRef = useRef<HTMLDivElement>(null)
  const { isFullscreen, toggle: toggleFullscreen, supported: canFullscreen } = useFullscreen(gameRef)

  // The play view is an interactive game, not indexable content - title + noindex.
  useEffect(() => {
    document.title = `Play a Jigsaw Puzzle | ${SITE}`
    setMeta('robots', 'noindex,follow')
    return () => setMeta('robots', 'index,follow')
  }, [])
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [state, setState] = useState<LoadState>('idle')
  const [reloadKey, setReloadKey] = useState(0)
  const setupKey = useRef<string>('')

  // Subscribe to the store so the board appears once the puzzle is built for
  // the current image. (Mutating a ref does not re-render - this does.)
  const puzzleReady = usePuzzleStore(
    (s) => s.shapes !== null && s.image?.id === selectedImage?.id,
  )

  // Load the source image whenever the selection changes.
  useEffect(() => {
    if (!selectedImage) return
    let cancelled = false
    setState('loading')
    setImg(null)
    setupKey.current = ''
    loadImage(selectedImage.url)
      .then((el) => {
        if (cancelled) return
        setImg(el)
        setState('ready')
      })
      .catch(() => !cancelled && setState('error'))
    return () => {
      cancelled = true
    }
  }, [selectedImage, reloadKey])

  // Build the puzzle once the image is loaded and we know the surface size.
  useEffect(() => {
    if (!selectedImage || !img || size.width < 320 || size.height < MIN_STAGE_H) return
    const key = `${selectedImage.id}|${difficulty}`
    if (setupKey.current === key) return
    setupKey.current = key
    // After a reload, rebuild at the saved surface size so every piece lands
    // exactly where it was, then put them back.
    const saved = loadProgress(selectedImage.id, difficulty)
    const store = usePuzzleStore.getState()
    store.setup({
      image: selectedImage,
      difficulty,
      surfaceW: saved?.surfaceW ?? size.width,
      surfaceH: saved?.surfaceH ?? size.height,
    })
    if (saved && store.restore(saved)) {
      const stage = wrapRef.current
      if (stage) usePuzzleStore.getState().centerView(stage.clientWidth, stage.clientHeight)
    }
  }, [selectedImage, difficulty, img, size.width, size.height])

  // Entering/leaving fullscreen resizes the stage; recentre the board in the
  // new size once layout settles (no-op until the puzzle is built).
  useEffect(() => {
    const stage = wrapRef.current
    if (!stage) return
    const id = requestAnimationFrame(() =>
      usePuzzleStore.getState().centerView(stage.clientWidth, stage.clientHeight),
    )
    return () => cancelAnimationFrame(id)
  }, [isFullscreen, wrapRef])

  if (!selectedImage) {
    return (
      <div className="game-empty">
        <p>No image selected.</p>
        <button className="btn btn--primary" onClick={goHome}>
          Choose an image
        </button>
      </div>
    )
  }

  const ready = state === 'ready' && puzzleReady

  return (
    <div className="game" ref={gameRef}>
      <Controls
        canFullscreen={canFullscreen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
      <div className="game-body">
        <div className="game-stage" ref={wrapRef}>
        {state === 'loading' && (
          <div className="game-overlay">
            <Spinner />
            <p>Loading image…</p>
          </div>
        )}
        {state === 'error' && (
          <div className="game-overlay">
            <p>Couldn’t load that image.</p>
            <div className="game-overlay-actions">
              <button className="btn btn--primary" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </button>
              <button className="btn" onClick={goHome}>
                Pick another
              </button>
            </div>
          </div>
        )}
        {/* Image is decoded but the board geometry is still being built. */}
        {state === 'ready' && img && !puzzleReady && (
          <div className="game-overlay">
            <Spinner />
            <p>Cutting your puzzle…</p>
          </div>
        )}
          {ready && img && <PuzzleBoard img={img} />}
        </div>
        {ready && <ZoomControls />}
      </div>
      <Timer />
      <CompletionModal />
    </div>
  )
}
