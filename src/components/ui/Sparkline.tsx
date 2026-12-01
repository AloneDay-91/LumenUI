"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type SparklineVariant = "line" | "area" | "bar"
type SparklineColor = "primary" | "jade" | "orange" | "crimson" | "indigo" | "cyan"

type SparklineProps = {
  /** Ordered numeric values to plot. */
  data: number[]
  /** Optional label for each data point, shown in the hover readout. */
  labels?: string[]
  /** Visual representation of the series. */
  variant?: SparklineVariant
  /** Semantic hue from the PlanarUI palette. */
  color?: SparklineColor
  /** Width of the sparkline in pixels or any CSS length. */
  width?: number | string
  /** Height of the sparkline in pixels. */
  height?: number
  /** Line stroke thickness in pixels (line and area variants). */
  strokeWidth?: number
  /** Use smooth quadratic curves instead of straight segments. */
  smooth?: boolean
  /** Enable pointer and keyboard hover point inspection. */
  interactive?: boolean
  /** Render a persistent dot at the final data point. */
  showEndDot?: boolean
  /** Custom formatter for the hover readout value. */
  formatValue?: (value: number, index: number) => React.ReactNode
  /** Explicit lower bound for the y-axis. */
  min?: number
  /** Explicit upper bound for the y-axis. */
  max?: number
  /** Accessible label describing the metric. */
  "aria-label"?: string
  className?: string
}

const colorTokens: Record<
  SparklineColor,
  { stroke: string; fill: string; varColor: string; dot: string }
> = {
  primary: {
    stroke: "stroke-primary",
    fill: "fill-primary",
    varColor: "var(--primary)",
    dot: "bg-primary",
  },
  jade: {
    stroke: "stroke-jade-solid",
    fill: "fill-jade-solid",
    varColor: "var(--jade-solid)",
    dot: "bg-jade-solid",
  },
  orange: {
    stroke: "stroke-orange-solid",
    fill: "fill-orange-solid",
    varColor: "var(--orange-solid)",
    dot: "bg-orange-solid",
  },
  crimson: {
    stroke: "stroke-crimson-solid",
    fill: "fill-crimson-solid",
    varColor: "var(--crimson-solid)",
    dot: "bg-crimson-solid",
  },
  indigo: {
    stroke: "stroke-indigo-solid",
    fill: "fill-indigo-solid",
    varColor: "var(--indigo-solid)",
    dot: "bg-indigo-solid",
  },
  cyan: {
    stroke: "stroke-cyan-solid",
    fill: "fill-cyan-solid",
    varColor: "var(--cyan-solid)",
    dot: "bg-cyan-solid",
  },
}

function buildPath(points: { x: number; y: number }[], smooth: boolean): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  if (!smooth) {
    return points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(" ")
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i]
    const next = points[i + 1]
    const midX = (curr.x + next.x) / 2
    const midY = (curr.y + next.y) / 2
    d += ` Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}, ${midX.toFixed(2)} ${midY.toFixed(2)}`
  }
  const last = points[points.length - 1]
  d += ` T ${last.x.toFixed(2)} ${last.y.toFixed(2)}`
  return d
}

/**
 * Lightweight inline SVG sparkline supporting line, area, and bar variants
 * with semantic PlanarUI hues and interactive point readout.
 */
function Sparkline({
  data,
  labels,
  variant = "line",
  color = "primary",
  width = 160,
  height = 40,
  strokeWidth = 1.75,
  smooth = false,
  interactive = true,
  showEndDot = false,
  formatValue,
  min: minProp,
  max: maxProp,
  "aria-label": ariaLabel,
  className,
}: SparklineProps) {
  const gradientId = React.useId()
  const svgRef = React.useRef<SVGSVGElement>(null)
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)

  const vbWidth = typeof width === "number" ? width : 200
  const vbHeight = Math.max(16, height)
  const padX = variant === "bar" ? 2 : Math.max(4, strokeWidth * 2)
  const padY = Math.max(4, strokeWidth * 2)
  const plotW = Math.max(1, vbWidth - padX * 2)
  const plotH = Math.max(1, vbHeight - padY * 2)

  const { minVal, maxVal, points } = React.useMemo(() => {
    if (data.length === 0) {
      return { minVal: 0, maxVal: 0, points: [] as { x: number; y: number }[] }
    }
    const computedMin = minProp ?? Math.min(...data)
    const computedMax = maxProp ?? Math.max(...data)
    const span = computedMax - computedMin || 1

    const pts = data.map((value, idx) => {
      const ratioX =
        data.length === 1
          ? 0.5
          : variant === "bar"
            ? (idx + 0.5) / data.length
            : idx / (data.length - 1)
      const ratioY =
        variant === "bar" && minProp === undefined && computedMin >= 0
          ? value / (computedMax || 1)
          : (value - computedMin) / span
      return {
        x: padX + ratioX * plotW,
        y: padY + (1 - Math.max(0, Math.min(1, ratioY))) * plotH,
      }
    })
    return { minVal: computedMin, maxVal: computedMax, points: pts }
  }, [data, minProp, maxProp, variant, padX, padY, plotW, plotH])

  const linePath = React.useMemo(() => buildPath(points, smooth), [points, smooth])
  const areaPath = React.useMemo(() => {
    if (points.length < 2) return ""
    const first = points[0]
    const last = points[points.length - 1]
    const baseline = vbHeight - padY
    return `${linePath} L ${last.x.toFixed(2)} ${baseline.toFixed(2)} L ${first.x.toFixed(2)} ${baseline.toFixed(2)} Z`
  }, [linePath, points, vbHeight, padY])

  const token = colorTokens[color]

  const updateIndexFromClientX = (clientX: number) => {
    if (!interactive || !svgRef.current || data.length === 0) return
    const rect = svgRef.current.getBoundingClientRect()
    if (rect.width <= 0) return
    const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const idx = Math.min(
      data.length - 1,
      Math.max(0, Math.round(rel * (data.length - 1)))
    )
    setActiveIndex(idx)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || data.length === 0) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setActiveIndex((prev) => (prev === null ? 0 : Math.min(data.length - 1, prev + 1)))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      setActiveIndex((prev) =>
        prev === null ? data.length - 1 : Math.max(0, prev - 1)
      )
    } else if (event.key === "Escape") {
      setActiveIndex(null)
    }
  }

  const activePoint = activeIndex !== null ? points[activeIndex] : null
  const activeValue = activeIndex !== null ? data[activeIndex] : null
  const activeLabel = activeIndex !== null ? labels?.[activeIndex] : undefined
  const formattedActive =
    activeIndex !== null && activeValue !== null
      ? formatValue
        ? formatValue(activeValue, activeIndex)
        : activeValue.toLocaleString()
      : null

  const barStep = data.length > 0 ? plotW / data.length : plotW
  const barGap = Math.min(3, Math.max(1, barStep * 0.22))
  const barW = Math.max(1.5, barStep - barGap)
  const baselineY = vbHeight - padY

  const summary =
    ariaLabel ??
    (data.length > 0
      ? `Sparkline with ${data.length} points, min ${minVal}, max ${maxVal}, latest ${data[data.length - 1]}`
      : "Empty sparkline")

  return (
    <div
      data-slot="sparkline"
      data-variant={variant}
      data-color={color}
      role="img"
      aria-label={summary}
      tabIndex={interactive && data.length > 0 ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onBlur={() => setActiveIndex(null)}
      onPointerLeave={() => setActiveIndex(null)}
      className={cn(
        "relative inline-flex shrink-0 select-none items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      style={{ width, height: vbHeight }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        preserveAspectRatio="none"
        className="size-full overflow-visible"
        onPointerMove={(e) => updateIndexFromClientX(e.clientX)}
        onPointerDown={(e) => updateIndexFromClientX(e.clientX)}
      >
        {variant === "area" ? (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={token.varColor} stopOpacity={0.28} />
              <stop offset="100%" stopColor={token.varColor} stopOpacity={0.01} />
            </linearGradient>
          </defs>
        ) : null}

        {variant === "area" && areaPath ? (
          <path d={areaPath} fill={`url(#${gradientId})`} />
        ) : null}

        {(variant === "line" || variant === "area") && linePath ? (
          <path
            d={linePath}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className={token.stroke}
          />
        ) : null}

        {variant === "bar"
          ? points.map((pt, idx) => {
              const barH = Math.max(2, baselineY - pt.y)
              const x = padX + idx * barStep + barGap / 2
              const isActive = activeIndex === idx
              const isDimmed = activeIndex !== null && !isActive
              return (
                <rect
                  key={idx}
                  x={x}
                  y={baselineY - barH}
                  width={barW}
                  height={barH}
                  rx={Math.min(2, barW / 2)}
                  className={cn(
                    token.fill,
                    "transition-opacity duration-150",
                    isDimmed ? "opacity-35" : "opacity-90"
                  )}
                />
              )
            })
          : null}

        {variant !== "bar" && showEndDot && points.length > 0 && activeIndex === null ? (
          <circle
            cx={points[points.length - 1].x}
            cy={points[points.length - 1].y}
            r={Math.max(2.5, strokeWidth + 1)}
            className={cn(token.fill, "stroke-background")}
            strokeWidth={1.5}
          />
        ) : null}

        {interactive && activePoint && variant !== "bar" ? (
          <>
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={padY}
              y2={baselineY}
              strokeDasharray="2 2"
              className="stroke-border"
              strokeWidth={1}
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r={Math.max(3, strokeWidth + 1.25)}
              className={cn(token.fill, "stroke-background")}
              strokeWidth={1.75}
            />
          </>
        ) : null}
      </svg>

      {interactive && activePoint && formattedActive !== null ? (
        <div
          data-slot="sparkline-readout"
          aria-live="polite"
          className="pointer-events-none absolute -top-8 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-md border border-border bg-popover px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-sm tabular-nums"
          style={{
            left: `${Math.max(12, Math.min(88, (activePoint.x / vbWidth) * 100))}%`,
          }}
        >
          <span className={cn("size-1.5 shrink-0 rounded-full", token.dot)} />
          <span>{formattedActive}</span>
          {activeLabel ? (
            <span className="font-normal text-muted-foreground">{activeLabel}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export { Sparkline }
export type { SparklineVariant, SparklineColor, SparklineProps }
