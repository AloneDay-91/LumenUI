"use client"

import { linearTiming, TransitionSeries } from "@remotion/transitions"
import { Audio } from "@remotion/media"
import { Fragment, type ComponentType } from "react"
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion"

import { StageModeContext, type StageMode } from "../stage"
import { LaunchCutProvider } from "./cut"
import { depthZoom, smoothDrift, softBlurDissolve } from "../transitions"
import { LaunchCli } from "./cli"
import { LaunchHook } from "./hook"
import { LaunchMcp } from "./mcp"
import { LaunchMosaic } from "./mosaic"
import { LaunchOffer } from "./offer"
import { LaunchPro } from "./pro-blocks"

export const LAUNCH_FPS = 30
export const LAUNCH_WIDTH = 1920
export const LAUNCH_HEIGHT = 1080
export const LAUNCH_SQUARE = 1080

/** Same grid as the 49s film: 1 bar = 42 frames = 1.4s, transition = 21 frames. */
export const LAUNCH_BAR_FRAMES = 42
const LAUNCH_TRANSITION = 21

/** 15s cut overlaps by half a second so the four shots still sum to 450 frames. */
const SHORT_TRANSITION = 15

type TransitionKind = "blur-dissolve" | "depth-zoom" | "drift-up"

type SceneDef = {
  id: string
  name: string
  /** Net frames this shot contributes after the overlap is removed. */
  frames: number
  transition?: TransitionKind
  component: ComponentType
}

const LAUNCH_DEFS: readonly SceneDef[] = [
  { id: "launch-hook", name: "Hook", frames: 3 * LAUNCH_BAR_FRAMES, component: LaunchHook },
  { id: "launch-mosaic", name: "Components", frames: 4 * LAUNCH_BAR_FRAMES, transition: "depth-zoom", component: LaunchMosaic },
  { id: "launch-cli", name: "One command", frames: 4 * LAUNCH_BAR_FRAMES, transition: "drift-up", component: LaunchCli },
  { id: "launch-mcp", name: "MCP", frames: 4 * LAUNCH_BAR_FRAMES, transition: "blur-dissolve", component: LaunchMcp },
  { id: "launch-pro", name: "Pro blocks", frames: 6 * LAUNCH_BAR_FRAMES, transition: "depth-zoom", component: LaunchPro },
  { id: "launch-offer", name: "Offer", frames: 5 * LAUNCH_BAR_FRAMES, transition: "blur-dissolve", component: LaunchOffer },
]

const SHORT_DEFS: readonly SceneDef[] = [
  { id: "launch-hook", name: "Hook", frames: 120, component: LaunchHook },
  { id: "launch-mosaic", name: "Components", frames: 150, transition: "depth-zoom", component: LaunchMosaic },
  { id: "launch-cli", name: "One command", frames: 120, transition: "drift-up", component: LaunchCli },
  { id: "launch-offer", name: "Lockup", frames: 60, transition: "blur-dissolve", component: LaunchOffer },
]

function withOverlap(scenes: readonly SceneDef[], transition: number) {
  return scenes.map((scene, i) => ({
    ...scene,
    durationInFrames: scene.frames + (i < scenes.length - 1 ? transition : 0),
  }))
}

export const LAUNCH_SCENES = withOverlap(LAUNCH_DEFS, LAUNCH_TRANSITION)
export const SHORT_SCENES = withOverlap(SHORT_DEFS, SHORT_TRANSITION)

function netDuration(scenes: readonly { durationInFrames: number }[], transition: number) {
  return scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0) - transition * (scenes.length - 1)
}

/** 26 bars = 36.4s. The 49s film is 35 bars and is left untouched. */
export const LAUNCH_DURATION = netDuration(LAUNCH_SCENES, LAUNCH_TRANSITION)
/** Exact 15.0s: hook 4s, mosaic 5s, CLI 4s, lockup 2s. */
export const SHORT_DURATION = netDuration(SHORT_SCENES, SHORT_TRANSITION)

function renderTransition(kind: TransitionKind, frames: number) {
  const timing = linearTiming({
    durationInFrames: frames,
    easing: Easing.bezier(0.25, 1, 0.5, 1),
  })
  switch (kind) {
    case "depth-zoom":
      return <TransitionSeries.Transition presentation={depthZoom()} timing={timing} />
    case "drift-up":
      return <TransitionSeries.Transition presentation={smoothDrift("up")} timing={timing} />
    case "blur-dissolve":
      return <TransitionSeries.Transition presentation={softBlurDissolve()} timing={timing} />
    default: {
      const exhaustive: never = kind
      throw new Error(`Unknown transition: ${exhaustive}`)
    }
  }
}

export type LaunchFilmProps = {
  mode?: StageMode
  /** Off when a surface wants the silent picture. */
  music?: boolean
  cut?: "launch" | "short"
}

export function LaunchFilm({ mode = "light", music = true, cut = "launch" }: LaunchFilmProps) {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()
  const scenes = cut === "short" ? SHORT_SCENES : LAUNCH_SCENES
  const overlap = cut === "short" ? SHORT_TRANSITION : LAUNCH_TRANSITION
  const fadeIn = Math.round(0.5 * fps)
  const fadeOut = Math.min(LAUNCH_BAR_FRAMES, Math.round(durationInFrames * 0.12))

  return (
    <StageModeContext.Provider value={mode}>
      <AbsoluteFill className={`${mode} bg-background text-foreground`}>
        <LaunchCutProvider value={cut}>
        {music ? (
          <Audio
            name="Soundtrack"
            src={staticFile("video/planar-theme.mp3")}
            premountFor={fps}
            volume={interpolate(
              frame,
              [0, fadeIn, Math.max(fadeIn + 1, durationInFrames - fadeOut), durationInFrames],
              [0, 0.52, 0.52, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )}
          />
        ) : null}
        <TransitionSeries>
          {scenes.map(({ id, name, durationInFrames: dur, transition, component: Scene }, i) => (
            <Fragment key={id}>
              {i > 0 ? renderTransition(transition ?? "blur-dissolve", overlap) : null}
              <TransitionSeries.Sequence name={name} durationInFrames={dur}>
                <Scene />
              </TransitionSeries.Sequence>
            </Fragment>
          ))}
        </TransitionSeries>
        </LaunchCutProvider>
      </AbsoluteFill>
    </StageModeContext.Provider>
  )
}
