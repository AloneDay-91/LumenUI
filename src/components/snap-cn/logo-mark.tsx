"use client"

import { Easing, interpolate, spring, useVideoConfig } from "remotion"

import { LOGO_PETALS, LOGO_VIEWBOX } from "@/components/Logo"

import { CLAMP } from "./stage"

/**
 * The mark, animated petal by petal: the petals unfold clockwise from the top,
 * a ripple runs round the flower while it travels, and the petals glint in turn at rest.
 *
 * Built from the petal paths in Logo.tsx, so the animated mark can never drift
 * from the real one.
 */
export function LogoMark({
  frame,
  buildAt = 0,
  waveAt,
  shimmerAt,
  className,
}: {
  frame: number
  /** Frame the petals start to unfold. */
  buildAt?: number
  /** Frame a ripple runs round the mark. */
  waveAt?: number
  /** Frame the petals start to glint. */
  shimmerAt?: number
  className?: string
}) {
  const { fps } = useVideoConfig()

  return (
    <svg viewBox={LOGO_VIEWBOX} fill="currentColor" aria-hidden className={className}>
      {LOGO_PETALS.map((d, i) => {
        const build = spring({ frame: frame - buildAt - i * 1.6, fps, config: { damping: 14, stiffness: 180 } })
        const wave =
          waveAt === undefined
            ? 0
            : interpolate(frame - waveAt - i * 1.1, [0, 4, 9], [0, 1, 0], {
                ...CLAMP,
                easing: Easing.inOut(Easing.sin),
              })
        const shimmer =
          shimmerAt !== undefined && frame >= shimmerAt + i * 3
            ? interpolate((frame - shimmerAt - i * 3) % 24, [0, 6, 12], [0, 1, 0], CLAMP)
            : 0
        return (
          <path
            key={i}
            d={d}
            style={{
              // Grow out of the open centre, then breathe in place.
              transformBox: "view-box",
              transformOrigin: "50px 50px",
              scale: Math.max(0, build) * (1 - 0.25 * wave),
              opacity: Math.min(1, Math.max(0, build)) * (1 - 0.5 * shimmer),
            }}
          />
        )
      })}
    </svg>
  )
}
