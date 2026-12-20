import { create } from 'zustand'
import type { Difficulty, PuzzleImage } from '@/types'
import type { GalleryPuzzle } from '@/data/gallery'
import { parseRoute, puzzleSlug, type PuzzleRef } from '@/router'
import { trackEvent } from '@/lib/firebase'
import { loadPlay, savePlay } from '@/lib/playSession'

export type View = 'home' | 'play' | 'puzzle' | 'landing' | 'custom'

interface UiState {
  view: View
  selectedImage: PuzzleImage | null
  difficulty: Difficulty

  previewImage: PuzzleImage | null
  showPreview: boolean

  showSettings: boolean
  showHowTo: boolean
  showProfile: boolean

  /** The puzzle shown on the detail page (null until resolved on a deep link). */
  detailPuzzle: GalleryPuzzle | null
  /** URL parts for the current puzzle detail page. */
  puzzleRoute: PuzzleRef | null
  /** Key of the active SEO landing page (landing/custom views), else null. */
  landingKey: string | null

  setView: (v: View) => void
  selectImage: (img: PuzzleImage | null) => void
  setDifficulty: (d: Difficulty) => void
  startPuzzle: (img: PuzzleImage, difficulty: Difficulty) => void
  goHome: () => void
  /** Open an SEO landing page (piece-count / audience) by its key. */
  showLanding: (key: string) => void
  /** Open the "create a custom jigsaw puzzle" page. */
  showCustom: () => void
  /** Open a puzzle's own detail page (its own URL with name + author). */
  viewPuzzle: (puzzle: GalleryPuzzle) => void
  /** Populate the detail puzzle once resolved from a deep link. */
  setDetailPuzzle: (puzzle: GalleryPuzzle) => void
  applyRoute: (view: View, puzzle?: PuzzleRef | null, landing?: string | null) => void

  openPreview: (img: PuzzleImage) => void
  closePreview: () => void

  openSettings: () => void
  closeSettings: () => void
  openHowTo: () => void
  closeHowTo: () => void
  openProfile: () => void
  closeProfile: () => void
}

const initialRoute = parseRoute()
// Reloading /play: reopen the puzzle this tab had open (see lib/playSession).
const resumed = initialRoute.view === 'play' ? loadPlay() : null

export const useUiStore = create<UiState>((set) => ({
  view: initialRoute.view,
  selectedImage: resumed?.image ?? null,
  difficulty: resumed?.difficulty ?? 'medium',
  previewImage: null,
  showPreview: false,
  showSettings: false,
  showHowTo: false,
  showProfile: false,
  detailPuzzle: null,
  puzzleRoute: initialRoute.puzzle,
  landingKey: initialRoute.landing,

  setView: (view) => set({ view }),
  selectImage: (selectedImage) => set({ selectedImage }),
  setDifficulty: (difficulty) => set({ difficulty }),
  startPuzzle: (img, difficulty) => {
    trackEvent('puzzle_play_click', { puzzle_id: img.id, difficulty })
    savePlay(img, difficulty)
    set({
      selectedImage: img,
      difficulty,
      view: 'play',
      showPreview: false,
      previewImage: null,
    })
  },
  goHome: () => set({ view: 'home', landingKey: null }),
  showLanding: (landingKey) => set({ view: 'landing', landingKey }),
  showCustom: () => set({ view: 'custom', landingKey: 'create-a-custom-jigsaw-puzzle' }),
  viewPuzzle: (puzzle) => {
    trackEvent('puzzle_open', { puzzle_id: puzzle.id, source: 'detail_page' })
    set({
      view: 'puzzle',
      detailPuzzle: puzzle,
      puzzleRoute: {
        category: puzzle.category,
        id: puzzle.id.replace(/^[a-z]-/, ''),
        slug: puzzleSlug(puzzle.slugTitle, puzzle.author),
      },
    })
  },
  setDetailPuzzle: (detailPuzzle) => set({ detailPuzzle }),
  applyRoute: (view, puzzle = null, landing = null) =>
    set((s) => ({
      view,
      puzzleRoute: puzzle,
      landingKey: landing,
      // Keep the resolved puzzle only if the route still points at it.
      detailPuzzle:
        puzzle && s.detailPuzzle && s.detailPuzzle.id === `c-${puzzle.id}` ? s.detailPuzzle : null,
    })),

  openPreview: (img) => {
    trackEvent('puzzle_open', { puzzle_id: img.id, source: 'preview' })
    set({ previewImage: img, showPreview: true })
  },
  closePreview: () => set({ showPreview: false }),

  openSettings: () => set({ showSettings: true }),
  closeSettings: () => set({ showSettings: false }),
  openHowTo: () => set({ showHowTo: true }),
  closeHowTo: () => set({ showHowTo: false }),
  openProfile: () => set({ showProfile: true }),
  closeProfile: () => set({ showProfile: false }),
}))
