import { BUILDINGS } from '../game/data/buildings'
import { UPGRADE_BY_ID } from '../game/data/upgrades'
import type { UpgradeDef } from '../game/types'
import { useGame } from '../game/store'
import { availableUpgrades, buildingPps, clickGain } from '../game/engine'
import { localize, useT } from '../i18n/lang'
import { formatRate, formatShort } from '../lib/format'
import { BuildingIcon } from './icons'
import { TipCard, useHoverTip } from './Tooltip'

/**
 * Which drawing an upgrade wears: its target building, or the pizza cutter for tap upgrades.
 * @param u - the upgrade
 * @returns icon id for BuildingIcon
 */
function iconFor(u: UpgradeDef): string {
  return u.target === 'click' ? 'cutter' : BUILDINGS[u.target].id
}

/**
 * Hover card for a recipe icon: name, what it does, a live effect preview and the price.
 * Mounted only while hovered, so its store subscriptions cost nothing the rest of the time.
 * @param props.u - the upgrade
 * @param props.rect - screen rectangle of the icon the card points at
 */
function RecipeTip({ u, rect }: { u: UpgradeDef; rect: DOMRect }) {
  const { t, lang } = useT()
  const loc = localize(lang, u)
  const pizzas = useGame((s) => s.pizzas)
  // What buying it would add right now, computed from live state so it stays honest as you grow.
  // The selector returns a plain string (a primitive), so it only re-renders when the text changes.
  const effect = useGame((s) => {
    if (u.target === 'click') {
      const g = clickGain(s)
      return t('recipes.tapEffect', { from: formatRate(g), to: formatRate(g * 2) })
    }
    const now = buildingPps(s, u.target)
    return now > 0 ? t('recipes.pps', { n: formatRate(now) }) : t('recipes.doubles')
  })
  const missing = Math.max(0, u.cost - pizzas)

  return (
    <TipCard rect={rect}>
      <div className="flex items-center gap-2">
        <span className="plate grid size-11 shrink-0 place-items-center">
          <BuildingIcon id={iconFor(u)} className="size-8" />
        </span>
        <span className="font-display text-sm leading-tight text-tomato-deep">{loc.name}</span>
      </div>
      <p className="mt-2 text-[15px] font-medium leading-snug">{loc.desc}</p>
      <p className="mt-1 rounded bg-gold/40 px-2 py-0.5 font-label text-[15px] font-bold leading-snug">{effect}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span
          className={`price-pill px-2.5 py-0.5 font-label text-lg font-bold leading-none ${missing === 0 ? 'text-basil-deep' : 'text-tomato-deep'}`}
        >
          {formatShort(u.cost)}
        </span>
        <span className="font-label text-[15px] font-semibold">
          {missing === 0 ? t('recipes.clickToBuy') : t('recipes.more', { n: formatShort(missing) })}
        </span>
      </div>
    </TipCard>
  )
}

/**
 * Icon-only recipe plate for the desktop strip, with the styled hover card.
 * The hover handlers sit on a wrapper because disabled buttons do not reliably emit pointer events.
 * @param props.u - the upgrade
 * @param props.affordable - whether the player can buy it now
 * @param props.summary - plain-text label for screen readers
 */
function CompactRecipe({ u, affordable, summary }: { u: UpgradeDef; affordable: boolean; summary: string }) {
  const buy = useGame((s) => s.buyUpgrade)
  const { rect, handlers } = useHoverTip()

  return (
    <span className="block" {...handlers}>
      <button
        onClick={() => buy(u.id)}
        disabled={!affordable}
        aria-label={summary}
        className={`label plate grid size-14 place-items-center ${affordable ? 'ring-4 ring-gold' : 'label-faded'}`}
      >
        <BuildingIcon id={iconFor(u)} className="size-10" />
      </button>
      {rect && <RecipeTip u={u} rect={rect} />}
    </span>
  )
}

/**
 * One upgrade as a recipe card. Compact mode is an icon-only plate for the desktop strip.
 * @param props.u - the upgrade
 * @param props.compact - icon-only plate with the details in the tooltip
 */
function RecipeCard({ u, compact }: { u: UpgradeDef; compact: boolean }) {
  const { t, lang } = useT()
  const loc = localize(lang, u)
  const affordable = useGame((s) => s.pizzas >= u.cost)
  const buy = useGame((s) => s.buyUpgrade)
  const summary = t('recipes.summary', { name: loc.name, desc: loc.desc, cost: formatShort(u.cost) })

  if (compact) {
    return <CompactRecipe u={u} affordable={affordable} summary={summary} />
  }

  return (
    <button
      onClick={() => buy(u.id)}
      disabled={!affordable}
      aria-label={summary}
      className={`label flex h-full min-h-[150px] w-full flex-col items-start gap-1.5 bg-paper p-2 text-start text-ink ${affordable ? '' : 'label-faded'}`}
    >
      <span className="flex w-full items-center gap-2">
        <span className="plate grid size-10 shrink-0 place-items-center">
          <BuildingIcon id={iconFor(u)} className="size-7" />
        </span>
        <span className="line-clamp-2 min-h-[2.1rem] flex-1 font-display text-[13px] leading-tight">{loc.name}</span>
      </span>
      <span className="line-clamp-3 flex-1 text-[15px] font-medium leading-tight">{loc.desc}</span>
      <span
        className={`price-pill mt-auto px-2.5 py-0.5 font-label text-lg font-bold leading-none ${affordable ? 'text-basil-deep' : 'text-tomato-deep'}`}
      >
        {formatShort(u.cost)}
      </span>
    </button>
  )
}

/**
 * Upgrades the player can currently buy, cheapest first. Shows an empty-state label before any unlock.
 * Phones and tablets get full recipe cards; from the lg breakpoint an icon-only strip
 * (the desktop store column is too narrow for cards).
 */
export function RecipesPanel() {
  const { t } = useT()
  // A string of ids is a primitive, so the selector only re-renders when the set of
  // available upgrades actually changes, not on every 10 Hz game tick.
  const ids = useGame((s) =>
    availableUpgrades(s)
      .map((u) => u.id)
      .join(','),
  )
  const list = ids ? ids.split(',').map((id) => UPGRADE_BY_ID.get(id)!) : []

  if (list.length === 0) {
    return (
      <div className="m-3 rounded-lg border-2 border-dashed border-paper/70 p-4 text-center font-display text-sm text-paper">
        {t('recipes.empty')}
      </div>
    )
  }

  return (
    <>
      <ul className="grid auto-rows-fr grid-cols-2 gap-3 p-3 md:grid-cols-3 lg:hidden">
        {list.map((u) => (
          <li key={u.id} className="h-full">
            <RecipeCard u={u} compact={false} />
          </li>
        ))}
      </ul>
      <ul className="hidden flex-wrap gap-2 p-3 lg:flex">
        {list.map((u) => (
          <li key={u.id}>
            <RecipeCard u={u} compact />
          </li>
        ))}
      </ul>
    </>
  )
}
