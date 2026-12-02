"use client"

import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion"

import { LogoMark } from "../logo-mark"
import { CLAMP } from "../stage"
import { FrameShader } from "./frame-shader"

const LINE = "Components you copy, paste, and own."

/** Opening card: a site dither shader, one line, the wordmark. No title-card preamble. */
export function LaunchHook() {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const square = height >= width
  const size = Math.round(width * (square ? 0.062 : 0.042))

  return (
    <div style={{ position: "absolute", inset: 0, background: "#0d1321", color: "#f6f1e7" }}>
      <FrameShader shaderId="dither-gradient-ii" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,10,16,0.28), rgba(8,10,16,0.42))" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: square ? "12% 10%" : "0 12%",
        }}
      >
        <h1
          style={{
            margin: 0,
            maxWidth: square ? "16ch" : "18ch",
            fontFamily: "var(--font-sans)",
            fontWeight: 500,
            fontSize: size,
            letterSpacing: "-0.045em",
            lineHeight: 1.02,
            textAlign: "center",
            textWrap: "balance",
          }}
        >
          {LINE.split(" ").map((word, i) => (
            <span
              key={word}
              style={{
                display: "inline-block",
                marginRight: "0.28em",
                opacity: interpolate(frame, [6 + i * 2, 16 + i * 2], [0, 1], CLAMP),
                translate: `0 ${interpolate(frame, [6 + i * 2, 18 + i * 2], [18, 0], {
                  ...CLAMP,
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                })}px`,
              }}
            >
              {word}
            </span>
          ))}
        </h1>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: square ? 72 : 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          opacity: interpolate(frame, [10, 24], [0, 1], CLAMP),
          fontFamily: "var(--font-logo, var(--font-sans))",
          fontSize: Math.round(width * 0.018),
          letterSpacing: "-0.04em",
        }}
      >
        <LogoMark frame={frame} buildAt={8} className="size-7" />
        <span>Planar</span>
      </div>
    </div>
  )
}
