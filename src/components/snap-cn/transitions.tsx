"use client"

import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions"
import { AbsoluteFill, interpolate } from "remotion"

type EmptyProps = Record<string, never>

type DriftProps = {
  direction: "left" | "right" | "up"
}

/**
 * Silky optical blur + crossfade dissolve: gentle scale settle with soft
 * gaussian defocus so every cut breathes like a lens focus pull.
 */
function SoftBlurDissolvePresentation({
  children,
  presentationDirection,
  presentationProgress,
}: TransitionPresentationComponentProps<EmptyProps>) {
  const isEntering = presentationDirection === "entering"

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.85, 1], [0, 1, 1])
    : interpolate(presentationProgress, [0, 0.85, 1], [1, 0, 0])

  const scale = isEntering
    ? interpolate(presentationProgress, [0, 1], [0.96, 1])
    : interpolate(presentationProgress, [0, 1], [1, 1.04])

  const blur = isEntering
    ? interpolate(presentationProgress, [0, 0.85, 1], [14, 0, 0])
    : interpolate(presentationProgress, [0, 1], [0, 14])

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
        willChange: "transform, opacity, filter",
      }}
    >
      {children}
    </AbsoluteFill>
  )
}

export function softBlurDissolve(): TransitionPresentation<EmptyProps> {
  return {
    component: SoftBlurDissolvePresentation,
    props: {},
  }
}

/**
 * Smooth optical depth zoom: subtle Z-axis push through the lens paired with
 * soft defocus and velvety opacity dissolve.
 */
function DepthZoomPresentation({
  children,
  presentationDirection,
  presentationProgress,
}: TransitionPresentationComponentProps<EmptyProps>) {
  const isEntering = presentationDirection === "entering"

  const scale = isEntering
    ? interpolate(presentationProgress, [0, 1], [0.93, 1])
    : interpolate(presentationProgress, [0, 1], [1, 1.08])

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.8, 1], [0, 1, 1])
    : interpolate(presentationProgress, [0, 0.75, 1], [1, 0.1, 0])

  const blur = isEntering
    ? interpolate(presentationProgress, [0, 0.85, 1], [12, 0, 0])
    : interpolate(presentationProgress, [0, 1], [0, 12])

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
        willChange: "transform, opacity, filter",
      }}
    >
      {children}
    </AbsoluteFill>
  )
}

export function depthZoom(): TransitionPresentation<EmptyProps> {
  return {
    component: DepthZoomPresentation,
    props: {},
  }
}

/**
 * Smooth directional drift with optical blur & dissolve: no hard edges, just a
 * fluid glide from the chosen direction into sharp focus.
 */
function SmoothDriftPresentation({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}: TransitionPresentationComponentProps<DriftProps>) {
  const isEntering = presentationDirection === "entering"
  const { direction } = passedProps

  const dist = 48
  const shift = isEntering
    ? interpolate(presentationProgress, [0, 1], [dist, 0])
    : interpolate(presentationProgress, [0, 1], [0, -dist * 0.7])

  const translate =
    direction === "up"
      ? `translateY(${shift}px)`
      : direction === "right"
        ? `translateX(${-shift}px)`
        : `translateX(${shift}px)`

  const scale = isEntering
    ? interpolate(presentationProgress, [0, 1], [0.97, 1])
    : interpolate(presentationProgress, [0, 1], [1, 0.97])

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.85, 1], [0, 1, 1])
    : interpolate(presentationProgress, [0, 0.8, 1], [1, 0, 0])

  const blur = isEntering
    ? interpolate(presentationProgress, [0, 0.85, 1], [10, 0, 0])
    : interpolate(presentationProgress, [0, 1], [0, 10])

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `${translate} scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
        willChange: "transform, opacity, filter",
      }}
    >
      {children}
    </AbsoluteFill>
  )
}

export function smoothDrift(
  direction: DriftProps["direction"] = "left"
): TransitionPresentation<DriftProps> {
  return {
    component: SmoothDriftPresentation,
    props: { direction },
  }
}
