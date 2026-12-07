import { BUILDINGS } from '../game/data/buildings'
import { bulkCost, buildingPps, isBuildingRevealed, resolveAmount } from '../game/engine'
import { useGame } from '../game/store'
import { localize, useT } from '../i18n/lang'
import { formatRate, formatShort } from '../lib/format'
import { BuildingIcon } from './icons'

/**
 * Stamp-style switch that picks how many buildings one tap buys (x1 / x10 / x100 / max).
 */
export function BuyAmount() {
  const { t } = useT()
  const amount = useGame((s) => s.buyAmount)
  const set = useGame((s) => s.setBuyAmount)
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label={t('store.buyAria')}>
      <span className="font-display text-sm uppercase text-paper [text-shadow:0_2px_0_var(--color-ink)]">{t('store.buy')}</span>
      {([1, 10, 100, 'max'] as const).map((n) => (
        <button
          key={n}
          role="radio"
          aria-checked={amount === n}
          onClick={() => set(n)}
          className={`min-h-11 min-w-14 rounded-md border-2 border-ink px-3 font-display text-lg leading-none transition-transform active:scale-95 ${
            amount === n ? 'bg-paper text-tomato-deep shadow-[0_3px_6px_rgb(30_8_2/0.5)]' : 'bg-wood-dark text-paper'
          }`}
        >
          {n === 'max' ? t('store.max') : n}
        </button>
      ))}
    </div>
  )
}

/**
 * One building as a glued crate label: illustration plate, name, price pill and owned count.
 * Subscribes to primitive selectors so the 10 Hz game tick does not re-render every row.
 * @param props.index - building index in BUILDINGS
 */
function BuildingRow({ index }: { index: number }) {
  const { t, lang } = useT()
  const def = localize(lang, BUILDINGS[index])
  const owned = useGame((s) => s.buildings[index])
  // 'max' resolves to what the wallet affords (min 1, so the price of the next one still shows)
  const count = useGame((s) => resolveAmount(index, s.buildings[index], s.pizzas, s.buyAmount))
  const affordable = useGame((s) => s.pizzas >= bulkCost(index, s.buildings[index], resolveAmount(index, s.buildings[index], s.pizzas, s.buyAmount)))
  // output of one unit including upgrades; for none owned, show the base rate
  const each = useGame((s) => (s.buildings[index] > 0 ? buildingPps(s, index) / s.buildings[index] : def.basePps))
  const buy = useGame((s) => s.buy)
  const cost = bulkCost(index, owned, count)

  return (
    <button
      onClick={() => buy(index)}
      disabled={!affordable}
      aria-label={t('store.rowAria', { name: def.name, cost, owned })}
      className={`label label-${def.color} flex min-h-[76px] w-full items-center gap-3 p-2 pe-3 text-start ${affordable ? '' : 'label-faded'}`}
    >
      <span className="plate grid size-14 shrink-0 place-items-center">
        <BuildingIcon id={def.id} className="size-10" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="stroked block truncate text-[17px] leading-tight">{def.name}</span>
        <span className="mt-1 flex items-center gap-2">
          <span
            className={`price-pill px-2.5 py-0.5 font-label text-lg font-bold leading-none ${affordable ? 'text-basil-deep' : 'text-tomato-deep'}`}
          >
            {formatShort(cost)}
            {/* show the count when one tap buys several, so 'Max' is not a blind purchase */}
            {count > 1 && affordable && <span dir="ltr"> ×{count}</span>}
          </span>
          {/* dir=ltr keeps "+0.1/s" in one piece even inside right-to-left Hebrew text */}
          <span dir="ltr" className="font-label text-[15px] font-semibold leading-none opacity-95">
            +{formatRate(each)}
            {t('store.perSec')}
          </span>
        </span>
      </span>
      {/* key restarts the pop animation each time the count changes */}
      <span key={owned} className="stroked min-w-[2ch] text-end text-3xl leading-none [animation:pop_300ms_ease-out]">
        {owned > 0 ? owned : ''}
      </span>
    </button>
  )
}

/**
 * Placeholder label for a building the player has not unlocked yet.
 */
function LockedRow() {
  const { t } = useT()
  return (
    <div className="label label-locked flex min-h-[76px] items-center gap-3 p-2" aria-label={t('store.locked')}>
      <span className="plate grid size-14 place-items-center bg-[#d4b58f] font-display text-3xl text-wood-dark">?</span>
      <span className="font-display text-base">{t('store.lockedHint')}</span>
    </div>
  )
}

/**
 * The building shop: buy-amount stamps, the revealed buildings, then one locked mystery label.
 */
export function StorePanel() {
  // Index of the first building the player has not unlocked yet (or BUILDINGS.length when all are).
  const firstLocked = useGame((s) => {
    const i = BUILDINGS.findIndex((_, idx) => !isBuildingRevealed(s, idx))
    return i === -1 ? BUILDINGS.length : i
  })
  return (
    <div className="flex flex-col gap-3 p-3">
      <BuyAmount />
      <ul className="flex flex-col gap-3">
        {BUILDINGS.slice(0, firstLocked).map((b, i) => (
          <li key={b.id}>
            <BuildingRow index={i} />
          </li>
        ))}
        {firstLocked < BUILDINGS.length && (
          <li>
            <LockedRow />
          </li>
        )}
      </ul>
    </div>
  )
}
