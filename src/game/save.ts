import { BUILDINGS } from './data/buildings'
import { newGame } from './engine'
import type { GameState } from './types'

const KEY = 'pizzaclicker.save'
/** Bump when the save shape changes in a way old saves cannot be read. */
const VERSION = 1

type Envelope = { version: number; state: GameState }

/**
 * Writes the game to localStorage.
 * @param state - the game-state slice to persist
 */
export function saveGame(state: GameState): void {
  try {
    const env: Envelope = { version: VERSION, state: { ...state, savedAt: Date.now() } }
    localStorage.setItem(KEY, JSON.stringify(env))
  } catch {
    // storage unavailable (private mode, quota): the game still plays, it just won't persist
  }
}

/**
 * Reads the saved game, tolerating missing or older data.
 * @returns the saved state, or null when there is no usable save
 */
export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const env = JSON.parse(raw) as Envelope
    if (env.version !== VERSION || !env.state) return null
    const s = { ...newGame(), ...env.state }
    // pad building counts if new buildings were added since the save was written
    s.buildings = BUILDINGS.map((_, i) => env.state.buildings?.[i] ?? 0)
    return s
  } catch {
    return null
  }
}

/** Deletes the saved game. */
export function wipeSave(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing to do: no storage means no save
  }
}
