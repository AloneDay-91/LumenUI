"use client"

import { BoxIcon, LayersIcon } from "lucide-react"

import { ShaderCanvas } from "@/components/shaders/ShaderCanvas"
import { Badge } from "@/components/ui/Badge"
import { BUILTIN_SHADERS, type ShaderConfig } from "@/lib/shaders"

const WHATS_NEW_SHADER: ShaderConfig =
  BUILTIN_SHADERS.find((shader) => shader.id === "dreamy-fabrica")?.config ?? {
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

export function DocsWhatsNewVisual({ version }: { version: string }) {
  return (
    <div
      aria-hidden
      inert
      className="relative flex h-36 items-end overflow-hidden border-b border-border pt-6 pl-5"
    >
      <ShaderCanvas
        config={WHATS_NEW_SHADER}
        maxDpr={1.5}
        maxFps={30}
        className="absolute inset-0"
      />
      {/* Mini PlanarUI workspace window anchored flush to the bottom-right edge. */}
      <div className="relative z-[1] -mb-1 flex h-full w-full overflow-hidden rounded-tl-xl border-t border-l border-border/80 bg-background/95 shadow-2xl backdrop-blur-md transition-transform duration-500 ease-out group-hover:-translate-y-0.5">
        <div className="flex w-32 shrink-0 flex-col gap-0.5 border-r border-border/70 p-2">
          <div className="flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 text-[10px] font-medium text-foreground">
            <LayersIcon className="size-2.5 shrink-0 text-muted-foreground" />
            <span className="truncate">Extended</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] text-muted-foreground">
            <BoxIcon className="size-2.5 shrink-0" />
            <span className="truncate">Primitives</span>
          </div>
          <span className="mt-1.5 px-2 text-[9px] font-medium text-muted-foreground/70">
            planarui/ui
          </span>
          <div className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] text-foreground/85">
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />
            <span className="truncate">Multi Select</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[10px] font-medium text-muted-foreground">
              Extended Library
            </span>
            <Badge
              color="indigo"
              className="h-4 shrink-0 px-1.5 font-mono text-[9px]"
            >
              v{version}
            </Badge>
          </div>
          <div className="flex-1 rounded-lg border border-border/70 bg-muted/40 p-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
            <div className="truncate text-foreground/90">npx planarui add</div>
            <div className="truncate">
              <span className="text-primary">multi-select</span> --vue
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
