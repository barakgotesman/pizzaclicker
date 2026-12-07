import { describe, expect, it } from 'vitest'
import { basePps, buyBuilding, buyUpgrade, bulkCost, clickGain, heatTier, maxAffordable, newGame, offlineGain, priceOf } from './engine'

describe('engine', () => {
  it('grows price by 15% per building', () => {
    expect(priceOf(0, 0)).toBe(15)
    expect(priceOf(0, 1)).toBe(18)
    expect(priceOf(1, 1)).toBe(115)
  })

  it('bulk cost equals the sum of single prices (within rounding)', () => {
    let sum = 0
    for (let k = 0; k < 10; k++) sum += 15 * 1.15 ** k
    expect(Math.abs(bulkCost(0, 0, 10) - sum)).toBeLessThan(1)
  })

  it('buys the most it can afford', () => {
    const s = { ...newGame(), pizzas: 40 }
    const next = buyBuilding(s, 0, 10)!
    expect(next.buildings[0]).toBe(2)
    expect(next.pizzas).toBeLessThan(40)
    expect(buyBuilding({ ...s, pizzas: 5 }, 0, 1)).toBeNull()
  })

  it('max buys exactly as many as the wallet affords', () => {
    for (const pizzas of [0, 14, 15, 100, 12_345, 9_999_999]) {
      const n = maxAffordable(0, 3, pizzas)
      expect(bulkCost(0, 3, n)).toBeLessThanOrEqual(pizzas)
      expect(bulkCost(0, 3, n + 1)).toBeGreaterThan(pizzas)
    }
    const next = buyBuilding({ ...newGame(), pizzas: 1000 }, 0, 'max')!
    expect(next.buildings[0]).toBe(maxAffordable(0, 0, 1000))
    expect(buyBuilding({ ...newGame(), pizzas: 5 }, 0, 'max')).toBeNull()
  })

  it('upgrades double a building', () => {
    let s = { ...newGame(), pizzas: 10_000, buildings: [0, 3, ...new Array(10).fill(0)] }
    expect(basePps(s)).toBe(3)
    s = buyUpgrade(s, 'b1t0')!
    expect(basePps(s)).toBe(6)
  })

  it('click upgrades double tap power', () => {
    const s = { ...newGame(), pizzas: 10_000 }
    expect(clickGain(s)).toBe(1)
    expect(clickGain(buyUpgrade(s, 'c0')!)).toBe(2)
  })

  it('caps offline progress at 4h and half rate', () => {
    const s = { ...newGame(0), buildings: [0, 10, ...new Array(10).fill(0)] }
    expect(offlineGain(s, 100 * 3600 * 1000)).toBe(10 * 4 * 3600 * 0.5)
  })
})

describe('heatTier', () => {
  it('rises with lifetime pizzas', () => {
    expect(heatTier(0)).toBe(0)
    expect(heatTier(10_000)).toBe(1)
    expect(heatTier(5e8)).toBe(3)
    expect(heatTier(1e15)).toBe(5)
  })
})
