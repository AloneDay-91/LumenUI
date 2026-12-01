"use client"

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion"

import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/Tabs"
import { Terminal } from "@/components/ui/Terminal"

import { Caption, CLAMP, Pointer, Stage, tint } from "./stage"

export const REF_W = 960
export const REF_H = 540
export const DURATION = 130

const COMMAND = "npx planarui add attachment sparkline --framework vue"

const OUTPUT_LINES = [
  { at: 66, text: "Detected Nuxt 4 · Reka UI + Tailwind CSS v4" },
  { at: 76, text: "✓ src/components/ui/Attachment.vue" },
  { at: 85, text: "✓ src/components/ui/Sparkline.vue" },
  { at: 94, text: "Done — 2 components added in 0.4s" },
]

/**
 * Dual-framework CLI tech demo: uses PlanarUI's real Tabs switcher and real
 * Terminal component to demonstrate React & Vue 3 CLI parity.
 */
export function CliFramework() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const flippedToVue = frame >= 24

  const typed = Math.floor(
    interpolate(frame, [28, 62], [0, COMMAND.length], {
      ...CLAMP,
      easing: Easing.inOut(Easing.quad),
    })
  )

  const visibleOutput = OUTPUT_LINES.filter((line) => frame >= line.at)
    .map((line) => line.text)
    .join("\n")

  const done = frame >= 98

  const ptrX = interpolate(frame, [4, 22, 36], [620, 535, 600], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  })
  const ptrY = interpolate(frame, [4, 22, 36], [210, 144, 195], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  })
  const ptrPress = interpolate(frame, [21, 24, 28], [1, 0.85, 1], CLAMP)
  const ptrOpacity = interpolate(frame, [4, 12, 34, 42], [0, 1, 1, 0], CLAMP)

  const cardEntrance = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100 },
  })

  return (
    <Stage
      width={REF_W}
      height={REF_H}
      backdrop={
        <div
          className="absolute inset-0"
          style={{
            background: [
              `radial-gradient(60% 50% at 50% 88%, ${tint("--primary", 20)} 0%, transparent 100%)`,
              `radial-gradient(48% 42% at 20% 15%, ${tint("--primary", 10)} 0%, transparent 100%)`,
            ].join(", "),
          }}
        />
      }
    >
      <Caption
        title="React & Vue 3, same CLI."
        description="Base UI for React. Reka UI for Vue. Zero lock-in."
        style={{
          top: 32,
          opacity: interpolate(frame, [0, 14], [0, 1], CLAMP),
        }}
      />

      {/* Real PlanarUI Tabs switcher */}
      <div
        className="absolute top-[126px] left-1/2"
        style={{ translate: "-50% 0" }}
      >
        <Tabs value={flippedToVue ? "vue" : "react"}>
          <TabsList variant="pill" className="border border-border/70 shadow-xs">
            <TabsIndicator />
            <TabsTab value="react" className="px-4">
              React · Base UI
            </TabsTab>
            <TabsTab value="vue" className="px-4">
              Vue 3 · Reka UI
            </TabsTab>
          </TabsList>
        </Tabs>
      </div>

      {/* Real PlanarUI Terminal component */}
      <div
        className="absolute top-[186px] left-1/2 w-[660px]"
        style={{
          translate: `-50% ${(1 - cardEntrance) * 18}px`,
          opacity: interpolate(frame, [4, 16], [0, 1], CLAMP),
        }}
      >
        <Terminal
          command={COMMAND.slice(0, typed) || "npx planarui"}
          output={visibleOutput}
          status={done ? "done" : "running"}
          exitCode={done ? 0 : undefined}
          cwd="~/app"
          className="shadow-lg"
        />
      </div>

      <Pointer x={ptrX} y={ptrY} press={ptrPress} opacity={ptrOpacity} />
    </Stage>
  )
}

export default CliFramework
