"use client"

import { Easing, interpolate, useCurrentFrame } from "remotion"

import { ShaderCanvas } from "@/components/shaders/ShaderCanvas"
import { Badge } from "@/components/ui/Badge"
import { Card, CardFooter } from "@/components/ui/Card"
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/Tabs"
import { BUILTIN_SHADERS, type ShaderConfig } from "@/lib/shaders"

import { Caption, CLAMP, Pointer, Stage, tint } from "./stage"

export const REF_W = 960
export const REF_H = 540
export const DURATION = 130

type FeaturedShader = {
  id: string
  name: string
  tag: string
  config: ShaderConfig
}

const FALLBACK_CONFIG: ShaderConfig = {
  engine: "waves",
  colors: ["#141b2d", "#2c698d", "#bae8e8", "#fff5eb"],
  speed: 0.8,
  scale: 1.3,
  distortion: 1.05,
  grain: 0.18,
  dither: 0,
  aberration: 0,
  brightness: 1.04,
  contrast: 1.06,
  vignette: 0.22,
  angle: -0.32,
  seed: 7.3,
  animated: true,
}

const FEATURED: readonly FeaturedShader[] = [
  {
    id: "dreamy-fabrica",
    name: "Dreamy Fabrica",
    tag: "Waves · GLSL",
    config:
      BUILTIN_SHADERS.find((s) => s.id === "dreamy-fabrica")?.config ??
      FALLBACK_CONFIG,
  },
  {
    id: "hero-dome-cobalt",
    name: "Cobalt Dome",
    tag: "Hero Dome · GLSL",
    config:
      BUILTIN_SHADERS.find((s) => s.id === "hero-dome-cobalt")?.config ??
      FALLBACK_CONFIG,
  },
  {
    id: "godrays-01",
    name: "Godrays — 01",
    tag: "Prism Shafts · GLSL",
    config:
      BUILTIN_SHADERS.find((s) => s.id === "godrays-01")?.config ??
      FALLBACK_CONFIG,
  },
]

const SWITCH_AT = [0, 44, 88] as const
const TAB_X = [386, 492, 594] as const
const DOCK_Y = 468

/**
 * WebGL Shader Studio showcase: three real PlanarUI ShaderCanvas cards with
 * smooth frame-driven optical focus-pull & depth glide controlled by real Tabs.
 */
export function ShaderStudio() {
  const frame = useCurrentFrame()

  // Continuous frame-driven carousel index (0 → 1 → 2) so Remotion renders butter-smooth motion.
  const smoothPos =
    interpolate(frame, [SWITCH_AT[1], SWITCH_AT[1] + 20], [0, 1], {
      ...CLAMP,
      easing: Easing.bezier(0.25, 1, 0.5, 1),
    }) +
    interpolate(frame, [SWITCH_AT[2], SWITCH_AT[2] + 20], [0, 1], {
      ...CLAMP,
      easing: Easing.bezier(0.25, 1, 0.5, 1),
    })

  const activeIdx =
    frame >= SWITCH_AT[2] ? 2 : frame >= SWITCH_AT[1] ? 1 : 0
  const active = FEATURED[activeIdx] ?? FEATURED[0]
  const sinceSwitch = frame - (SWITCH_AT[activeIdx] ?? 0)

  const ptrX = interpolate(
    frame,
    [12, 38, 50, 82, 94, 120],
    [386, TAB_X[1], TAB_X[1], TAB_X[2], TAB_X[2], 640],
    { ...CLAMP, easing: Easing.inOut(Easing.cubic) }
  )
  const ptrY = interpolate(
    frame,
    [12, 38, 50, 82, 94, 120],
    [508, DOCK_Y, DOCK_Y, DOCK_Y, DOCK_Y, 500],
    { ...CLAMP, easing: Easing.inOut(Easing.cubic) }
  )
  const press =
    activeIdx > 0
      ? interpolate(sinceSwitch, [-3, 0, 5], [1, 0.86, 1], CLAMP)
      : 1

  return (
    <Stage
      width={REF_W}
      height={REF_H}
      backdrop={
        <div
          className="absolute inset-0"
          style={{
            background: [
              `radial-gradient(62% 50% at 50% 44%, ${tint("--primary", 20)} 0%, transparent 100%)`,
              `radial-gradient(50% 42% at 80% 88%, ${tint("--primary", 10)} 0%, transparent 100%)`,
            ].join(", "),
          }}
        />
      }
    >
      <Caption
        title="Real-time WebGL shaders."
        description="Procedural backgrounds and a live Shader Studio, ready to copy."
        style={{
          top: 32,
          opacity: interpolate(frame, [0, 16], [0, 1], CLAMP),
        }}
      />

      {/* Smooth frame-driven 3-card optical depth carousel */}
      <div
        className="absolute inset-x-0 top-[118px] flex h-[310px] items-center justify-center"
        style={{ perspective: "1200px" }}
      >
        {FEATURED.map((item, idx) => {
          const rawRel = idx - smoothPos
          // Wrap smoothly into [-1.5, 1.5]
          const rel = ((rawRel + 4.5) % 3) - 1.5
          const dist = Math.abs(rel)
          const tx = rel * 270
          const tz = -dist * 120
          const rotY = rel * -11
          const scale = interpolate(dist, [0, 1, 1.5], [1, 0.88, 0.82], CLAMP)
          const opacity = interpolate(dist, [0, 1, 1.5], [1, 0.62, 0.25], CLAMP)
          const blur = interpolate(dist, [0, 0.35, 1], [0, 0, 3.5], CLAMP)

          return (
            <div
              key={item.id}
              className="absolute w-[390px]"
              style={{
                zIndex: Math.round((2 - dist) * 10),
                opacity,
                transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${rotY}deg) scale(${scale})`,
                filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
              }}
            >
              <Card className="gap-0 overflow-hidden py-0 shadow-xl">
                <div className="relative h-[226px] w-full overflow-hidden border-b border-border">
                  <ShaderCanvas
                    config={item.config}
                    maxDpr={1.25}
                    maxFps={30}
                    className="absolute inset-0"
                  />
                </div>
                <CardFooter className="flex items-center justify-between px-4 py-3">
                  <span className="text-xs font-medium text-foreground">
                    {item.name}
                  </span>
                  <Badge color="indigo" className="font-mono text-[10px]">
                    {item.tag}
                  </Badge>
                </CardFooter>
              </Card>
            </div>
          )
        })}
      </div>

      {/* Real PlanarUI Tabs switcher */}
      <div
        className="absolute left-1/2"
        style={{
          top: DOCK_Y - 18,
          translate: "-50% 0",
          opacity: interpolate(frame, [6, 18], [0, 1], CLAMP),
        }}
      >
        <Tabs value={active.id}>
          <TabsList variant="pill" className="border border-border/70 shadow-sm">
            <TabsIndicator />
            {FEATURED.map((item) => (
              <TabsTab key={item.id} value={item.id} className="px-3.5">
                {item.name}
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <Pointer
        x={ptrX}
        y={ptrY}
        press={press}
        opacity={interpolate(frame, [10, 18, 120, 128], [0, 1, 1, 0], CLAMP)}
      />
    </Stage>
  )
}

export default ShaderStudio
