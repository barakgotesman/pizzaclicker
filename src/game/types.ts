export type BuildingDef = {
  id: string
  name: string
  blurb: string
  basePrice: number
  basePps: number
  color: 'red' | 'gold' | 'green' | 'blue'
  /** Hebrew text for the same fields */
  he: { name: string; blurb: string }
}

export type UpgradeDef = {
  id: string
  name: string
  desc: string
  cost: number
  /** building index this upgrade doubles, or 'click' for tap power */
  target: number | 'click'
  /** requirement to reveal it in the shop */
  reveal: { building: number; owned: number } | { baked: number }
  he: { name: string; desc: string }
}

export type AchievementDef = {
  id: string
  name: string
  desc: string
  test: (s: GameState) => boolean
  he: { name: string; desc: string }
}

export type Buff = { kind: 'frenzy' | 'clickfrenzy'; until: number }

/** How many buildings one tap buys; 'max' buys as many as the player can afford. */
export type BuyAmount = 1 | 10 | 100 | 'max'

export type GameState = {
  pizzas: number
  totalBaked: number
  clicks: number
  goldenClicks: number
  buildings: number[]
  upgrades: string[]
  achievements: string[]
  buff: Buff | null
  buyAmount: BuyAmount
  savedAt: number
}
