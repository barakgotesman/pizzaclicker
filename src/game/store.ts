import { create } from 'zustand'
import { pickNewsIndex } from './data/news'
import {
  availableUpgrades,
  buyBuilding,
  buyUpgrade,
  clickGain,
  earn,
  newAchievements,
  newGame,
  offlineGain,
  pps,
} from './engine'
import { loadGame, saveGame, wipeSave } from './save'
import type { BuyAmount, GameState } from './types'

/** What a caught golden pizza box gave the player (text is built in the UI, in the player's language). */
export type GoldenResult = { kind: 'frenzy'; seconds: number } | { kind: 'lucky'; amount: number } | { kind: 'tap'; seconds: number }

/** What a toast says. Stored as data, not text, so it can be shown in either language. */
export type ToastBody =
  | { kind: 'achievement'; achievementId: string }
  | { kind: 'welcome'; gain: number }
  | { kind: 'golden'; result: GoldenResult }
  | { kind: 'tier'; tier: number }

export type Toast = { id: number; body: ToastBody }

type Actions = {
  tap: () => number
  buy: (index: number) => void
  buyUpgrade: (id: string) => void
  setBuyAmount: (n: BuyAmount) => void
  tick: (dtSeconds: number, now: number) => void
  catchGolden: () => GoldenResult
  rotateNews: () => void
  dismissToast: (id: number) => void
  reset: () => void
}

type Extra = { toasts: Toast[]; newsIndex: number; tapCount: number }

export type Store = GameState & Extra & Actions

let toastId = 1

/**
 * Pushes a toast from anywhere (store actions and components).
 * Only the three most recent toasts are kept so they never pile up.
 * @param body - what the toast says
 */
export function pushToast(body: ToastBody): void {
  useGame.setState((s) => ({ toasts: [...s.toasts, { id: toastId++, body }].slice(-3) }))
}

/**
 * Loads the saved game and applies offline earnings.
 * @returns the starting state and an optional welcome-back toast
 */
function initial(): { state: GameState; welcome: Toast | null } {
  const saved = loadGame()
  if (!saved) return { state: newGame(), welcome: null }
  const now = Date.now()
  const gain = offlineGain(saved, now)
  const state = earn(saved, gain)
  const welcome: Toast | null = gain >= 1 ? { id: toastId++, body: { kind: 'welcome', gain: Math.floor(gain) } } : null
  return { state, welcome }
}

const boot = initial()

/** The single game store: state plus every action the UI can dispatch. */
export const useGame = create<Store>((set, get) => ({
  ...boot.state,
  toasts: boot.welcome ? [boot.welcome] : [],
  newsIndex: pickNewsIndex(boot.state),
  tapCount: 0,

  /** Taps the pizza: earns the tap gain and returns it so the UI can print "+N". */
  tap: () => {
    const s = get()
    const gain = clickGain(s)
    set({ ...earn(s, gain), clicks: s.clicks + 1, tapCount: s.tapCount + 1 })
    return gain
  },

  /** Buys the selected bulk amount of a building (as many as affordable). */
  buy: (index) => {
    const s = get()
    const next = buyBuilding(s, index, s.buyAmount)
    if (next) set(next)
  },

  buyUpgrade: (id) => {
    const next = buyUpgrade(get(), id)
    if (next) set(next)
  },

  setBuyAmount: (n) => set({ buyAmount: n }),

  /** Advances the game by `dt` seconds: production, buff expiry, achievements. */
  tick: (dt, now) => {
    const s = get()
    let next: GameState = earn(s, pps(s, now) * dt)
    if (next.buff && next.buff.until <= now) next = { ...next, buff: null }
    const unlocked = newAchievements(next)
    if (unlocked.length) {
      next = { ...next, achievements: [...next.achievements, ...unlocked] }
      const toasts: Toast[] = unlocked.map((achievementId) => ({ id: toastId++, body: { kind: 'achievement', achievementId } }))
      set({ ...next, toasts: [...s.toasts, ...toasts].slice(-3) })
      return
    }
    set(next)
  },

  /** Applies a random reward for catching a golden pizza box; returns what it gave. */
  catchGolden: () => {
    const s = get()
    const now = Date.now()
    const roll = Math.random()
    let next: GameState = { ...s, goldenClicks: s.goldenClicks + 1 }
    let result: GoldenResult
    if (roll < 0.45) {
      next = { ...next, buff: { kind: 'frenzy', until: now + 30_000 } }
      result = { kind: 'frenzy', seconds: 30 }
    } else if (roll < 0.85) {
      // like the genre's 'Lucky': 15% of the bank, capped at 15 minutes of production
      const bonus = Math.min(s.pizzas * 0.15, pps(s, now) * 900) + 13
      next = earn(next, bonus)
      result = { kind: 'lucky', amount: Math.floor(bonus) }
    } else {
      next = { ...next, buff: { kind: 'clickfrenzy', until: now + 10_000 } }
      result = { kind: 'tap', seconds: 10 }
    }
    set(next)
    return result
  },

  rotateNews: () => set({ newsIndex: pickNewsIndex(get()) }),
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

  reset: () => {
    wipeSave()
    set({ ...newGame(), toasts: [], tapCount: 0 })
  },
}))

/** Persists the game-state slice only (no actions, no UI state). */
export function persist(): void {
  const s = useGame.getState()
  saveGame({
    pizzas: s.pizzas,
    totalBaked: s.totalBaked,
    clicks: s.clicks,
    goldenClicks: s.goldenClicks,
    buildings: s.buildings,
    upgrades: s.upgrades,
    achievements: s.achievements,
    buff: s.buff,
    buyAmount: s.buyAmount,
    savedAt: Date.now(),
  })
}

/**
 * Selector for upgrades the player can currently see.
 * @param s - the store
 * @returns available upgrades, cheapest first
 */
export const selectUpgrades = (s: Store) => availableUpgrades(s)
