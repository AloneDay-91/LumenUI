"use client"

import { linearTiming, TransitionSeries } from "@remotion/transitions"
import { Fragment, type ComponentType } from "react"
import { Audio } from "@remotion/media"
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion"

import { AgentSteps } from "./agent-steps"
import { BrandWheel } from "./brand-wheel"
import { CaptureReveal } from "./capture-reveal"
import { CliFramework } from "./cli-framework"
import { ExtendedBento } from "./extended-bento"
import { PortalIntro } from "./portal-intro"
import { PromptSend } from "./prompt-send"
import { RosterGrant } from "./roster-grant"
import { SaasForms } from "./saas-forms"
import { ShaderStudio } from "./shader-studio"
import { SkyLockup } from "./sky-lockup"
import { StageModeContext, type StageMode } from "./stage"
import { depthZoom, smoothDrift, softBlurDissolve } from "./transitions"
import { WordGather } from "./word-gather"

export const SHOWCASE_FPS = 30
export const SHOWCASE_WIDTH = 1920
export const SHOWCASE_HEIGHT = 1080

/**
 * Beat-locked grid at 1200/7 ≈ 171.43 BPM (30 FPS):
 *   1 bar = 42 frames (exact 1.400s)
 *   transition = 21 frames (exact 2 beats / 0.700s)
 * Every slide cut lands on an exact musical bar downbeat.
 */
export const SHOWCASE_BAR_FRAMES = 42
const TRANSITION_FRAMES = 21

type TransitionKind =
  | "blur-dissolve"
  | "depth-zoom"
  | "drift-left"
  | "drift-up"

const SCENE_DEFS: readonly {
  id: string
  name: string
  /** Net length in musical bars (each bar = 42 frames = 1.4s). */
  bars: number
  transition?: TransitionKind
  component: ComponentType
}[] = [
  { id: "portal-intro", name: "Intro", bars: 3, component: PortalIntro },
  { id: "word-gather", name: "What it is", bars: 2, transition: "blur-dissolve", component: WordGather },
  { id: "roster-grant", name: "Components", bars: 3, transition: "depth-zoom", component: RosterGrant },
  { id: "extended-bento", name: "Extended · Data & SaaS", bars: 3, transition: "drift-left", component: ExtendedBento },
  { id: "saas-forms", name: "Forms & SaaS", bars: 3, transition: "blur-dissolve", component: SaasForms },
  { id: "shader-studio", name: "WebGL Shaders", bars: 3, transition: "depth-zoom", component: ShaderStudio },
  { id: "cli-framework", name: "React & Vue 3 CLI", bars: 3, transition: "drift-up", component: CliFramework },
  { id: "prompt-send", name: "AI · Prompt", bars: 4, transition: "blur-dissolve", component: PromptSend },
  { id: "agent-steps", name: "AI · Agent", bars: 3, transition: "drift-up", component: AgentSteps },
  { id: "brand-wheel", name: "AI · Models", bars: 3, transition: "depth-zoom", component: BrandWheel },
  { id: "capture-reveal", name: "Copy-paste", bars: 3, transition: "blur-dissolve", component: CaptureReveal },
  { id: "sky-lockup", name: "Lockup", bars: 2, transition: "blur-dissolve", component: SkyLockup },
]

export const SHOWCASE_SCENES = SCENE_DEFS.map((scene, i) => ({
  ...scene,
  durationInFrames:
    scene.bars * SHOWCASE_BAR_FRAMES +
    (i < SCENE_DEFS.length - 1 ? TRANSITION_FRAMES : 0),
}))

export const SHOWCASE_DURATION =
  SHOWCASE_SCENES.reduce((sum, scene) => sum + scene.durationInFrames, 0) -
  TRANSITION_FRAMES * (SHOWCASE_SCENES.length - 1)

function renderTransition(kind: TransitionKind = "blur-dissolve") {
  const timing = linearTiming({
    durationInFrames: TRANSITION_FRAMES,
    easing: Easing.bezier(0.25, 1, 0.5, 1),
  })
  switch (kind) {
    case "depth-zoom":
      return <TransitionSeries.Transition presentation={depthZoom()} timing={timing} />
    case "drift-left":
      return <TransitionSeries.Transition presentation={smoothDrift("left")} timing={timing} />
    case "drift-up":
      return <TransitionSeries.Transition presentation={smoothDrift("up")} timing={timing} />
    default:
      return <TransitionSeries.Transition presentation={softBlurDissolve()} timing={timing} />
  }
}

export type PlanarShowcaseProps = {
  mode?: StageMode
  /** Off for the silent loop on the landing page, so the track is never even fetched. */
  music?: boolean
}

export function PlanarShowcase({ mode = "light", music = true }: PlanarShowcaseProps) {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()

  return (
    <StageModeContext.Provider value={mode}>
      <AbsoluteFill className={`${mode} bg-background`}>
        {/* Beat-locked cinematic Liquid DnB soundtrack (`npm run music`). */}
        {music ? (
          <Audio
            name="Soundtrack"
            src={staticFile("video/planar-theme.mp3")}
            volume={interpolate(
              frame,
              [0, 15, durationInFrames - 42, durationInFrames],
              [0, 0.52, 0.52, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )}
          />
        ) : null}

        <TransitionSeries>
          {SHOWCASE_SCENES.map(({ id, name, durationInFrames: dur, transition, component: Scene }, i) => (
            <Fragment key={id}>
              {i > 0 ? renderTransition(transition) : null}
              <TransitionSeries.Sequence name={name} durationInFrames={dur}>
                <Scene />
              </TransitionSeries.Sequence>
            </Fragment>
          ))}
        </TransitionSeries>
      </AbsoluteFill>
    </StageModeContext.Provider>
  )
}
