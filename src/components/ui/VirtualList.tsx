"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type VirtualListHandle = {
  /** Scroll the list so that `index` is visible at the requested alignment. */
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void
  /** Scroll directly to a pixel offset from the top. */
  scrollToOffset: (offset: number) => void
  /** Access the underlying scrollable container element. */
  getScrollElement: () => HTMLDivElement | null
}

type VirtualListProps<T> = {
  /** Full array of items (supports thousands of rows). */
  items: readonly T[]
  /** Fixed height of each row in pixels. */
  itemHeight: number
  /** Viewport height of the scroll container in pixels. */
  height: number
  /** Number of extra rows rendered above and below the viewport. */
  overscan?: number
  /** Render function for each visible item. */
  renderItem: (item: T, index: number) => React.ReactNode
  /** Optional stable key extractor; defaults to item index. */
  getItemKey?: (item: T, index: number) => React.Key
  /** Controlled scroll offset in pixels. */
  scrollTop?: number
  /** Callback fired on scroll with the current offset and rendered index range. */
  onScrollChange?: (
    scrollTop: number,
    visibleRange: { startIndex: number; endIndex: number }
  ) => void
  /** Rendered when `items` is empty. */
  emptyState?: React.ReactNode
  /** Accessible label for the list region. */
  "aria-label"?: string
  /** Optional imperative handle ref for `scrollToIndex`. */
  ref?: React.Ref<VirtualListHandle>
  className?: string
  listClassName?: string
}

/**
 * High-performance virtualized scroll list that renders only the visible
 * window of rows (plus overscan) from large datasets.
 */
function VirtualList<T>({
  items,
  itemHeight,
  height,
  overscan = 5,
  renderItem,
  getItemKey,
  scrollTop: controlledScrollTop,
  onScrollChange,
  emptyState = "No items",
  "aria-label": ariaLabel,
  ref,
  className,
  listClassName,
}: VirtualListProps<T>) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [internalScrollTop, setInternalScrollTop] = React.useState(0)

  const scrollOffset = controlledScrollTop ?? internalScrollTop
  const totalHeight = items.length * itemHeight

  React.useEffect(() => {
    if (
      controlledScrollTop !== undefined &&
      containerRef.current &&
      Math.abs(containerRef.current.scrollTop - controlledScrollTop) > 1
    ) {
      containerRef.current.scrollTop = controlledScrollTop
    }
  }, [controlledScrollTop])

  const computeRange = React.useCallback(
    (offset: number) => {
      if (items.length === 0) return { startIndex: 0, endIndex: -1 }
      const rawStart = Math.floor(offset / itemHeight)
      const visibleCount = Math.ceil(height / itemHeight)
      const startIndex = Math.max(0, rawStart - overscan)
      const endIndex = Math.min(items.length - 1, rawStart + visibleCount + overscan)
      return { startIndex, endIndex }
    },
    [items.length, itemHeight, height, overscan]
  )

  const { startIndex, endIndex } = React.useMemo(
    () => computeRange(scrollOffset),
    [computeRange, scrollOffset]
  )

  React.useImperativeHandle(
    ref,
    () => ({
      scrollToIndex(index, align = "start") {
        const el = containerRef.current
        if (!el || items.length === 0) return
        const clamped = Math.max(0, Math.min(items.length - 1, index))
        const itemTop = clamped * itemHeight
        let target = itemTop
        if (align === "center") {
          target = itemTop - height / 2 + itemHeight / 2
        } else if (align === "end") {
          target = itemTop - height + itemHeight
        }
        const maxScroll = Math.max(0, totalHeight - height)
        const nextOffset = Math.max(0, Math.min(maxScroll, target))
        el.scrollTop = nextOffset
        if (controlledScrollTop === undefined) setInternalScrollTop(nextOffset)
        onScrollChange?.(nextOffset, computeRange(nextOffset))
      },
      scrollToOffset(offset) {
        const el = containerRef.current
        if (!el) return
        const maxScroll = Math.max(0, totalHeight - height)
        const nextOffset = Math.max(0, Math.min(maxScroll, offset))
        el.scrollTop = nextOffset
        if (controlledScrollTop === undefined) setInternalScrollTop(nextOffset)
        onScrollChange?.(nextOffset, computeRange(nextOffset))
      },
      getScrollElement() {
        return containerRef.current
      },
    }),
    [
      items.length,
      itemHeight,
      height,
      totalHeight,
      controlledScrollTop,
      onScrollChange,
      computeRange,
    ]
  )

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const nextTop = event.currentTarget.scrollTop
    if (controlledScrollTop === undefined) setInternalScrollTop(nextTop)
    onScrollChange?.(nextTop, computeRange(nextTop))
  }

  if (items.length === 0) {
    return (
      <div
        data-slot="virtual-list"
        className={cn(
          "flex w-full items-center justify-center rounded-2xl border border-border bg-card text-xs text-muted-foreground",
          className
        )}
        style={{ height }}
      >
        {emptyState}
      </div>
    )
  }

  const visibleSlice: React.ReactNode[] = []
  for (let i = startIndex; i <= endIndex; i++) {
    const item = items[i]
    visibleSlice.push(
      <div
        key={getItemKey ? getItemKey(item, i) : i}
        data-slot="virtual-list-item"
        role="listitem"
        aria-setsize={items.length}
        aria-posinset={i + 1}
        className="w-full"
        style={{ height: itemHeight }}
      >
        {renderItem(item, i)}
      </div>
    )
  }

  const offsetY = startIndex * itemHeight

  return (
    <div
      ref={containerRef}
      data-slot="virtual-list"
      onScroll={handleScroll}
      tabIndex={0}
      aria-label={ariaLabel}
      className={cn(
        "relative w-full overflow-y-auto rounded-2xl border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      style={{ height }}
    >
      <div
        role="list"
        aria-label={ariaLabel}
        className={cn("relative w-full", listClassName)}
        style={{ height: totalHeight }}
      >
        <div
          className="absolute top-0 right-0 left-0 will-change-transform"
          style={{ transform: `translateY(${offsetY}px)` }}
        >
          {visibleSlice}
        </div>
      </div>
    </div>
  )
}

export { VirtualList }
export type { VirtualListProps, VirtualListHandle }
