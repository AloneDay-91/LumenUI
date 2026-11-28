"use client"

import * as React from "react"
import { AlertCircleIcon, AlertTriangleIcon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"

export type UsageSegmentColor =
  | "primary"
  | "indigo"
  | "cyan"
  | "jade"
  | "orange"
  | "crimson"
  | "muted"

export interface UsageSegment {
  id: string
  label: string
  value: number
  color?: UsageSegmentColor
}

export interface UsageMeterProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  /** Resource title (e.g. "Workspace storage"). */
  title: React.ReactNode
  /** Optional subtitle or billing cycle hint. */
  description?: React.ReactNode
  /** Individual usage segments stacked inside the bar. */
  segments: UsageSegment[]
  /** Quota maximum. */
  limit: number
  /** Unit suffix appended by the default formatter (e.g. "GB"). */
  unit?: string
  /** Custom formatter for total, limit, and segment values. */
  formatValue?: (value: number) => string
  /** Ratio (0–1) or percentage (0–100) for warning state. Defaults to 0.8. */
  warningThreshold?: number
  /** Ratio (0–1) or percentage (0–100) for critical state. Defaults to 0.95. */
  criticalThreshold?: number
  /** Optional action slot rendered in the top-right (e.g. an Upgrade button). */
  action?: React.ReactNode
  /** Show the segment legend below the bar. Defaults to true. */
  showLegend?: boolean
  /** Bar thickness preset. */
  size?: "sm" | "default" | "lg"
}

const SEGMENT_COLORS: Record<UsageSegmentColor, string> = {
  primary: "bg-primary",
  indigo: "bg-indigo-solid",
  cyan: "bg-cyan-solid",
  jade: "bg-jade-solid",
  orange: "bg-orange-solid",
  crimson: "bg-crimson-solid",
  muted: "bg-muted-foreground/40",
}

const FALLBACK_PALETTE: UsageSegmentColor[] = [
  "indigo",
  "cyan",
  "jade",
  "orange",
  "crimson",
]

const BAR_HEIGHTS: Record<NonNullable<UsageMeterProps["size"]>, string> = {
  sm: "h-1.5",
  default: "h-2.5",
  lg: "h-3.5",
}

function normalizeThreshold(value: number): number {
  return value > 1 ? value / 100 : value
}

function defaultFormat(value: number, unit?: string): string {
  const formatted = Number.isInteger(value)
    ? value.toLocaleString()
    : value.toLocaleString(undefined, { maximumFractionDigits: 1 })
  return unit ? `${formatted} ${unit}` : formatted
}

function UsageMeter({
  title,
  description,
  segments,
  limit,
  unit,
  formatValue,
  warningThreshold = 0.8,
  criticalThreshold = 0.95,
  action,
  showLegend = true,
  size = "default",
  className,
  ...props
}: UsageMeterProps) {
  const format = React.useCallback(
    (v: number) => (formatValue ? formatValue(v) : defaultFormat(v, unit)),
    [formatValue, unit]
  )

  const total = React.useMemo(
    () => segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0),
    [segments]
  )

  const safeLimit = Math.max(0, limit)
  const ratio = safeLimit > 0 ? total / safeLimit : 0
  const percent = Math.round(ratio * 100)

  const warnAt = normalizeThreshold(warningThreshold)
  const critAt = normalizeThreshold(criticalThreshold)

  const state: "normal" | "warning" | "critical" =
    ratio >= critAt ? "critical" : ratio >= warnAt ? "warning" : "normal"

  const scaleDenominator = Math.max(safeLimit, total, 1)

  return (
    <div
      data-slot="usage-meter"
      data-state={state}
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground",
        state === "critical" && "border-crimson-line",
        state === "warning" && "border-orange-line",
        className
      )}
      {...props}
    >
      <div
        data-slot="usage-meter-header"
        className="flex flex-wrap items-start justify-between gap-2"
      >
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-foreground">{title}</span>
            {state === "warning" ? (
              <Badge color="orange">
                <AlertTriangleIcon aria-hidden />
                Near limit
              </Badge>
            ) : null}
            {state === "critical" ? (
              <Badge color="crimson">
                <AlertCircleIcon aria-hidden />
                {ratio > 1 ? "Over limit" : "Critical"}
              </Badge>
            ) : null}
          </div>
          {description ? (
            <span className="text-xs text-muted-foreground">{description}</span>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <div
        data-slot="usage-meter-readout"
        className="flex items-baseline justify-between gap-2 text-xs tabular-nums"
      >
        <div className="flex items-baseline gap-1">
          <span className="text-sm font-semibold text-foreground">
            {format(total)}
          </span>
          <span className="text-muted-foreground">of {format(safeLimit)}</span>
        </div>
        <span
          className={cn(
            "font-medium text-muted-foreground",
            state === "warning" && "text-orange-ink",
            state === "critical" && "text-crimson-ink"
          )}
        >
          {percent}%
        </span>
      </div>

      <div
        data-slot="usage-meter-bar"
        role="meter"
        aria-label={typeof title === "string" ? title : "Resource usage"}
        aria-valuenow={Math.round(total * 100) / 100}
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        aria-valuetext={`${format(total)} of ${format(safeLimit)} (${percent}%)`}
        className={cn(
          "flex w-full gap-0.5 overflow-hidden rounded-full bg-muted",
          BAR_HEIGHTS[size]
        )}
      >
        {segments.map((segment, index) => {
          const safeValue = Math.max(0, segment.value)
          if (safeValue === 0) return null
          const widthPct = (safeValue / scaleDenominator) * 100
          const colorKey =
            segment.color ?? FALLBACK_PALETTE[index % FALLBACK_PALETTE.length]

          return (
            <div
              key={segment.id}
              data-slot="usage-meter-segment"
              title={`${segment.label}: ${format(safeValue)}`}
              className={cn(
                "h-full transition-[width] duration-300 ease-out first:rounded-l-full last:rounded-r-full motion-reduce:transition-none",
                SEGMENT_COLORS[colorKey]
              )}
              style={{ width: `${widthPct}%` }}
            />
          )
        })}
      </div>

      {showLegend && segments.length > 0 ? (
        <div
          data-slot="usage-meter-legend"
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5"
        >
          {segments.map((segment, index) => {
            const colorKey =
              segment.color ?? FALLBACK_PALETTE[index % FALLBACK_PALETTE.length]
            return (
              <div
                key={segment.id}
                className="inline-flex items-center gap-1.5 text-xs"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    SEGMENT_COLORS[colorKey]
                  )}
                />
                <span className="text-muted-foreground">{segment.label}</span>
                <span className="font-medium text-foreground tabular-nums">
                  {format(Math.max(0, segment.value))}
                </span>
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export { UsageMeter }
