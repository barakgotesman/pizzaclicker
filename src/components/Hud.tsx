import { useEffect, useState } from 'react'
import { NEWS } from '../game/data/news'
import { basePps, FRENZY_MULT, CLICK_FRENZY_MULT } from '../game/engine'
import { useGame } from '../game/store'
import { useT } from '../i18n/lang'
import type { StringKey } from '../i18n/strings'
import { formatCount, formatRate } from '../lib/format'

/**
 * Pizzeria name on a printed ribbon, plus the per-second rubber stamp.
 * The ribbon is two stacked clipped shapes (ink behind paper) because clip-path cannot draw a border.
 */
export function Header() {
  const { t } = useT()
  const rate = useGame((s) => basePps(s) * (s.buff?.kind === 'frenzy' && s.buff.until > Date.now() ? FRENZY_MULT : 1))
  const notch = 'polygon(0 0, 100% 0, 95% 50%, 100% 100%, 0 100%, 5% 50%)'
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-center px-4 pt-3">
      <div className="bg-ink p-[2px] drop-shadow-[0_4px_6px_rgb(30_8_2/0.4)]" style={{ clipPath: notch }}>
        <h1
          className="bg-paper px-9 py-1.5 font-display text-[15px] uppercase leading-none tracking-wide text-tomato-deep sm:text-lg"
          style={{ clipPath: notch }}
        >
          {t('header.name')}
        </h1>
      </div>

      {/* `end-3` is the right edge in English and the left edge in Hebrew */}
      <div
        className="absolute end-3 top-2 flex size-[68px] -rotate-6 flex-col items-center justify-center rounded-full border-[3px] border-double border-ink bg-gold text-ink shadow-[0_4px_8px_rgb(30_8_2/0.35)]"
        aria-label={t('header.perSecAria', { n: formatRate(rate) })}
      >
        <span className="font-label text-[11px] font-bold uppercase leading-none tracking-[0.14em]">{t('header.perSec')}</span>
        <span className="font-display text-xl leading-tight">{formatRate(rate)}</span>
      </div>
    </header>
  )
}

/**
 * The big pizza counter in stroked slab numerals. Above a million the digits shrink to
 * three decimals and the unit word moves to its own line so the number never overflows a phone.
 */
export function Counter() {
  const { t } = useT()
  const pizzas = useGame((s) => s.pizzas)
  const { num, unit } = formatCount(pizzas)
  const unitText = unit ? `${t(`unit.${unit}` as StringKey)} ` : ''
  return (
    <div className="relative z-10 flex flex-col items-center px-3 pt-1 text-center" role="status" aria-label={t('counter.aria', { n: `${num} ${unitText}`.trim() })}>
      {/* digits are always left-to-right, even inside a Hebrew page */}
      <div dir="ltr" className="stroked text-[clamp(2.4rem,12.5vw,3.6rem)] leading-none lg:text-6xl">
        {num}
      </div>
      <div className="mt-1 font-label text-[15px] font-bold uppercase tracking-[0.18em] text-gold [text-shadow:0_2px_0_var(--color-ink),0_0_6px_var(--color-ink)]">
        {unitText}
        {t('counter.pizzas')}
      </div>
    </div>
  )
}

/**
 * One rotating pizza-pun headline. Changing the key restarts the fade-in.
 */
export function NewsTicker() {
  const { t, lang } = useT()
  const index = useGame((s) => s.newsIndex)
  const rotate = useGame((s) => s.rotateNews)

  useEffect(() => {
    const id = setInterval(rotate, 9000)
    return () => clearInterval(id)
  }, [rotate])

  return (
    <div className="relative z-10 mx-3 mb-2.5 mt-1.5 flex min-h-9 items-center gap-2 rounded-md border-2 border-ink bg-paper/95 px-2 py-1 shadow-[0_3px_6px_rgb(30_8_2/0.35)]">
      <span className="shrink-0 rounded-sm bg-tomato-deep px-1.5 py-0.5 font-display text-[10px] uppercase leading-none text-paper">
        {t('news.tag')}
      </span>
      <p key={`${index}-${lang}`} className="line-clamp-2 text-[15px] font-semibold leading-tight [animation:news-in_400ms_ease-out]">
        {NEWS[index][lang]}
      </p>
    </div>
  )
}

/**
 * Shows the active golden buff with a live countdown. Renders nothing when no buff is active.
 */
export function BuffBadge() {
  const { t } = useT()
  const buff = useGame((s) => s.buff)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!buff) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [buff])

  if (!buff || buff.until <= now) return null
  const seconds = Math.ceil((buff.until - now) / 1000)
  const label = buff.kind === 'frenzy' ? t('buff.frenzy', { n: FRENZY_MULT }) : t('buff.clickfrenzy', { n: CLICK_FRENZY_MULT })
  return (
    <div className="absolute left-1/2 top-16 z-20 -translate-x-1/2 -rotate-2 whitespace-nowrap rounded-full border-2 border-ink bg-gold px-3 py-1 font-display text-sm text-ink shadow-[0_4px_8px_rgb(30_8_2/0.4)] [animation:pop_400ms_ease-out]">
      {label} &middot; {seconds}
      {t('time.secShort')}
    </div>
  )
}
