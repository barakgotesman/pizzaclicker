import { useEffect, useRef, useState } from 'react'
import { ACHIEVEMENTS } from '../game/data/achievements'
import { pushToast, useGame, type GoldenResult, type Toast } from '../game/store'
import { localize, useT } from '../i18n/lang'
import type { StringKey } from '../i18n/strings'
import { PizzaBoxIcon, RosetteIcon } from './icons'

/** How long a toast stays before it dismisses itself. */
const TOAST_MS = 4500

/**
 * A pizza box that occasionally flies across the screen; catching it gives a random bonus.
 * Each box is on screen about ten seconds, then the next one is scheduled.
 */
export function GoldenPizza() {
  const { t } = useT()
  const catchGolden = useGame((s) => s.catchGolden)
  const [box, setBox] = useState<{ top: number; dur: number } | null>(null)
  const first = useRef(true)

  useEffect(() => {
    if (box) return
    // the first box comes early so new players meet it; later ones every 40 to 110 seconds
    const delay = (first.current ? 25 : 40 + Math.random() * 70) * 1000
    first.current = false
    const id = setTimeout(() => setBox({ top: 12 + Math.random() * 40, dur: 9 + Math.random() * 3 }), delay)
    return () => clearTimeout(id)
  }, [box])

  if (!box) return null
  return (
    <div
      className="fixed left-0 z-40"
      style={{ top: `${box.top}%`, animation: `fly-across ${box.dur}s linear forwards` }}
      onAnimationEnd={() => setBox(null)}
    >
      <button
        aria-label={t('golden.aria')}
        onClick={() => {
          pushToast({ kind: 'golden', result: catchGolden() })
          setBox(null)
        }}
        className="wobble grid size-20 place-items-center rounded-full drop-shadow-[0_0_14px_rgb(244_180_26/0.95)] [animation:wobble_1.2s_ease-in-out_infinite]"
      >
        <PizzaBoxIcon className="size-20" />
      </button>
    </div>
  )
}

/**
 * Turns what a golden box gave into a sentence.
 * @param t - translate function
 * @param r - what the box gave
 * @returns the message text
 */
function goldenText(t: ReturnType<typeof useT>['t'], r: GoldenResult): string {
  if (r.kind === 'frenzy') return t('golden.frenzy', { n: 7, s: r.seconds })
  if (r.kind === 'tap') return t('golden.tap', { n: 777, s: r.seconds })
  return t('golden.lucky', { n: r.amount.toLocaleString('en-US') })
}

/**
 * Builds the visible title and detail line of a toast in the current language.
 * @param toast - the toast
 * @param t - translate function
 * @param lang - current language
 * @returns title and body text
 */
function toastText(toast: Toast, t: ReturnType<typeof useT>['t'], lang: 'en' | 'he'): { title: string; body: string } {
  const b = toast.body
  switch (b.kind) {
    case 'achievement': {
      const a = ACHIEVEMENTS.find((x) => x.id === b.achievementId)
      const loc = a ? localize(lang, a) : null
      return { title: loc?.name ?? '', body: loc?.desc ?? '' }
    }
    case 'welcome':
      return { title: t('welcome.title'), body: t('welcome.body', { n: b.gain.toLocaleString('en-US') }) }
    case 'golden':
      return { title: t('golden.title'), body: goldenText(t, b.result) }
    case 'tier':
      return { title: t(`tier.${b.tier}.title` as StringKey), body: t(`tier.${b.tier}.body` as StringKey) }
  }
}

/**
 * Achievement and event stickers at the top of the screen. Each dismisses itself.
 */
export function Toasts() {
  const { t, lang } = useT()
  const toasts = useGame((s) => s.toasts)
  const dismiss = useGame((s) => s.dismissToast)

  useEffect(() => {
    const timers = toasts.map((x) => setTimeout(() => dismiss(x.id), TOAST_MS))
    return () => timers.forEach(clearTimeout)
  }, [toasts, dismiss])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-50 flex flex-col items-center gap-2 px-3" aria-live="polite">
      {toasts.map((x) => {
        const { title, body } = toastText(x, t, lang)
        return (
          <div
            key={x.id}
            className="flex max-w-sm items-center gap-2 rounded-lg border-2 border-ink bg-paper px-3 py-2 shadow-[0_6px_12px_rgb(30_8_2/0.45)] [animation:toast-in_350ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
          >
            <RosetteIcon className="size-9 shrink-0" />
            <div className="leading-tight">
              <p className="font-display text-sm text-tomato-deep">{title}</p>
              <p className="text-[15px] font-semibold">{body}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
