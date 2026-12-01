export { default as UsageMeter } from "./UsageMeter.vue"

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

export interface UsageMeterProps {
  /** Resource title (e.g. "Workspace storage"). Use the `title` slot for rich content. */
  title?: string
  /** Optional subtitle or billing cycle hint. Use the `description` slot for rich content. */
  description?: string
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
  /** Show the segment legend below the bar. Defaults to true. */
  showLegend?: boolean
  /** Bar thickness preset. */
  size?: "sm" | "default" | "lg"
}

export const SEGMENT_COLORS: Record<UsageSegmentColor, string> = {
  primary: "bg-primary",
  indigo: "bg-indigo-solid",
  cyan: "bg-cyan-solid",
  jade: "bg-jade-solid",
  orange: "bg-orange-solid",
  crimson: "bg-crimson-solid",
  muted: "bg-muted-foreground/40",
}

export const FALLBACK_PALETTE: UsageSegmentColor[] = ["indigo", "cyan", "jade", "orange", "crimson"]

export const BAR_HEIGHTS: Record<NonNullable<UsageMeterProps["size"]>, string> = {
  sm: "h-1.5",
  default: "h-2.5",
  lg: "h-3.5",
}

export function normalizeThreshold(value: number): number {
  return value > 1 ? value / 100 : value
}

export function defaultFormat(value: number, unit?: string): string {
  const formatted = Number.isInteger(value)
    ? value.toLocaleString()
    : value.toLocaleString(undefined, { maximumFractionDigits: 1 })
  return unit ? `${formatted} ${unit}` : formatted
}
