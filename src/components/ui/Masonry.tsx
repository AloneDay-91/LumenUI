"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type MasonryColumns =
  | number
  | {
      base?: number
      sm?: number
      md?: number
      lg?: number
      xl?: number
    }

export type MasonryProps = React.ComponentProps<"div"> & {
  columns?: MasonryColumns
  gap?: number
}

function resolveColumns(columns: MasonryColumns, width: number): number {
  if (typeof columns === "number") {
    return Math.max(1, Math.floor(columns))
  }
  const base = columns.base ?? 1
  const sm = columns.sm ?? base
  const md = columns.md ?? sm
  const lg = columns.lg ?? md
  const xl = columns.xl ?? lg

  if (width >= 1280) return Math.max(1, Math.floor(xl))
  if (width >= 1024) return Math.max(1, Math.floor(lg))
  if (width >= 768) return Math.max(1, Math.floor(md))
  if (width >= 640) return Math.max(1, Math.floor(sm))
  return Math.max(1, Math.floor(base))
}

function subscribeResize(callback: () => void) {
  window.addEventListener("resize", callback)
  return () => window.removeEventListener("resize", callback)
}

function getViewportWidth() {
  return window.innerWidth
}

function getServerViewportWidth() {
  return 0
}

function Masonry({
  columns = { base: 1, sm: 2, md: 3 },
  gap = 16,
  className,
  style,
  children,
  ...props
}: MasonryProps) {
  const viewportWidth = React.useSyncExternalStore(
    subscribeResize,
    getViewportWidth,
    getServerViewportWidth
  )

  const columnCount = resolveColumns(columns, viewportWidth)

  const items = React.Children.toArray(children)
  const buckets = React.useMemo(() => {
    const cols: React.ReactNode[][] = Array.from({ length: columnCount }, () => [])
    items.forEach((child, index) => {
      cols[index % columnCount].push(child)
    })
    return cols
  }, [items, columnCount])

  return (
    <div
      data-slot="masonry"
      data-columns={columnCount}
      style={{ gap: `${gap}px`, ...style }}
      className={cn("flex w-full items-start", className)}
      {...props}
    >
      {buckets.map((bucket, colIndex) => (
        <div
          key={colIndex}
          data-slot="masonry-column"
          style={{ gap: `${gap}px` }}
          className="flex min-w-0 flex-1 flex-col"
        >
          {bucket}
        </div>
      ))}
    </div>
  )
}

export type MasonryItemProps = React.ComponentProps<"div">

function MasonryItem({ className, ...props }: MasonryItemProps) {
  return (
    <div
      data-slot="masonry-item"
      className={cn("w-full min-w-0", className)}
      {...props}
    />
  )
}

export { Masonry, MasonryItem }
