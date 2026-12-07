import { useEffect, useState } from 'react'
import { CheeseDrip } from './components/CheeseDrip'
import { BuildingIcon } from './components/icons'
import { KitchenPanel } from './components/KitchenPanel'
import { GoldenPizza, Toasts } from './components/Overlays'
import { PizzaStage } from './components/PizzaStage'
import { RecipesPanel } from './components/RecipesPanel'
import { StorePanel } from './components/StorePanel'
import { persist, useGame } from './game/store'
import { useT } from './i18n/lang'
import type { StringKey } from './i18n/strings'

type Tab = 'store' | 'recipes' | 'kitchen'

const TABS: { id: Tab; label: StringKey; icon: string }[] = [
  { id: 'store', label: 'tab.store', icon: 'scooter' },
  { id: 'recipes', label: 'tab.recipes', icon: 'nonna' },
  { id: 'kitchen', label: 'tab.kitchen', icon: 'sauce' },
]

/** Longest single tick we simulate, so a backgrounded tab catches up (10 min) without a huge jump. */
const MAX_DT_SECONDS = 600
const TICK_MS = 100
const AUTOSAVE_MS = 20_000

/**
 * Runs the game clock and the autosave. Mounted once at the root.
 * Uses real elapsed time (not a fixed step) because browsers throttle timers in background tabs.
 */
function useGameLoop(): void {
  const tick = useGame((s) => s.tick)

  useEffect(() => {
    let last = performance.now()
    const loop = setInterval(() => {
      const t = performance.now()
      const dt = Math.min((t - last) / 1000, MAX_DT_SECONDS)
      last = t
      tick(dt, Date.now())
    }, TICK_MS)

    const save = setInterval(persist, AUTOSAVE_MS)
    // phones kill background tabs without warning, so save whenever the page is hidden
    const onHide = () => {
      if (document.visibilityState === 'hidden') persist()
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', persist)

    return () => {
      clearInterval(loop)
      clearInterval(save)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', persist)
    }
  }, [tick])
}

/**
 * Bottom tab stamps for phones: switch between Store, Recipes and Kitchen.
 * @param props.tab - active tab
 * @param props.onChange - called with the new tab
 */
function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const { t } = useT()
  return (
    <nav
      className="grid shrink-0 grid-cols-3 gap-2 border-t-[3px] border-ink bg-wood-dark px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
      aria-label={t('nav.aria')}
    >
      {TABS.map((tab_) => (
        <button
          key={tab_.id}
          onClick={() => onChange(tab_.id)}
          aria-current={tab === tab_.id ? 'page' : undefined}
          className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-md border-2 border-ink font-display text-[13px] leading-none transition-transform active:scale-95 ${
            tab === tab_.id ? 'bg-tomato text-paper shadow-[0_3px_6px_rgb(0_0_0/0.5)]' : 'bg-wood text-paper/90'
          }`}
        >
          <BuildingIcon id={tab_.icon} className="size-7" />
          <span className="uppercase">{t(tab_.label)}</span>
        </button>
      ))}
    </nav>
  )
}

/**
 * The whole game screen. On phones: pizza stage on top, one crate panel below, tab bar at the bottom.
 * From the lg breakpoint: pizza | kitchen | store with recipes, no tab bar.
 */
export function App() {
  const [tab, setTab] = useState<Tab>('store')
  const { t, lang } = useT()
  useGameLoop()

  // Keep the document in step with the language: reading direction, language tag and page title.
  // Setting dir on <html> is what flips the whole layout right-to-left for Hebrew.
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr'
    document.title = t('app.title')
  }, [lang, t])

  /** Panel visibility: the active tab shows on phones, everything shows on desktop. */
  const show = (t: Tab) => (tab === t ? '' : 'hidden lg:block')

  return (
    <div className="flex h-dvh flex-col overflow-hidden lg:grid lg:grid-cols-[minmax(340px,30%)_1fr_minmax(380px,32%)] lg:grid-rows-1">
      <PizzaStage />

      {/* `contents` on desktop lets the panels become grid columns */}
      <div className="relative flex min-h-0 flex-1 flex-col lg:contents">
        <CheeseDrip />

        <section
          className={`wood scroll-crate min-h-0 flex-1 overflow-y-auto overscroll-contain border-ink pt-4 lg:border-x-[3px] lg:pt-0 ${tab === 'kitchen' ? 'block' : 'hidden lg:block'}`}
          aria-label="Kitchen"
        >
          <KitchenPanel />
        </section>

        <section
          className={`wood scroll-crate min-h-0 flex-1 overflow-y-auto overscroll-contain pt-4 lg:pt-0 ${tab === 'store' || tab === 'recipes' ? 'block' : 'hidden lg:block'}`}
          aria-label="Shop"
        >
          <div className={show('recipes')}>
            <RecipesPanel />
          </div>
          <div className={show('store')}>
            <StorePanel />
          </div>
        </section>

        <TabBar tab={tab} onChange={setTab} />
      </div>

      <GoldenPizza />
      <Toasts />
    </div>
  )
}
