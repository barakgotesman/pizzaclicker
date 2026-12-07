import { ACHIEVEMENTS } from '../game/data/achievements'
import { useGame } from '../game/store'

/** Drip positions across a 360-wide drawing and their maximum lengths. */
const DRIPS = [
  { x: 22, len: 14 },
  { x: 58, len: 24 },
  { x: 101, len: 10 },
  { x: 146, len: 28 },
  { x: 190, len: 16 },
  { x: 233, len: 26 },
  { x: 277, len: 12 },
  { x: 318, len: 22 },
]

/**
 * Melted cheese dripping from the stage onto the crate. The drips grow as the player
 * unlocks achievements, which is this game's version of a progress bar.
 */
export function CheeseDrip() {
  const earned = useGame((s) => s.achievements.length)
  // Start with short drips so the edge looks melted from the first second.
  const level = 0.7 + 0.3 * (earned / ACHIEVEMENTS.length)
  return (
    <svg
      viewBox="0 0 360 40"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-x-0 -top-1 z-10 h-9 w-full lg:hidden"
      aria-hidden="true"
    >
      <g className="fill-gold stroke-ink [stroke-linejoin:round] [stroke-width:2.4]">
        {DRIPS.map((d) => (
          <rect key={d.x} x={d.x - 8} y={0} width={16} height={8 + d.len * level} rx={8} />
        ))}
        {/* band drawn last without a stroke so it hides the joins between band and drips */}
        <rect x={-4} y={-4} width={368} height={11} className="stroke-none" />
      </g>
    </svg>
  )
}
