"use client"

import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion"

import { SITE_URL } from "@/lib/site"

import { LogoMark } from "../logo-mark"
import { CLAMP } from "../stage"
import { useLaunchCut } from "./cut"
import { FrameShader } from "./frame-shader"

const HOST = SITE_URL.replace(/^https?:\/\//, "")

/**
 * End card. Prices are the ones on /pricing:
 * Core is free, Pro is €19/month, Lifetime is €149 once.
 */
export function LaunchOffer() {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const square = height >= width
  const short = useLaunchCut() === "short"
  const ink = "#172033"
  const lockupAt = short ? 4 : 56
  const detailAt = short ? 16 : 78

  const line = (at: number) => ({
    opacity: interpolate(frame, [at, at + 10], [0, 1], CLAMP),
    translate: `0 ${interpolate(frame, [at, at + 12], [12, 0], {
      ...CLAMP,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    })}px`,
  })

  return (
    <div style={{ position: "absolute", inset: 0, color: ink, fontFamily: "var(--font-sans)" }}>
      <FrameShader shaderId="pewter-fade" />
      <div style={{ position: "absolute", inset: 0, background: "rgba(244, 240, 232, 0.42)" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: square ? 18 : 22,
          textAlign: "center",
          padding: "0 8%",
        }}
      >
        {short ? null : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: Math.round(width * (square ? 0.034 : 0.026)), letterSpacing: "-0.03em", fontWeight: 500 }}>
            <div style={line(6)}>Core, free.</div>
            <div style={line(16)}>Pro, €19/mo.</div>
            <div style={line(26)}>Lifetime, €149.</div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: short ? 0 : 18,
            ...line(lockupAt),
          }}
        >
          <span style={{ width: square ? 56 : 64, height: square ? 56 : 64, display: "flex" }}>
            <LogoMark frame={frame} buildAt={lockupAt} className="size-full" />
          </span>
          <span
            style={{
              fontFamily: "var(--font-logo, var(--font-sans))",
              fontSize: Math.round(width * (square ? 0.072 : 0.052)),
              letterSpacing: "-0.05em",
              lineHeight: 1,
            }}
          >
            Planar UI
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6, ...line(detailAt) }}>
          <div style={{ fontFamily: "var(--font-mono, monospace)", fontSize: Math.round(width * 0.016), letterSpacing: "-0.02em" }}>
            {HOST}
          </div>
          <div style={{ fontSize: Math.round(width * (square ? 0.028 : 0.02)), letterSpacing: "-0.03em" }}>
            {short ? "Core free · Pro €19" : "Copy it, paste it, it's yours."}
          </div>
        </div>
      </div>
    </div>
  )
}
