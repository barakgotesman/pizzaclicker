import { useRef, useState } from 'react'
import { heatTier } from '../game/engine'
import { useGame } from '../game/store'
import { formatRate } from '../lib/format'
import { BuffBadge, Counter, Header, NewsTicker } from './Hud'
import { OrbitHands } from './OrbitHands'
import { PizzaScene, TOPPING_SLOTS } from './PizzaScene'
import { StageEffects } from './StageEffects'

type Float = { id: number; x: number; y: number; text: string }

let floatId = 1
/** Keep the number of live floating labels small so a fast tapper does not flood the DOM. */
const MAX_FLOATS = 8

/**
 * The left column: tomato field with sunburst, the tray with the 3D pizza, counter and news.
 * Tapping the pizza earns pizzas, vibrates on phones that support it and prints a "+N" stamp.
 */
export function PizzaStage() {
  const tap = useGame((s) => s.tap)
  // Toppings grow with lifetime pizzas on a log scale: 4 at the start, all 16 by about a hundred million.
  const toppings = useGame((s) => Math.min(TOPPING_SLOTS, 3 + Math.floor(Math.log10(s.totalBaked + 10) * 1.5)))
  const tier = useGame((s) => heatTier(s.totalBaked))
  const trayRef = useRef<HTMLDivElement>(null)
  const [floats, setFloats] = useState<Float[]>([])

  /** Handles one tap: earn, vibrate, then drop a floating "+N" where the finger landed. */
  const onTap = (clientX: number, clientY: number) => {
    const gain = tap()
    navigator.vibrate?.(8)
    const rect = trayRef.current?.getBoundingClientRect()
    if (!rect) return
    const f: Float = { id: floatId++, x: clientX - rect.left, y: clientY - rect.top, text: `+${formatRate(gain)}` }
    setFloats((cur) => [...cur.slice(-(MAX_FLOATS - 1)), f])
  }

  return (
    <section data-tier={tier} className="stage-bg relative flex h-[54dvh] min-h-[360px] shrink-0 flex-col overflow-hidden lg:h-full lg:min-h-0">
      <div className="sunburst" aria-hidden="true" />
      <div className="halftone" aria-hidden="true" />
      <div className="fx">
        <StageEffects tier={tier} />
      </div>
      <Header />
      <BuffBadge />

      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center pt-11">
        <div ref={trayRef} className="relative aspect-square h-full max-h-full max-w-full">
          {/* tin tray: pale metal disc with a gold rim, like the plate on a crate label */}
          <div
            className="absolute inset-[3%] rounded-full border-[3px] border-ink bg-[radial-gradient(circle,#ece7dc_0%,#cfc8b8_100%)] shadow-[0_0_0_6px_var(--color-gold),0_0_0_9px_var(--color-ink),0_12px_22px_rgb(30_8_2/0.5)]"
            aria-hidden="true"
          />
          <div className="absolute inset-0">
            <PizzaScene toppings={toppings} onTap={onTap} />
          </div>
          <OrbitHands />

          {floats.map((f) => (
            <span
              key={f.id}
              className="stroked pointer-events-none absolute z-20 text-2xl [animation:float-up_900ms_ease-out_forwards]"
              style={{ left: f.x, top: f.y }}
              onAnimationEnd={() => setFloats((cur) => cur.filter((x) => x.id !== f.id))}
            >
              {f.text}
            </span>
          ))}
        </div>
      </div>

      <Counter />
      <NewsTicker />
    </section>
  )
}
