import { useEffect, useRef, type CSSProperties } from 'react'
import { pushToast } from '../game/store'
import { BuildingIcon } from './icons'

/**
 * Tiny seeded random generator so the effects have a fixed layout (no re-roll on every render).
 * @param seed - integer seed
 * @returns a function returning numbers in [0, 1)
 */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Flames along the bottom edge: x position (percent), height (percent of the layer), timing. */
const FLAMES = (() => {
  const rnd = seeded(11)
  return Array.from({ length: 12 }, (_, i) => ({
    x: (i / 11) * 100,
    h: 45 + rnd() * 55,
    delay: -rnd() * 2,
    dur: 0.9 + rnd() * 0.8,
  }))
})()

/** Rising sparks. */
const EMBERS = (() => {
  const rnd = seeded(5)
  return Array.from({ length: 28 }, () => ({
    x: rnd() * 100,
    size: 3 + rnd() * 4,
    rise: 90 + rnd() * 140,
    dur: 2.6 + rnd() * 3.4,
    delay: -rnd() * 6,
    sway: (rnd() - 0.5) * 50,
  }))
})()

const FLOATER_ICONS = ['tomato', 'cheese', 'dough', 'scooter', 'sauce', 'portal', 'wizard', 'temple', 'bank', 'time']

/** Pantry things drifting up behind the pizza. */
const FLOATERS = (() => {
  const rnd = seeded(23)
  return FLOATER_ICONS.map((icon) => ({
    icon,
    x: 4 + rnd() * 84,
    size: 9 + rnd() * 6,
    dur: 16 + rnd() * 12,
    delay: -rnd() * 24,
    spin: (rnd() < 0.5 ? -1 : 1) * (20 + rnd() * 40),
  }))
})()

/** Night-sky stars for the final tier. */
const STARS = (() => {
  const rnd = seeded(41)
  return Array.from({ length: 30 }, () => ({
    x: rnd() * 100,
    y: rnd() * 70,
    size: 2 + rnd() * 3,
    dur: 1.6 + rnd() * 2.4,
    delay: -rnd() * 4,
  }))
})()

/**
 * A flame drawn as two flat shapes (red-orange outer, gold core) with an ink outline.
 * @param props.className - sizing classes
 * @param props.style - position, height and animation timing
 */
function Flame({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 60" className={className} style={style} preserveAspectRatio="none" aria-hidden="true">
      <g className="stroke-ink [stroke-linejoin:round] [stroke-width:2.2]">
        <path d="M20 58C5 48 8 32 18 20c1 8 6 10 8 4 6 8 14 14 8 26-2 4-7 7-14 8z" className="fill-[#ff6a1f]" />
        <path d="M20 58c-8-4-9-12-3-20 1 5 5 6 6 2 4 5 6 12 0 17-1 1-2 1-3 1z" className="fill-gold" />
      </g>
    </svg>
  )
}

/**
 * Background effects for the pizza stage that grow with lifetime pizzas.
 * Tier 1 embers, tier 2 flames, tier 3 bigger flames, tier 4 floating ingredients, tier 5 stars.
 * Everything is CSS-animated and ignores the pointer, so it costs no JavaScript per frame.
 * Announces each new tier once with a toast (not on first load).
 * @param props.tier - heat tier from heatTier()
 */
export function StageEffects({ tier }: { tier: number }) {
  const lastTier = useRef(tier)

  useEffect(() => {
    // only celebrate a tier reached during play, not the one you load back into
    if (tier > lastTier.current) pushToast({ kind: 'tier', tier })
    lastTier.current = tier
  }, [tier])

  if (tier === 0) return null
  const emberCount = tier >= 3 ? 28 : tier === 2 ? 18 : 10

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {tier >= 5 &&
        STARS.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-paper [animation:twinkle_var(--d)_ease-in-out_infinite]"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, ['--d' as string]: `${s.dur}s`, animationDelay: `${s.delay}s` }}
          />
        ))}

      {tier >= 4 &&
        FLOATERS.map((f, i) => (
          <span
            key={i}
            className="absolute bottom-0 opacity-40 [animation:float-drift_var(--d)_linear_infinite]"
            style={{ left: `${f.x}%`, width: `${f.size}%`, ['--d' as string]: `${f.dur}s`, ['--spin' as string]: `${f.spin}deg`, animationDelay: `${f.delay}s` }}
          >
            <BuildingIcon id={f.icon} className="size-full" />
          </span>
        ))}

      {tier >= 2 && (
        <div className="absolute inset-x-0 bottom-0 h-[44%]">
          {FLAMES.slice(0, tier >= 3 ? 12 : 7).map((f, i, all) => (
            <Flame
              key={i}
              className="absolute bottom-0 w-[14%] origin-bottom [animation:flame_var(--d)_ease-in-out_infinite]"
              // spread the flames evenly over whichever subset is shown
              style={{ left: `${(i / (all.length - 1)) * 88}%`, height: `${f.h * (tier >= 3 ? 1 : 0.7)}%`, ['--d' as string]: `${f.dur}s`, animationDelay: `${f.delay}s` }}
            />
          ))}
        </div>
      )}

      {EMBERS.slice(0, emberCount).map((e, i) => (
        <span
          key={i}
          className="absolute bottom-0 rounded-full bg-gold [animation:ember_var(--d)_ease-out_infinite]"
          style={{
            left: `${e.x}%`,
            width: e.size,
            height: e.size,
            ['--d' as string]: `${e.dur}s`,
            ['--rise' as string]: `${e.rise}px`,
            ['--sway' as string]: `${e.sway}px`,
            animationDelay: `${e.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
