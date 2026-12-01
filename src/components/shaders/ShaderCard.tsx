"use client"

import * as React from "react"
import { CopyPlus, Download, Trash2 } from "lucide-react"

import { ShaderCanvas } from "@/components/shaders/ShaderCanvas"
import { AspectRatio } from "@/components/ui/AspectRatio"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/Card"
import { Stack } from "@/components/ui/Stack"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/Tooltip"
import { SHADER_ENGINES, type ShaderItem } from "@/lib/shaders"

type ShaderCardProps = {
  shader: ShaderItem
  animateAll: boolean
  onOpen: (shader: ShaderItem) => void
  onRemix: (shader: ShaderItem) => void
  onDownload: (shader: ShaderItem) => void
  onDelete?: (shader: ShaderItem) => void
}

export function ShaderCard({
  shader,
  animateAll,
  onOpen,
  onRemix,
  onDownload,
  onDelete,
}: ShaderCardProps) {
  const [hovered, setHovered] = React.useState(false)

  const engineLabel =
    SHADER_ENGINES.find((e) => e.id === shader.config.engine)?.label ?? "GLSL"

  return (
    <Card
      size="sm"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group gap-0 py-0 transition-colors hover:border-foreground/20"
    >
      <CardContent className="px-0">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpen(shader)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              onOpen(shader)
            }
          }}
          aria-label={`Open ${shader.name} in Shader Studio`}
          className="relative cursor-pointer overflow-hidden border-b border-border outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <AspectRatio ratio={4 / 3}>
            <ShaderCanvas
              config={shader.config}
              active={animateAll || hovered}
              maxDpr={1.25}
              maxFps={hovered ? 45 : 24}
              className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          </AspectRatio>

          {shader.isCustom ? (
            <Badge
              variant="secondary"
              className="pointer-events-none absolute top-3 left-3"
            >
              Custom
            </Badge>
          ) : null}

          <Stack
            direction="row"
            gap="xs"
            className="absolute top-3 right-3 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="secondary"
                    size="icon-xs"
                    aria-label={`Remix ${shader.name}`}
                    onClick={() => onRemix(shader)}
                  >
                    <CopyPlus />
                  </Button>
                }
              />
              <TooltipContent>Remix</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="secondary"
                    size="icon-xs"
                    aria-label={`Download ${shader.name} as PNG`}
                    onClick={() => onDownload(shader)}
                  >
                    <Download />
                  </Button>
                }
              />
              <TooltipContent>Download PNG</TooltipContent>
            </Tooltip>

            {shader.isCustom && onDelete ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="destructive"
                      size="icon-xs"
                      aria-label={`Delete ${shader.name}`}
                      onClick={() => onDelete(shader)}
                    >
                      <Trash2 />
                    </Button>
                  }
                />
                <TooltipContent>Delete</TooltipContent>
              </Tooltip>
            ) : null}
          </Stack>
        </div>
      </CardContent>

      <CardFooter
        className="cursor-pointer justify-between gap-3 py-3"
        onClick={() => onOpen(shader)}
      >
        <Stack gap="none" className="min-w-0">
          <CardTitle className="truncate text-xs">{shader.name}</CardTitle>
          <CardDescription className="truncate font-mono text-[11px]">
            {engineLabel}
          </CardDescription>
        </Stack>

        <Stack
          direction="row"
          gap="none"
          align="center"
          className="shrink-0 -space-x-1"
          aria-label="Shader palette"
        >
          {shader.config.colors.map((color, idx) => (
            <span
              key={`${shader.id}-swatch-${idx}`}
              className="size-2.5 rounded-full ring-1 ring-card"
              style={{ backgroundColor: color }}
            />
          ))}
        </Stack>
      </CardFooter>
    </Card>
  )
}
