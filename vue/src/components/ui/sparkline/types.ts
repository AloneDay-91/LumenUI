import type { HTMLAttributes } from "vue"

export type SparklineVariant = "line" | "area" | "bar"
export type SparklineColor = "primary" | "jade" | "orange" | "crimson" | "indigo" | "cyan"

export type SparklineProps = {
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
  /** Custom formatter for the hover readout value (or use the `value` slot for rich content). */
  formatValue?: (value: number, index: number) => string | number
  /** Explicit lower bound for the y-axis. */
  min?: number
  /** Explicit upper bound for the y-axis. */
  max?: number
  /** Accessible label describing the metric. */
  ariaLabel?: string
  class?: HTMLAttributes["class"]
}

export const colorTokens: Record<
  SparklineColor,
  { stroke: string; fill: string; varColor: string; dot: string }
> = {
  primary: { stroke: "stroke-primary", fill: "fill-primary", varColor: "var(--primary)", dot: "bg-primary" },
  jade: { stroke: "stroke-jade-solid", fill: "fill-jade-solid", varColor: "var(--jade-solid)", dot: "bg-jade-solid" },
  orange: { stroke: "stroke-orange-solid", fill: "fill-orange-solid", varColor: "var(--orange-solid)", dot: "bg-orange-solid" },
  crimson: { stroke: "stroke-crimson-solid", fill: "fill-crimson-solid", varColor: "var(--crimson-solid)", dot: "bg-crimson-solid" },
  indigo: { stroke: "stroke-indigo-solid", fill: "fill-indigo-solid", varColor: "var(--indigo-solid)", dot: "bg-indigo-solid" },
  cyan: { stroke: "stroke-cyan-solid", fill: "fill-cyan-solid", varColor: "var(--cyan-solid)", dot: "bg-cyan-solid" },
}

export function buildPath(points: { x: number; y: number }[], smooth: boolean): string {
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
