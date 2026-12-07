import type { ReactNode } from 'react'

/** Shared stroke so every drawing carries the same ink outline weight. */
const S = 'stroke-ink [stroke-width:2.4] [stroke-linejoin:round] [stroke-linecap:round]'

/** Hand-drawn flat icons, one per building. Drawn on a 48x48 grid with a single outline weight. */
const DRAWINGS: Record<string, ReactNode> = {
  hand: (
    <g className={S}>
      <rect x="12" y="8" width="5.5" height="18" rx="2.7" className="fill-[#f6c89a]" />
      <rect x="18.5" y="5" width="5.5" height="21" rx="2.7" className="fill-[#f6c89a]" />
      <rect x="25" y="6" width="5.5" height="20" rx="2.7" className="fill-[#f6c89a]" />
      <rect x="31.5" y="10" width="5.5" height="16" rx="2.7" className="fill-[#f6c89a]" />
      <path d="M11 24h27v8c0 6-5 10-13 10s-12-3-14-9l-4-7c-1-2 1-4 3-3l1 2z" className="fill-[#f6c89a]" />
      <path d="M13 32c3 2 8 3 12 2" fill="none" />
    </g>
  ),
  nonna: (
    <g className={S}>
      <circle cx="24" cy="9" r="6" className="fill-[#c9c4bd]" />
      <path d="M8 46c0-9 6-13 16-13s16 4 16 13z" className="fill-gold-deep" />
      <circle cx="24" cy="24" r="12" className="fill-[#f6c89a]" />
      <path d="M12 21c2-8 22-8 24 0-4-3-8-4-12-4s-8 1-12 4z" className="fill-[#c9c4bd]" />
      <circle cx="19" cy="25" r="3.4" fill="none" />
      <circle cx="29" cy="25" r="3.4" fill="none" />
      <path d="M22.4 25h3.2M20 31c2.5 2 5.5 2 8 0" fill="none" />
      <circle cx="15.5" cy="30" r="2" className="fill-[#ee8a7a] stroke-none" />
      <circle cx="32.5" cy="30" r="2" className="fill-[#ee8a7a] stroke-none" />
    </g>
  ),
  tomato: (
    <g className={S}>
      <circle cx="24" cy="27" r="16" className="fill-tomato" />
      <path d="M24 12l4-6 3 6 6-1-3 5 5 3-6 2-5-3-5 3-5-2 5-3-3-5z" className="fill-basil" />
      <path d="M15 24c1-4 4-6 7-6" fill="none" className="stroke-white/60" />
    </g>
  ),
  cheese: (
    <g className={S}>
      <path d="M5 34L40 14v24c0 3-2 5-5 5H9c-3 0-5-3-4-9z" className="fill-gold" />
      <path d="M5 34L40 14l-3-4L8 26z" className="fill-[#ffd75e]" />
      <circle cx="19" cy="35" r="3.2" className="fill-gold-deep" />
      <circle cx="30" cy="30" r="2.6" className="fill-gold-deep" />
      <circle cx="31" cy="38" r="2" className="fill-gold-deep" />
    </g>
  ),
  dough: (
    <g className={S}>
      <path d="M4 42V22l9 5v-5l9 5v-5l9 5V6h8v36z" className="fill-[#8fa6b8]" />
      <rect x="31" y="6" width="8" height="10" className="fill-tomato-deep" />
      <rect x="9" y="32" width="5" height="5" className="fill-paper" />
      <rect x="19" y="32" width="5" height="5" className="fill-paper" />
      <rect x="29" y="32" width="5" height="5" className="fill-paper" />
      <path d="M33 3c2-2 4-2 4-4" fill="none" className="stroke-paper" />
    </g>
  ),
  bank: (
    <g className={S}>
      <ellipse cx="24" cy="36" rx="16" ry="6" className="fill-gold-deep" />
      <path d="M8 36v-6c0 3 7 6 16 6s16-3 16-6v6" className="fill-gold-deep" />
      <ellipse cx="24" cy="28" rx="16" ry="6" className="fill-gold" />
      <path d="M8 28v-6c0 3 7 6 16 6s16-3 16-6v6" className="fill-gold-deep" />
      <ellipse cx="24" cy="20" rx="16" ry="6" className="fill-[#ffd75e]" />
      <path d="M24 20l5-3a6 3 0 0 0-10 0z" className="fill-tomato" />
    </g>
  ),
  temple: (
    <g className={S}>
      <path d="M4 18L24 5l20 13z" className="fill-gold" />
      <circle cx="24" cy="14" r="3.4" className="fill-tomato" />
      <rect x="8" y="20" width="5" height="19" className="fill-paper" />
      <rect x="21.5" y="20" width="5" height="19" className="fill-paper" />
      <rect x="35" y="20" width="5" height="19" className="fill-paper" />
      <rect x="3" y="39" width="42" height="6" rx="1" className="fill-gold-deep" />
    </g>
  ),
  wizard: (
    <g className={S}>
      <path d="M24 3l11 31H13z" className="fill-blue" />
      <ellipse cx="24" cy="35" rx="19" ry="6" className="fill-[#244f7c]" />
      <path d="M17 29h14" fill="none" className="stroke-gold" />
      <path d="M22 17l1.5 3 3 .4-2.2 2.2.6 3-2.9-1.5-2.9 1.5.6-3-2.2-2.2 3-.4z" className="fill-gold stroke-1" />
      <circle cx="29" cy="25" r="1.6" className="fill-gold stroke-none" />
    </g>
  ),
  scooter: (
    <g className={S}>
      <rect x="4" y="9" width="17" height="15" rx="2" className="fill-tomato" />
      <path d="M4 17h17" fill="none" />
      <path d="M22 28h12l5-12h-5M34 28l4 6" fill="none" />
      <path d="M22 26c0-3 3-4 7-4h5l-2 8H22z" className="fill-gold" />
      <circle cx="11" cy="36" r="6" className="fill-paper" />
      <circle cx="11" cy="36" r="1.8" className="fill-ink" />
      <circle cx="38" cy="36" r="6" className="fill-paper" />
      <circle cx="38" cy="36" r="1.8" className="fill-ink" />
    </g>
  ),
  sauce: (
    <g className={S}>
      <path d="M19 4h10v12l11 22c1.5 3-.3 6-3.5 6h-25c-3.200 0-5-3-3.500-6l11-22z" className="fill-paper" />
      <path d="M13 29h22l5 9c1.500 3-.3 6-3.500 6h-25c-3.200 0-5-3-3.500-6z" className="fill-tomato" />
      <circle cx="21" cy="35" r="2.2" className="fill-[#ff8a68]" />
      <circle cx="29" cy="39" r="1.6" className="fill-[#ff8a68]" />
      <path d="M17 4h14" fill="none" />
    </g>
  ),
  portal: (
    <g className={S}>
      <ellipse cx="24" cy="24" rx="15" ry="20" className="fill-[#6a3fa0]" />
      <ellipse cx="24" cy="24" rx="10" ry="15" className="fill-blue" />
      <ellipse cx="24" cy="24" rx="5.500" ry="9.500" className="fill-[#bde3ff]" />
      <path d="M14 10c-3 4-3 8 0 12M34 38c3-4 3-8 0-12" fill="none" className="stroke-gold" />
    </g>
  ),
  time: (
    <g className={S}>
      <circle cx="24" cy="24" r="19" className="fill-paper" />
      <path d="M24 24V9a15 15 0 0 1 14 10z" className="fill-tomato" />
      <path d="M24 24l-8 7" fill="none" />
      <circle cx="24" cy="24" r="2" className="fill-ink" />
      <path d="M24 6v3M24 39v3M6 24h3M39 24h3" fill="none" />
    </g>
  ),
  cutter: (
    <g className={S}>
      <circle cx="24" cy="24" r="17" className="fill-paper" />
      <circle cx="24" cy="24" r="3" className="fill-ink" />
      <path d="M24 7v34M7 24h34M12 12l24 24M36 12L12 36" fill="none" />
      <rect x="21" y="40" width="6" height="6" rx="2" className="fill-tomato" />
    </g>
  ),
}

/**
 * Draws a building's illustration.
 * @param props.id - building id ("hand", "nonna", ...) or "cutter" for tap upgrades
 * @param props.className - sizing classes for the svg
 */
export function BuildingIcon({ id, className = 'size-10' }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {DRAWINGS[id] ?? DRAWINGS.cutter}
    </svg>
  )
}

/**
 * Award rosette: a scalloped seal with a star, used for achievements.
 * @param props.className - sizing classes for the svg
 */
export function RosetteIcon({ className = 'size-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g className={S}>
        <path
          d="M24 3l4.2 3.5 5.4-.8 2 5 5 2-.8 5.4L43.3 24l-3.5 4.2.8 5.4-5 2-2 5-5.4-.8L24 45l-4.2-3.5-5.4.8-2-5-5-2 .8-5.4L4.7 24l3.5-4.2-.8-5.4 5-2 2-5 5.4.8z"
          className="fill-gold"
        />
        <circle cx="24" cy="24" r="12" className="fill-basil-deep" />
        <path d="M24 16l2.6 5.3 5.8.8-4.2 4.1 1 5.8L24 29.2l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z" className="fill-paper stroke-1" />
      </g>
    </svg>
  )
}

/**
 * The flying golden pizza box.
 * @param props.className - sizing classes for the svg
 */
export function PizzaBoxIcon({ className = 'size-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g className={S}>
        <path d="M6 24l26-12 26 12-26 12z" className="fill-gold" />
        <path d="M6 24v16l26 12V36z" className="fill-gold-deep" />
        <path d="M58 24v16L32 52V36z" className="fill-[#e29a10]" />
        <circle cx="32" cy="24" r="7" className="fill-tomato" />
        <circle cx="32" cy="24" r="3" className="fill-paper" />
      </g>
    </svg>
  )
}
