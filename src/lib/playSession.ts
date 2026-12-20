// Keeps the open puzzle in sessionStorage so reloading /play brings back the
// same picture with every piece where the player left it. sessionStorage is
// per tab, so two tabs can each hold their own game.
import type { Difficulty, Group, GameStatus, PuzzleImage } from '@/types'

const KEY = 'jj.play.v1'

export interface SavedProgress {
  /** Play-surface size the board was built for; restoring rebuilds at this size. */
  surfaceW: number
  surfaceH: number
  cols: number
  rows: number
  /** groupId of each piece, indexed by piece id. */
  groupOf: number[]
  groups: Record<number, Group>
  zCounter: number
  moves: number
  startedAt: number | null
  status: GameStatus
}

interface SavedPlay {
  image: PuzzleImage
  difficulty: Difficulty
  progress?: SavedProgress
}

function read(): SavedPlay | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as SavedPlay) : null
  } catch {
    return null
  }
}

function write(data: SavedPlay): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* storage full or blocked - reload just starts a fresh puzzle */
  }
}

/** The puzzle that was open in this tab, if any. */
export function loadPlay(): { image: PuzzleImage; difficulty: Difficulty } | null {
  const s = read()
  return s ? { image: s.image, difficulty: s.difficulty } : null
}

/** A new puzzle was started: remember it and forget the previous one's pieces. */
export function savePlay(image: PuzzleImage, difficulty: Difficulty): void {
  write({ image, difficulty })
}

/** Saved piece positions for this exact puzzle, if any. */
export function loadProgress(imageId: string, difficulty: Difficulty): SavedProgress | null {
  const s = read()
  if (!s?.progress || s.image.id !== imageId || s.difficulty !== difficulty) return null
  return s.progress
}

export function saveProgress(imageId: string, difficulty: Difficulty, progress: SavedProgress): void {
  const s = read()
  if (!s || s.image.id !== imageId || s.difficulty !== difficulty) return
  write({ ...s, progress })
}
