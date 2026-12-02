import { loadFont as loadInter } from "@remotion/google-fonts/Inter"
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight"
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono"
import type { ComponentType } from "react"
import { Composition, Folder } from "remotion"

import {
  LAUNCH_DURATION,
  LAUNCH_FPS,
  LAUNCH_HEIGHT,
  LAUNCH_SCENES,
  LAUNCH_SQUARE,
  LAUNCH_WIDTH,
  LaunchFilm,
  SHORT_DURATION,
} from "@/components/snap-cn/launch/launch-film"
import {
  PlanarShowcase,
  SHOWCASE_DURATION,
  SHOWCASE_FPS,
  SHOWCASE_HEIGHT,
  SHOWCASE_SCENES,
  SHOWCASE_WIDTH,
} from "@/components/snap-cn/planar-showcase"
import { StageModeContext, type StageMode } from "@/components/snap-cn/stage"

import "@/app/globals.css"

// On the site next/font sets these on <html>; here the Studio loads the same faces.
const inter = loadInter("normal", { weights: ["400", "500", "600"], subsets: ["latin"] })
const interTight = loadInterTight("normal", { weights: ["400", "500"], subsets: ["latin"] })
const jetbrains = loadJetBrains("normal", { weights: ["400", "500"], subsets: ["latin"] })
if (typeof document !== "undefined") {
  document.documentElement.style.setProperty("--font-inter", inter.fontFamily)
  document.documentElement.style.setProperty("--font-inter-tight", interTight.fontFamily)
  document.documentElement.style.setProperty("--font-logo", interTight.fontFamily)
  document.documentElement.style.setProperty("--font-jetbrains", jetbrains.fontFamily)
}

function inMode(Scene: ComponentType, mode: StageMode) {
  function Moded() {
    return (
      <StageModeContext.Provider value={mode}>
        <Scene />
      </StageModeContext.Provider>
    )
  }
  return Moded
}

const scenes = SHOWCASE_SCENES.map((scene) => ({ ...scene, component: inMode(scene.component, "light") }))
const launchScenes = LAUNCH_SCENES.map((scene) => ({ ...scene, component: inMode(scene.component, "light") }))

const video = { fps: SHOWCASE_FPS, width: SHOWCASE_WIDTH, height: SHOWCASE_HEIGHT }
const launchVideo = { fps: LAUNCH_FPS, width: LAUNCH_WIDTH, height: LAUNCH_HEIGHT }

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="PlanarShowcase"
        component={PlanarShowcase}
        durationInFrames={SHOWCASE_DURATION}
        defaultProps={{ mode: "light" as StageMode }}
        {...video}
      />
      <Composition
        id="PlanarShowcaseDark"
        component={PlanarShowcase}
        durationInFrames={SHOWCASE_DURATION}
        defaultProps={{ mode: "dark" as StageMode }}
        {...video}
      />
      <Composition
        id="PlanarLaunch"
        component={LaunchFilm}
        durationInFrames={LAUNCH_DURATION}
        defaultProps={{ mode: "light" as StageMode, music: true, cut: "launch" as const }}
        {...launchVideo}
      />
      <Composition
        id="PlanarLaunchDark"
        component={LaunchFilm}
        durationInFrames={LAUNCH_DURATION}
        defaultProps={{ mode: "dark" as StageMode, music: true, cut: "launch" as const }}
        {...launchVideo}
      />
      <Composition
        id="PlanarShowcaseShort"
        component={LaunchFilm}
        durationInFrames={SHORT_DURATION}
        defaultProps={{ mode: "light" as StageMode, music: true, cut: "short" as const }}
        {...launchVideo}
      />
      <Composition
        id="PlanarShowcaseSquare"
        component={LaunchFilm}
        durationInFrames={SHORT_DURATION}
        defaultProps={{ mode: "light" as StageMode, music: true, cut: "short" as const }}
        fps={LAUNCH_FPS}
        width={LAUNCH_SQUARE}
        height={LAUNCH_SQUARE}
      />
      <Folder name="Scenes">
        {scenes.map((scene) => (
          <Composition
            key={scene.id}
            id={scene.id}
            component={scene.component}
            durationInFrames={scene.durationInFrames}
            {...video}
          />
        ))}
      </Folder>
      <Folder name="Launch">
        {launchScenes.map((scene) => (
          <Composition
            key={scene.id}
            id={scene.id}
            component={scene.component}
            durationInFrames={scene.durationInFrames}
            {...launchVideo}
          />
        ))}
      </Folder>
    </>
  )
}
