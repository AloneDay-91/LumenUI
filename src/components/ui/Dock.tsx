"use client"

import * as React from "react"

import { Separator } from "@/components/ui/Separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip"
import { cn } from "@/lib/utils"

type DockOrientation = "horizontal" | "vertical"

type DockContextValue = {
  pointerPos: number | null
  orientation: DockOrientation
  magnification: number
  distance: number
  reducedMotion: boolean
}

const DockContext = React.createContext<DockContextValue>({
  pointerPos: null,
  orientation: "horizontal",
  magnification: 1.45,
  distance: 120,
  reducedMotion: false,
})

export type DockProps = React.ComponentProps<"div"> & {
  orientation?: DockOrientation
  magnification?: number
  distance?: number
}

function Dock({
  orientation = "horizontal",
  magnification = 1.45,
  distance = 120,
  className,
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}: DockProps) {
  const [pointerPos, setPointerPos] = React.useState<number | null>(null)
  const [reducedMotion, setReducedMotion] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!reducedMotion) {
      setPointerPos(orientation === "horizontal" ? event.clientX : event.clientY)
    }
    onMouseMove?.(event)
  }

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    setPointerPos(null)
    onMouseLeave?.(event)
  }

  const ctx = React.useMemo<DockContextValue>(
    () => ({
      pointerPos,
      orientation,
      magnification,
      distance,
      reducedMotion,
    }),
    [pointerPos, orientation, magnification, distance, reducedMotion]
  )

  return (
    <TooltipProvider delay={150}>
      <DockContext.Provider value={ctx}>
        <div
          role="toolbar"
          aria-orientation={orientation}
          data-slot="dock"
          data-orientation={orientation}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card/85 p-1.5 shadow-lg backdrop-blur-md",
            orientation === "horizontal" ? "flex-row items-end" : "flex-col items-center",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </DockContext.Provider>
    </TooltipProvider>
  )
}

export type DockItemProps = React.ComponentProps<"button"> & {
  label?: string
  active?: boolean
}

function DockItem({
  label,
  active = false,
  className,
  style,
  children,
  type = "button",
  ...props
}: DockItemProps) {
  const { pointerPos, orientation, magnification, distance, reducedMotion } =
    React.useContext(DockContext)
  const ref = React.useRef<HTMLButtonElement>(null)
  const [scale, setScale] = React.useState(1)

  React.useEffect(() => {
    if (reducedMotion || pointerPos === null || !ref.current) {
      setScale(1)
      return
    }
    const rect = ref.current.getBoundingClientRect()
    const center =
      orientation === "horizontal"
        ? rect.left + rect.width / 2
        : rect.top + rect.height / 2
    const delta = Math.abs(pointerPos - center)

    if (delta >= distance) {
      setScale(1)
      return
    }

    const ratio = Math.cos((delta / distance) * (Math.PI / 2))
    setScale(1 + (magnification - 1) * ratio)
  }, [pointerPos, orientation, magnification, distance, reducedMotion])

  const lift = (scale - 1) * 10
  const transform =
    scale === 1
      ? undefined
      : orientation === "horizontal"
        ? `translateY(${-lift.toFixed(2)}px) scale(${scale.toFixed(3)})`
        : `translateX(${lift.toFixed(2)}px) scale(${scale.toFixed(3)})`

  const button = (
    <button
      ref={ref}
      type={type}
      data-slot="dock-item"
      data-active={active ? "" : undefined}
      aria-label={props["aria-label"] ?? label}
      style={{
        transform,
        transformOrigin:
          orientation === "horizontal" ? "bottom center" : "left center",
        ...style,
      }}
      className={cn(
        "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-muted/60 text-foreground transition-[transform,background-color,color] duration-150 ease-out outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
        active && "bg-primary/12 text-primary hover:bg-primary/18",
        reducedMotion && "transition-colors",
        className
      )}
      {...props}
    >
      {children}
      {active ? (
        <span
          aria-hidden
          data-slot="dock-item-indicator"
          className={cn(
            "pointer-events-none absolute size-1 rounded-full bg-primary",
            orientation === "horizontal"
              ? "-bottom-1 left-1/2 -translate-x-1/2"
              : "top-1/2 -left-1 -translate-y-1/2"
          )}
        />
      ) : null}
    </button>
  )

  if (!label) return button

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent
        side={orientation === "horizontal" ? "top" : "right"}
        sideOffset={10}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export type DockSeparatorProps = Omit<
  React.ComponentProps<typeof Separator>,
  "orientation"
>

function DockSeparator({ className, ...props }: DockSeparatorProps) {
  const { orientation } = React.useContext(DockContext)
  const sepOrientation = orientation === "horizontal" ? "vertical" : "horizontal"

  return (
    <Separator
      data-slot="dock-separator"
      orientation={sepOrientation}
      className={cn(
        orientation === "horizontal" ? "mx-0.5 my-1 h-7" : "mx-1 my-0.5 w-7",
        className
      )}
      {...props}
    />
  )
}

export { Dock, DockItem, DockSeparator }
