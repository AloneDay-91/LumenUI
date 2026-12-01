import { LOCKUP_HEIGHT, LOCKUP_MARK_TRANSFORM, LOCKUP_WIDTH, LOCKUP_WORD_PATH, LOGO_PATH } from "@/components/Logo"

/**
 * The Planar lockup (symbol + wordmark, logo kit "Pétales"), defined once per page.
 * Draw it with `<svg viewBox="0 0 517.18 120.0"><use href="#planar-lockup" /></svg>`:
 * the paths take the current text color. The symbol is 120 tall; the
 * wordmark's cap height is 100, from y 10 to 110.
 * A plain group, not a <symbol>: a symbol with its own viewBox is offset by the
 * <use> and gets clipped.
 */
export const LOCKUP_VIEWBOX = `0 0 ${LOCKUP_WIDTH} ${LOCKUP_HEIGHT}`

export function LogoSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      className="absolute"
    >
      <defs>
        <g id="planar-lockup">
          <path transform={LOCKUP_MARK_TRANSFORM} d={LOGO_PATH} />
          <path d={LOCKUP_WORD_PATH} />
        </g>
      </defs>
    </svg>
  )
}
