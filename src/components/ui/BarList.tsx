"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type BarListColor = "primary" | "jade" | "orange" | "crimson" | "indigo" | "cyan"
type BarListSortOrder = "descending" | "ascending" | "none"

type BarListItem = {
  /** Stable identifier; falls back to stringified name or index. */
  key?: string
  /** Label rendered inside the bar row. */
  name: React.ReactNode
  /** Numeric magnitude that determines the bar width. */
  value: number
  /** Optional link URL; turns the label into an anchor. */
  href?: string
  /** Optional anchor target (e.g. "_blank"). */
  target?: string
  /** Optional leading icon. */
  icon?: React.ReactNode
  /** Optional per-item hue override. */
  color?: BarListColor
  /** Optional secondary annotation beside the label. */
  meta?: React.ReactNode
}

type BarListProps = {
  /** Ranked entries to display. */
  data: BarListItem[]
  /** Default hue for bars. */
  color?: BarListColor
  /** Sort direction applied before rendering. */
  sortOrder?: BarListSortOrder
  /** Custom formatter for the right-aligned value. */
  valueFormatter?: (value: number) => React.ReactNode
  /** Explicit maximum value for computing bar percentages. */
  max?: number
  /** Animate bar width transitions. */
  showAnimation?: boolean
  /** Optional click handler for interactive rows. */
  onItemClick?: (item: BarListItem, index: number) => void
  /** Message rendered when data is empty. */
  emptyLabel?: React.ReactNode
  className?: string
}

const barTones: Record<BarListColor, { fill: string; accent: string }> = {
  primary: {
    fill: "bg-primary/14 group-hover/bar:bg-primary/22",
    accent: "bg-primary",
  },
  jade: {
    fill: "bg-jade-wash group-hover/bar:bg-jade-wash-hover",
    accent: "bg-jade-solid",
  },
  orange: {
    fill: "bg-orange-wash group-hover/bar:bg-orange-wash-hover",
    accent: "bg-orange-solid",
  },
  crimson: {
    fill: "bg-crimson-wash group-hover/bar:bg-crimson-wash-hover",
    accent: "bg-crimson-solid",
  },
  indigo: {
    fill: "bg-indigo-wash group-hover/bar:bg-indigo-wash-hover",
    accent: "bg-indigo-solid",
  },
  cyan: {
    fill: "bg-cyan-wash group-hover/bar:bg-cyan-wash-hover",
    accent: "bg-cyan-solid",
  },
}

/**
 * Proportional horizontal bar ranking list for analytics breakdowns,
 * top pages, referrers, and category distributions.
 */
function BarList({
  data,
  color = "primary",
  sortOrder = "descending",
  valueFormatter = (v) => v.toLocaleString(),
  max: maxProp,
  showAnimation = true,
  onItemClick,
  emptyLabel = "No data available",
  className,
}: BarListProps) {
  const sorted = React.useMemo(() => {
    if (sortOrder === "none") return data
    return [...data].sort((a, b) =>
      sortOrder === "descending" ? b.value - a.value : a.value - b.value
    )
  }, [data, sortOrder])

  const maxVal = React.useMemo(() => {
    if (maxProp !== undefined) return Math.max(0, maxProp)
    return sorted.reduce((acc, item) => Math.max(acc, item.value), 0)
  }, [sorted, maxProp])

  if (sorted.length === 0) {
    return (
      <div
        data-slot="bar-list"
        className={cn(
          "flex items-center justify-center rounded-xl border border-dashed border-border px-4 py-6 text-xs text-muted-foreground",
          className
        )}
      >
        {emptyLabel}
      </div>
    )
  }

  return (
    <ul
      data-slot="bar-list"
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      {sorted.map((item, idx) => {
        const ratio = maxVal > 0 ? Math.max(0, Math.min(1, item.value / maxVal)) : 0
        const widthPct = item.value > 0 ? Math.max(2, ratio * 100) : 0
        const tone = barTones[item.color ?? color]
        const itemKey = item.key ?? (typeof item.name === "string" ? item.name : String(idx))
        const isClickable = Boolean(onItemClick && !item.href)

        const labelNode = item.href ? (
          <a
            data-slot="bar-list-link"
            href={item.href}
            target={item.target}
            rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
            className="inline-flex min-w-0 items-center gap-1 text-foreground underline-offset-4 hover:underline"
          >
            <span className="truncate">{item.name}</span>
            <ArrowUpRightIcon className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/bar:opacity-100" />
          </a>
        ) : (
          <span className="truncate text-foreground">{item.name}</span>
        )

        return (
          <li
            key={itemKey}
            data-slot="bar-list-item"
            className={cn(
              "group/bar relative flex min-h-8 items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs",
              isClickable &&
                "cursor-pointer focus-within:ring-2 focus-within:ring-ring/50"
            )}
            onClick={isClickable ? () => onItemClick?.(item, idx) : undefined}
            onKeyDown={
              isClickable
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      onItemClick?.(item, idx)
                    }
                  }
                : undefined
            }
            tabIndex={isClickable ? 0 : undefined}
            role={isClickable ? "button" : undefined}
          >
            <div
              aria-hidden
              data-slot="bar-list-fill"
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 rounded-lg",
                tone.fill,
                showAnimation &&
                  "transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none"
              )}
              style={{ width: `${widthPct}%` }}
            >
              {widthPct > 0 ? (
                <span
                  className={cn(
                    "absolute inset-y-1.5 left-0 w-0.5 rounded-full opacity-70",
                    tone.accent
                  )}
                />
              ) : null}
            </div>

            <div className="relative z-10 flex min-w-0 items-center gap-2">
              {item.icon ? (
                <span
                  data-slot="bar-list-icon"
                  className="flex shrink-0 items-center text-muted-foreground [&>svg]:size-3.5"
                >
                  {item.icon}
                </span>
              ) : null}
              {labelNode}
              {item.meta ? (
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {item.meta}
                </span>
              ) : null}
            </div>

            <span
              data-slot="bar-list-value"
              className="relative z-10 shrink-0 font-medium text-foreground tabular-nums"
            >
              {valueFormatter(item.value)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export { BarList }
export type { BarListItem, BarListColor, BarListSortOrder, BarListProps }
