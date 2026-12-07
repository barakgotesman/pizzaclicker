import { useGame } from '../game/store'
import { BuildingIcon } from './icons'

/** Two rings of hands around the pizza; each ring holds at most this many. */
const RING_CAPACITY = 20

type Ring = { radius: number; size: number; seconds: number; reverse: boolean; count: number }

/**
 * Splits the owned Chef's Hands into an outer and an inner ring.
 * Beyond the capacity of both rings extra hands are simply not drawn: the count in the shop
 * still shows the real number, and a crowded ring would only read as noise on a phone.
 * @param owned - how many Chef's Hands the player owns
 * @returns the rings to draw (radius and size are in container-width percent)
 */
function ringsFor(owned: number): Ring[] {
  const outer = Math.min(owned, RING_CAPACITY)
  const inner = Math.min(Math.max(0, owned - RING_CAPACITY), RING_CAPACITY)
  const rings: Ring[] = []
  if (outer > 0) rings.push({ radius: 47, size: 10.5, seconds: 60, reverse: false, count: outer })
  if (inner > 0) rings.push({ radius: 38, size: 9, seconds: 80, reverse: true, count: inner })
  return rings
}

/**
 * Chef's Hands circling the pizza and tapping it in a staggered rhythm.
 * Purely visual (it never touches the game state) and ignores the pointer so taps reach the pizza.
 * Sizes use container-query units (cqw) so the whole ring scales with the tray on any screen.
 */
export function OrbitHands() {
  const owned = useGame((s) => s.buildings[0])
  const rings = ringsFor(owned)
  if (rings.length === 0) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-10" style={{ containerType: 'size' }} aria-hidden="true">
      {rings.map((ring, r) => (
        <div
          key={r}
          className="orbit absolute inset-0"
          style={{ animation: `${ring.reverse ? 'spin-rev' : 'spin'} ${ring.seconds}s linear infinite` }}
        >
          {Array.from({ length: ring.count }, (_, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2"
              style={{ transform: `rotate(${(i / ring.count) * 360}deg) translateY(${-ring.radius}cqw)` }}
            >
              {/* the tap: slide a few percent toward the centre and back, each hand a beat later */}
              <span
                className="orbit-tap block"
                style={{ animation: 'hand-tap 1.5s ease-in-out infinite', animationDelay: `${(i * 0.17) % 1.5}s` }}
              >
                {/* flipped so the fingers point at the pizza */}
                <span
                  className="block -translate-x-1/2 -translate-y-1/2 rotate-180"
                  style={{ width: `${ring.size}cqw`, height: `${ring.size}cqw` }}
                >
                  <BuildingIcon id="hand" className="size-full drop-shadow-[0_2px_2px_rgb(30_8_2/0.5)]" />
                </span>
              </span>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
