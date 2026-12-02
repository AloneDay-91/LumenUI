"use client"

import { useEffect, useMemo, useRef } from "react"
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion"

import { getShaderRenderer } from "@/lib/shader-renderer"
import {
  BUILTIN_SHADERS,
  getFallbackGradientStyle,
  type ShaderConfig,
} from "@/lib/shaders"

/** A site shader whose clock is the composition frame, so a render is deterministic. */
export function FrameShader({
  shaderId,
  className,
}: {
  shaderId: string
  className?: string
}) {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const config = useMemo(
    () => BUILTIN_SHADERS.find((shader) => shader.id === shaderId)?.config,
    [shaderId]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !config) return
    const handle = delayRender(`shader-${shaderId}-${frame}`)
    canvas.width = width
    canvas.height = height
    getShaderRenderer().renderToCanvas(canvas, config, frame / fps)
    continueRender(handle)
  }, [config, fps, frame, height, shaderId, width])

  return (
    <div className={className} style={{ position: "absolute", inset: 0, background: fallback(config) }}>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  )
}

function fallback(config: ShaderConfig | undefined): string {
  if (!config) return "#111"
  return getFallbackGradientStyle(config)
}
