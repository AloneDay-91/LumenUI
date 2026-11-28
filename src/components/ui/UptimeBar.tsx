"use client"

import * as React from "react"
import { format } from "date-fns"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip"
import { cn } from "@/lib/utils"

type UptimeStatus =
  | "operational"
  | "degraded"
  | "outage"
  | "maintenance"
  | "unknown"

type UptimeDay = {
  /** Calendar date for this bucket. */
  date: string | Date
  /** Service health status for the day. */
  status: UptimeStatus
  /** Optional exact uptime percentage for the day (0-100). */
  uptime?: number
  /** Optional incident or maintenance note shown in the tooltip. */
  note?: string
  /** Optional downtime duration string (e.g. "12m downtime"). */
  duration?: string
}

type UptimeBarProps = {
  /** Ordered daily status history (typically 30, 60, or 90 entries). */
  days: UptimeDay[]
  /** Service or endpoint title shown in the header. */
  title?: React.ReactNode
  /** Show the header with title, current status, and computed uptime percentage. */
  showHeader?: boolean
  /** Show the footer with start/end date labels. */
  showFooter?: boolean
  /** Show a compact status legend in the footer. */
  showLegend?: boolean
  /** Height of each day bar in pixels. */
  height?: number
  /** Custom date formatter for tooltips and footer bounds. */
  formatDate?: (date: string | Date) => string
  className?: string
}

const statusMeta: Record<
  UptimeStatus,
  { label: string; bar: string; dot: string; text: string; weight: number | null }
> = {
  operational: {
    label: "Operational",
    bar: "bg-jade-solid/85 hover:bg-jade-solid",
    dot: "bg-jade-solid",
    text: "text-jade-ink",
    weight: 100,
  },
  degraded: {
    label: "Degraded performance",
    bar: "bg-orange-solid/85 hover:bg-orange-solid",
    dot: "bg-orange-solid",
    text: "text-orange-ink",
    weight: 95,
  },
  outage: {
    label: "Major outage",
    bar: "bg-crimson-solid/90 hover:bg-crimson-solid",
    dot: "bg-crimson-solid",
    text: "text-crimson-ink",
    weight: 0,
  },
  maintenance: {
    label: "Scheduled maintenance",
    bar: "bg-indigo-solid/85 hover:bg-indigo-solid",
    dot: "bg-indigo-solid",
    text: "text-indigo-ink",
    weight: 100,
  },
  unknown: {
    label: "No data",
    bar: "bg-muted hover:bg-muted-foreground/30",
    dot: "bg-muted-foreground/50",
    text: "text-muted-foreground",
    weight: null,
  },
}

function defaultFormatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return String(value)
  return format(d, "MMM d, yyyy")
}

/**
 * 30/60/90-day service status history bar with hover tooltip details
 * and a computed uptime percentage header.
 */
function UptimeBar({
  days,
  title,
  showHeader = true,
  showFooter = true,
  showLegend = false,
  height = 32,
  formatDate = defaultFormatDate,
  className,
}: UptimeBarProps) {
  const { uptimePercent, latestStatus } = React.useMemo(() => {
    let sum = 0
    let count = 0
    for (const day of days) {
      if (typeof day.uptime === "number") {
        sum += Math.max(0, Math.min(100, day.uptime))
        count++
      } else {
        const w = statusMeta[day.status].weight
        if (w !== null) {
          sum += w
          count++
        }
      }
    }
    const pct = count > 0 ? sum / count : 100
    const latest = days.length > 0 ? days[days.length - 1].status : "unknown"
    return { uptimePercent: pct, latestStatus: latest }
  }, [days])

  const formattedPct =
    uptimePercent === 100
      ? "100%"
      : `${uptimePercent.toFixed(2).replace(/\.00$/, "")}%`

  const latestMeta = statusMeta[latestStatus]
  const startLabel = days.length > 0 ? formatDate(days[0].date) : ""
  const endLabel = days.length > 0 ? formatDate(days[days.length - 1].date) : ""

  return (
    <div
      data-slot="uptime-bar"
      className={cn("flex w-full flex-col gap-2", className)}
    >
      {showHeader ? (
        <div
          data-slot="uptime-bar-header"
          className="flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn("size-2 shrink-0 rounded-full", latestMeta.dot)}
            />
            {title ? (
              <span className="font-medium text-foreground">{title}</span>
            ) : (
              <span className={cn("font-medium", latestMeta.text)}>
                {latestMeta.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground tabular-nums">
            <span className="font-medium text-foreground">{formattedPct} uptime</span>
            {title ? (
              <span className={cn("text-[11px]", latestMeta.text)}>
                {latestMeta.label}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      <TooltipProvider delay={60}>
        <div
          data-slot="uptime-bar-track"
          role="list"
          aria-label={
            typeof title === "string"
              ? `${title}: ${formattedPct} uptime over ${days.length} days`
              : `${formattedPct} uptime over ${days.length} days`
          }
          className="flex w-full items-stretch gap-[2px]"
          style={{ height }}
        >
          {days.map((day, idx) => {
            const meta = statusMeta[day.status]
            const dateStr = formatDate(day.date)
            const key = `${dateStr}-${idx}`

            return (
              <Tooltip key={key}>
                <TooltipTrigger
                  role="listitem"
                  aria-label={`${dateStr}: ${meta.label}${day.note ? ` — ${day.note}` : ""}`}
                  className={cn(
                    "min-w-[3px] flex-1 rounded-[3px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                    meta.bar
                  )}
                />
                <TooltipContent side="top" sideOffset={8} className="space-y-1">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-popover-foreground">
                      {dateStr}
                    </span>
                    {typeof day.uptime === "number" ? (
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {day.uptime.toFixed(2)}%
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={cn("size-1.5 shrink-0 rounded-full", meta.dot)} />
                    <span className="text-popover-foreground">{meta.label}</span>
                    {day.duration ? (
                      <span className="text-muted-foreground">· {day.duration}</span>
                    ) : null}
                  </div>
                  {day.note ? (
                    <p
                      data-slot="uptime-bar-note"
                      className="max-w-[220px] text-[11px] leading-snug text-muted-foreground"
                    >
                      {day.note}
                    </p>
                  ) : null}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </TooltipProvider>

      {showFooter ? (
        <div
          data-slot="uptime-bar-footer"
          className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground"
        >
          <span>{days.length > 0 ? `${days.length} days ago (${startLabel})` : ""}</span>
          {showLegend ? (
            <div className="flex flex-wrap items-center gap-3">
              {(["operational", "degraded", "outage", "maintenance"] as const).map(
                (st) => (
                  <span key={st} className="inline-flex items-center gap-1">
                    <span
                      className={cn("size-1.5 rounded-full", statusMeta[st].dot)}
                    />
                    <span className="capitalize">{st}</span>
                  </span>
                )
              )}
            </div>
          ) : (
            <div className="h-px flex-1 bg-border/70" aria-hidden />
          )}
          <span>{endLabel ? `Today (${endLabel})` : ""}</span>
        </div>
      ) : null}
    </div>
  )
}

export { UptimeBar }
export type { UptimeDay, UptimeStatus, UptimeBarProps }
