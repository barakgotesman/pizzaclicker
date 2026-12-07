import { useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react'

/** Default width of the hover card in px; also used to keep it inside the viewport. */
const DEFAULT_WIDTH = 256

/**
 * Hover and focus handling for anything that wants a tooltip. Spread `handlers` on a wrapper element.
 * Only a real mouse opens it: on touch screens a tap fires pointerenter but never a matching leave,
 * which would leave a stuck card on screen.
 * @returns the target's screen rectangle while the card is open (else null) and the handlers to attach
 */
export function useHoverTip() {
  const [rect, setRect] = useState<DOMRect | null>(null)
  const handlers = {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse') setRect(e.currentTarget.getBoundingClientRect())
    },
    onPointerLeave: () => setRect(null),
    onFocus: (e: FocusEvent<HTMLElement>) => setRect(e.currentTarget.getBoundingClientRect()),
    onBlur: () => setRect(null),
  }
  return { rect, handlers }
}

/**
 * Paper tag with an ink border that points at an element, in the same print style as the labels.
 * It is positioned under the target and clamped to the viewport, and ignores the pointer so it
 * can never steal the hover that opened it.
 * @param props.rect - screen rectangle of the element the card points at
 * @param props.width - card width in px
 * @param props.children - card content
 */
export function TipCard({ rect, width = DEFAULT_WIDTH, children }: { rect: DOMRect; width?: number; children: ReactNode }) {
  const centre = rect.left + rect.width / 2
  const left = Math.min(Math.max(8, centre - width / 2), window.innerWidth - width - 8)
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-50 rounded-lg border-2 border-ink bg-paper p-3 text-ink shadow-[0_10px_20px_rgb(30_8_2/0.5)] [animation:pop_180ms_ease-out]"
      style={{ left, top: rect.bottom + 12, width }}
    >
      {/* arrow pointing at the target */}
      <span
        className="absolute -top-[9px] size-4 rotate-45 border-l-2 border-t-2 border-ink bg-paper"
        style={{ left: centre - left - 8 }}
        aria-hidden="true"
      />
      {children}
    </div>
  )
}
