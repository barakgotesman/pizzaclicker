import { ACHIEVEMENTS } from './data/achievements'
import { BUILDINGS } from './data/buildings'
import { UPGRADES, UPGRADE_BY_ID } from './data/upgrades'
import type { BuyAmount, GameState, UpgradeDef } from './types'

/** Each building you own makes the next one 15% more expensive (same curve the genre is balanced around). */
export const PRICE_GROWTH = 1.15
/** Golden "Hot Rush" multiplier on pizzas per second. */
export const FRENZY_MULT = 7
/** Golden "Tap Frenzy" multiplier on tap power. */
export const CLICK_FRENZY_MULT = 777
/** Offline progress is capped and discounted so leaving the tab is fair, not optimal. */
export const OFFLINE_CAP_SECONDS = 4 * 3600
/** Fraction of normal production you earn while away. */
export const OFFLINE_RATE = 0.5
/** A building appears in the shop once you have baked this fraction of its price. */
const REVEAL_FRACTION = 0.6
/** Taps also earn this fraction of per-second production, so tapping stays relevant late game. */
const TAP_PPS_SHARE = 0.01

/**
 * Creates a fresh game with nothing owned.
 * @param now - timestamp (ms) to stamp as the save time
 * @returns a brand new game state
 */
export function newGame(now = Date.now()): GameState {
  return {
    pizzas: 0,
    totalBaked: 0,
    clicks: 0,
    goldenClicks: 0,
    buildings: BUILDINGS.map(() => 0),
    upgrades: [],
    achievements: [],
    buff: null,
    buyAmount: 1,
    savedAt: now,
  }
}

/**
 * Price of the next single building of a kind.
 * @param index - building index in BUILDINGS
 * @param owned - how many of that building are already owned
 * @returns price in pizzas, rounded up
 */
export function priceOf(index: number, owned: number): number {
  return Math.ceil(BUILDINGS[index].basePrice * PRICE_GROWTH ** owned)
}

/**
 * Cost of buying `n` buildings in a row, using the closed-form geometric series
 * (a loop would be slow when the player buys 100 at once on every render).
 * @param index - building index in BUILDINGS
 * @param owned - how many are already owned
 * @param n - how many to buy
 * @returns total price in pizzas, rounded up
 */
export function bulkCost(index: number, owned: number, n: number): number {
  const first = BUILDINGS[index].basePrice * PRICE_GROWTH ** owned
  return Math.ceil((first * (PRICE_GROWTH ** n - 1)) / (PRICE_GROWTH - 1))
}

/**
 * How many buildings of a kind the wallet can afford right now.
 * @param index - building index in BUILDINGS
 * @param owned - how many are already owned
 * @param pizzas - pizzas available to spend
 * @returns the largest n with bulkCost(index, owned, n) <= pizzas (0 when none)
 */
export function maxAffordable(index: number, owned: number, pizzas: number): number {
  const first = BUILDINGS[index].basePrice * PRICE_GROWTH ** owned
  // invert the geometric series: first * (g^n - 1) / (g - 1) <= pizzas
  let n = Math.floor(Math.log(1 + (pizzas * (PRICE_GROWTH - 1)) / first) / Math.log(PRICE_GROWTH))
  // the log estimate can be off by one from float error and the ceil in bulkCost, so correct it
  while (n > 0 && bulkCost(index, owned, n) > pizzas) n--
  while (bulkCost(index, owned, n + 1) <= pizzas) n++
  return Math.max(n, 0)
}

/**
 * Turns the buy-amount setting into a concrete count for one building.
 * @param index - building index in BUILDINGS
 * @param owned - how many are already owned
 * @param pizzas - pizzas available to spend
 * @param amount - the selected buy amount
 * @returns the number of buildings a tap would buy (at least 1 for 'max' so the price shows)
 */
export function resolveAmount(index: number, owned: number, pizzas: number, amount: BuyAmount): number {
  return amount === 'max' ? Math.max(1, maxAffordable(index, owned, pizzas)) : amount
}

/**
 * Counts owned upgrades that target a building or the tap.
 * @param s - game state
 * @param target - building index or 'click'
 * @returns number of owned upgrades for that target
 */
function upgradeCountFor(s: GameState, target: UpgradeDef['target']): number {
  let n = 0
  for (const id of s.upgrades) if (UPGRADE_BY_ID.get(id)?.target === target) n++
  return n
}

/**
 * Pizzas per second from one kind of building. Every upgrade doubles it.
 * @param s - game state
 * @param index - building index
 * @returns pizzas per second, without temporary buffs
 */
export function buildingPps(s: GameState, index: number): number {
  return s.buildings[index] * BUILDINGS[index].basePps * 2 ** upgradeCountFor(s, index)
}

/**
 * Total pizzas per second from all buildings, without buffs.
 * @param s - game state
 * @returns pizzas per second
 */
export function basePps(s: GameState): number {
  let total = 0
  for (let i = 0; i < BUILDINGS.length; i++) total += buildingPps(s, i)
  return total
}

/**
 * Multiplier of a temporary buff, or 1 when that buff is not active.
 * @param s - game state
 * @param now - current timestamp (ms)
 * @param kind - which buff to look for
 * @returns the multiplier to apply
 */
export function buffMultiplier(s: GameState, now: number, kind: 'frenzy' | 'clickfrenzy'): number {
  if (!s.buff || s.buff.until <= now || s.buff.kind !== kind) return 1
  return kind === 'frenzy' ? FRENZY_MULT : CLICK_FRENZY_MULT
}

/**
 * Current pizzas per second including buffs.
 * @param s - game state
 * @param now - current timestamp (ms)
 * @returns pizzas per second
 */
export function pps(s: GameState, now = Date.now()): number {
  return basePps(s) * buffMultiplier(s, now, 'frenzy')
}

/**
 * Pizzas earned by one tap. Tap upgrades and Chef's Hand upgrades both double it.
 * @param s - game state
 * @param now - current timestamp (ms)
 * @returns pizzas per tap
 */
export function clickGain(s: GameState, now = Date.now()): number {
  const power = 2 ** (upgradeCountFor(s, 'click') + upgradeCountFor(s, 0))
  return (power + basePps(s) * TAP_PPS_SHARE) * buffMultiplier(s, now, 'clickfrenzy')
}

/**
 * Whether a building is visible in the shop (owned, nearly affordable, or one of the first two).
 * @param s - game state
 * @param i - building index
 * @returns true when the building should be shown
 */
export function isBuildingRevealed(s: GameState, i: number): boolean {
  return s.buildings[i] > 0 || s.totalBaked >= BUILDINGS[i].basePrice * REVEAL_FRACTION || i < 2
}

/**
 * Upgrades the player can currently see and buy, cheapest first.
 * @param s - game state
 * @returns the list of available upgrades
 */
export function availableUpgrades(s: GameState): UpgradeDef[] {
  return UPGRADES.filter((u) => {
    if (s.upgrades.includes(u.id)) return false
    return 'baked' in u.reveal ? s.totalBaked >= u.reveal.baked : s.buildings[u.reveal.building] >= u.reveal.owned
  }).sort((a, b) => a.cost - b.cost)
}

/**
 * Buys up to `n` of a building, as many as the player can afford.
 * @param s - game state
 * @param index - building index
 * @param n - desired amount, or 'max' for everything affordable
 * @returns the new state, or null when not even one is affordable
 */
export function buyBuilding(s: GameState, index: number, n: number | 'max'): GameState | null {
  const owned = s.buildings[index]
  const affordable = maxAffordable(index, owned, s.pizzas)
  const count = n === 'max' ? affordable : Math.min(n, affordable)
  if (count === 0) return null
  const cost = bulkCost(index, owned, count)
  const buildings = s.buildings.slice()
  buildings[index] += count
  return { ...s, pizzas: s.pizzas - cost, buildings }
}

/**
 * Buys an upgrade once.
 * @param s - game state
 * @param id - upgrade id
 * @returns the new state, or null when unknown, already owned or too expensive
 */
export function buyUpgrade(s: GameState, id: string): GameState | null {
  const u = UPGRADE_BY_ID.get(id)
  if (!u || s.upgrades.includes(id) || s.pizzas < u.cost) return null
  return { ...s, pizzas: s.pizzas - u.cost, upgrades: [...s.upgrades, id] }
}

/**
 * Adds baked pizzas to both the wallet and the lifetime total.
 * @param s - game state
 * @param amount - pizzas to add
 * @returns the new state
 */
export function earn(s: GameState, amount: number): GameState {
  return { ...s, pizzas: s.pizzas + amount, totalBaked: s.totalBaked + amount }
}

/**
 * Finds achievements that were just earned.
 * @param s - game state
 * @returns ids of achievements whose condition is met but not yet recorded
 */
export function newAchievements(s: GameState): string[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.test(s)).map((a) => a.id)
}

/**
 * Pizzas baked while the game was closed.
 * @param s - saved game state (its savedAt marks when the player left)
 * @param now - current timestamp (ms)
 * @returns pizzas earned offline, capped and discounted
 */
export function offlineGain(s: GameState, now: number): number {
  const seconds = Math.min(Math.max(0, (now - s.savedAt) / 1000), OFFLINE_CAP_SECONDS)
  return basePps(s) * seconds * OFFLINE_RATE
}

/** Lifetime pizzas at which each visual "heat tier" of the stage begins (tier 1 is the first entry). */
export const HEAT_TIERS = [1e4, 1e6, 1e8, 1e10, 1e12]

/**
 * Which visual heat tier the stage should show. Based on lifetime pizzas (not the current balance)
 * so spending pizzas never makes the fire die down.
 * @param totalBaked - lifetime pizzas baked
 * @returns 0 (calm) up to HEAT_TIERS.length (cosmic)
 */
export function heatTier(totalBaked: number): number {
  return HEAT_TIERS.filter((t) => totalBaked >= t).length
}
