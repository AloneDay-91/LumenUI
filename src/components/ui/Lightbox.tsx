"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  RotateCcwIcon,
  XIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react"

import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

export type LightboxMedia = {
  src: string
  alt: string
  caption?: string
  thumbnail?: string
}

export type LightboxProps = {
  items: LightboxMedia[]
  open: boolean
  onOpenChange: (open: boolean) => void
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  showThumbnails?: boolean
  loop?: boolean
  className?: string
}

const MIN_ZOOM = 0.5
const MAX_ZOOM = 3
const ZOOM_STEP = 0.5

const emptySubscribe = () => () => {}

function Lightbox(props: LightboxProps) {
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  if (!mounted || !props.open || props.items.length === 0) return null

  return createPortal(<LightboxOverlay {...props} />, document.body)
}

function LightboxOverlay({
  items,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
  showThumbnails = true,
  loop = true,
  className,
}: LightboxProps) {
  const [internalIndex, setInternalIndex] = React.useState(defaultIndex)
  const [zoom, setZoom] = React.useState(1)

  const currentIndex = Math.min(
    Math.max(0, index ?? internalIndex),
    Math.max(0, items.length - 1)
  )

  const setCurrentIndex = React.useCallback(
    (next: number) => {
      if (items.length === 0) return
      let resolved = next
      if (loop) {
        resolved = ((next % items.length) + items.length) % items.length
      } else {
        resolved = Math.min(Math.max(0, next), items.length - 1)
      }
      if (index === undefined) {
        setInternalIndex(resolved)
      }
      onIndexChange?.(resolved)
      setZoom(1)
    },
    [index, items.length, loop, onIndexChange]
  )

  const canPrev = items.length > 1 && (loop || currentIndex > 0)
  const canNext = items.length > 1 && (loop || currentIndex < items.length - 1)

  const zoomIn = React.useCallback(
    () => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2)))),
    []
  )
  const zoomOut = React.useCallback(
    () => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2)))),
    []
  )
  const resetZoom = React.useCallback(() => setZoom(1), [])

  React.useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onOpenChange(false)
      } else if (event.key === "ArrowLeft" && canPrev) {
        event.preventDefault()
        setCurrentIndex(currentIndex - 1)
      } else if (event.key === "ArrowRight" && canNext) {
        event.preventDefault()
        setCurrentIndex(currentIndex + 1)
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault()
        zoomIn()
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault()
        zoomOut()
      } else if (event.key === "0") {
        event.preventDefault()
        resetZoom()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [
    onOpenChange,
    canPrev,
    canNext,
    currentIndex,
    setCurrentIndex,
    zoomIn,
    zoomOut,
    resetZoom,
  ])

  const active = items[currentIndex]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={active.caption ?? active.alt}
      data-slot="lightbox"
      className={cn(
        "fixed inset-0 z-50 flex flex-col bg-background/95 text-foreground backdrop-blur-md",
        className
      )}
    >
      <header
        data-slot="lightbox-header"
        className="flex items-center justify-between gap-4 border-b border-border bg-card/80 px-4 py-2.5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {currentIndex + 1} / {items.length}
          </span>
          <p className="truncate text-sm font-medium text-foreground">
            {active.caption ?? active.alt}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
          >
            <ZoomOutIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetZoom}
            aria-label="Reset zoom"
            className="min-w-14 tabular-nums"
          >
            {Math.round(zoom * 100)}%
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
          >
            <ZoomInIcon />
          </Button>
          {zoom !== 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={resetZoom}
              aria-label="Reset zoom to 100%"
            >
              <RotateCcwIcon />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onOpenChange(false)}
            aria-label="Close lightbox"
            className="ml-1"
          >
            <XIcon />
          </Button>
        </div>
      </header>

      <div
        data-slot="lightbox-stage"
        onClick={(e) => {
          if (e.target === e.currentTarget) onOpenChange(false)
        }}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-6 sm:p-10"
      >
        {canPrev ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setCurrentIndex(currentIndex - 1)}
            aria-label="Previous image"
            className="absolute left-4 z-10 bg-card/85 backdrop-blur-sm"
          >
            <ChevronLeftIcon />
          </Button>
        ) : null}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active.src}
          alt={active.alt}
          onDoubleClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
          style={{ transform: `scale(${zoom})` }}
          className="max-h-full max-w-full cursor-zoom-in rounded-xl object-contain shadow-2xl transition-transform duration-150 ease-out select-none"
        />

        {canNext ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setCurrentIndex(currentIndex + 1)}
            aria-label="Next image"
            className="absolute right-4 z-10 bg-card/85 backdrop-blur-sm"
          >
            <ChevronRightIcon />
          </Button>
        ) : null}
      </div>

      {showThumbnails && items.length > 1 ? (
        <div
          data-slot="lightbox-thumbnails"
          className="flex items-center justify-center gap-2 overflow-x-auto border-t border-border bg-card/80 px-4 py-3"
        >
          {items.map((item, idx) => {
            const isCurrent = idx === currentIndex
            return (
              <button
                key={`${item.src}-${idx}`}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`View image ${idx + 1}: ${item.alt}`}
                aria-current={isCurrent ? "true" : undefined}
                className={cn(
                  "relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isCurrent
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "opacity-60 hover:opacity-100"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail ?? item.src}
                  alt={item.alt}
                  className="size-full object-cover"
                />
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export { Lightbox }
