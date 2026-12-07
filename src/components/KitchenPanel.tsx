import { useState } from 'react'
import type { AchievementDef } from '../game/types'
import { ACHIEVEMENTS } from '../game/data/achievements'
import { BUILDINGS } from '../game/data/buildings'
import { basePps, clickGain } from '../game/engine'
import { useGame } from '../game/store'
import { localize, useLang, useT, type Lang } from '../i18n/lang'
import { formatRate, formatShort } from '../lib/format'
import { BuildingIcon, RosetteIcon } from './icons'
import { TipCard, useHoverTip } from './Tooltip'

/** Most little workers drawn per shelf; the rest collapse into a "+N" count. */
const MAX_SHOWN = 9

/**
 * One shelf of the kitchen floor: a row of tiny bobbing workers for a building the player owns.
 * @param props.index - building index in BUILDINGS
 */
function Shelf({ index }: { index: number }) {
  const { t, lang } = useT()
  const def = localize(lang, BUILDINGS[index])
  const owned = useGame((s) => s.buildings[index])
  const shown = Math.min(owned, MAX_SHOWN)
  return (
    <li className="rounded-lg border-2 border-ink bg-wood-dark/80 px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-sm text-paper">{def.name}</span>
        <span className="font-label text-sm font-semibold text-gold">{t('kitchen.atWork', { n: owned })}</span>
      </div>
      <div className="mt-1 flex min-h-10 items-end gap-0.5">
        {Array.from({ length: shown }, (_, k) => (
          <span key={k} className="bob [animation:bob_1.6s_ease-in-out_infinite]" style={{ animationDelay: `${k * 130}ms` }}>
            <BuildingIcon id={def.id} className="size-9" />
          </span>
        ))}
        {owned > MAX_SHOWN && <span className="stroked ms-1 text-lg">+{formatShort(owned - MAX_SHOWN)}</span>}
      </div>
      <p className="mt-0.5 text-[14px] italic leading-tight text-paper/90">{def.blurb}</p>
    </li>
  )
}

/**
 * Lifetime numbers as a simple printed ledger.
 */
function Ledger() {
  const { t } = useT()
  const total = useGame((s) => s.totalBaked)
  const taps = useGame((s) => s.clicks)
  const boxes = useGame((s) => s.goldenClicks)
  const perSec = useGame((s) => basePps(s))
  const perTap = useGame((s) => clickGain(s))
  const rows: [string, string][] = [
    [t('ledger.total'), formatShort(total)],
    [t('ledger.perSec'), formatRate(perSec)],
    [t('ledger.perTap'), formatRate(perTap)],
    [t('ledger.taps'), taps.toLocaleString('en-US')],
    [t('ledger.boxes'), String(boxes)],
  ]
  return (
    <dl className="rounded-lg border-2 border-ink bg-paper p-3 text-ink">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between border-b border-dashed border-ink/40 py-1 last:border-b-0">
          <dt className="font-label text-base font-semibold uppercase tracking-wide">{k}</dt>
          <dd className="font-display text-base">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * One award rosette. Hovering (mouse) or focusing it opens a card with the name and the goal;
 * tapping still selects it for the text line below, which is the phone path.
 * @param props.a - the achievement
 * @param props.got - whether the player has earned it
 * @param props.onPick - called when the rosette is clicked or tapped
 */
function AwardBadge({ a, got, onPick }: { a: AchievementDef; got: boolean; onPick: () => void }) {
  const { t, lang } = useT()
  const loc = localize(lang, a)
  const { rect, handlers } = useHoverTip()
  return (
    <span className="block" {...handlers}>
      <button
        onClick={onPick}
        aria-label={got ? `${loc.name}: ${loc.desc}` : t('awards.lockedAria', { desc: loc.desc })}
        className={`grid aspect-square w-full place-items-center rounded-full ${got ? '' : 'opacity-35 grayscale'}`}
      >
        <RosetteIcon className="size-full" />
      </button>
      {rect && (
        <TipCard rect={rect} width={232}>
          <div className="flex items-center gap-2">
            <RosetteIcon className={`size-11 shrink-0 ${got ? '' : 'opacity-50 grayscale'}`} />
            <span className="font-display text-sm leading-tight text-tomato-deep">{got ? loc.name : t('awards.locked')}</span>
          </div>
          <p className="mt-2 text-[15px] font-medium leading-snug">{loc.desc}</p>
          <p className="mt-1 font-label text-[15px] font-bold uppercase tracking-wide">{got ? t('awards.earned') : t('awards.notYet')}</p>
        </TipCard>
      )}
    </span>
  )
}

/**
 * Achievement rosettes. Tapping one shows its name and description (no hover needed on phones).
 */
function Awards() {
  const { t, lang } = useT()
  const earned = useGame((s) => s.achievements)
  const [picked, setPicked] = useState<string | null>(null)
  const pickedDef = ACHIEVEMENTS.find((a) => a.id === picked)
  const pickedLoc = pickedDef ? localize(lang, pickedDef) : null
  return (
    <div className="rounded-lg border-2 border-ink bg-wood-dark/80 p-3">
      <h3 className="font-display text-sm uppercase text-paper">
        {t('awards.title', { a: earned.length, b: ACHIEVEMENTS.length })}
      </h3>
      <ul className="mt-2 grid grid-cols-6 gap-1.5">
        {ACHIEVEMENTS.map((a) => {
          const got = earned.includes(a.id)
          return (
            <li key={a.id}>
              <AwardBadge a={a} got={got} onPick={() => setPicked(a.id)} />
            </li>
          )
        })}
      </ul>
      <p className="mt-2 min-h-10 text-[15px] leading-tight text-paper" aria-live="polite">
        {pickedDef && pickedLoc
          ? earned.includes(pickedDef.id)
            ? `${pickedLoc.name}: ${pickedLoc.desc}`
            : t('awards.lockedLine', { desc: pickedLoc.desc })
          : t('awards.hint')}
      </p>
    </div>
  )
}

/**
 * Two-tap reset so a stray tap never deletes a save.
 */
function ResetButton() {
  const { t } = useT()
  const reset = useGame((s) => s.reset)
  const [armed, setArmed] = useState(false)
  return (
    <button
      onClick={() => {
        if (armed) {
          reset()
          setArmed(false)
        } else {
          setArmed(true)
          setTimeout(() => setArmed(false), 3000)
        }
      }}
      className="min-h-11 rounded-md border-2 border-ink bg-wood-dark px-3 font-label text-base font-bold uppercase tracking-wide text-paper"
    >
      {armed ? t('reset.confirm') : t('reset.start')}
    </button>
  )
}

/**
 * Two-button language switch (English / Hebrew). The choice is remembered on this device.
 */
function LanguageSwitch() {
  const { t, lang } = useT()
  const setLang = useLang((s) => s.setLang)
  const options: { id: Lang; label: string }[] = [
    { id: 'en', label: 'English' },
    { id: 'he', label: 'עברית' },
  ]
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border-2 border-ink bg-wood-dark/80 p-3" role="radiogroup" aria-label={t('lang.title')}>
      <span className="font-display text-sm uppercase text-paper">{t('lang.title')}</span>
      <div className="flex gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            role="radio"
            aria-checked={lang === o.id}
            onClick={() => setLang(o.id)}
            // each label is written in its own language, so it is readable whichever one is active
            lang={o.id}
            className={`min-h-11 min-w-20 rounded-md border-2 border-ink px-3 font-display text-base leading-none transition-transform active:scale-95 ${
              lang === o.id ? 'bg-paper text-tomato-deep' : 'bg-wood text-paper'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * The kitchen tab: owned workers, lifetime ledger, awards and reset.
 */
export function KitchenPanel() {
  const { t } = useT()
  const owned = useGame((s) => s.buildings)
  const shelves = BUILDINGS.map((_, i) => i).filter((i) => owned[i] > 0)
  return (
    <div className="flex flex-col gap-3 p-3">
      {shelves.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-paper/70 p-4 text-center font-display text-sm text-paper">
          {t('kitchen.empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {shelves.map((i) => (
            <Shelf key={i} index={i} />
          ))}
        </ul>
      )}
      <Ledger />
      <Awards />
      <LanguageSwitch />
      <ResetButton />
    </div>
  )
}
