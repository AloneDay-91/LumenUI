import type { Component } from "vue"

export type BarListColor = "primary" | "jade" | "orange" | "crimson" | "indigo" | "cyan"
export type BarListSortOrder = "descending" | "ascending" | "none"

export type BarListItem = {
  /** Stable identifier; falls back to name or index. */
  key?: string
  /** Label rendered inside the bar row (override with the `name` slot). */
  name: string
  /** Numeric magnitude that determines the bar width. */
  value: number
  /** Optional link URL; turns the label into an anchor. */
  href?: string
  /** Optional anchor target (e.g. "_blank"). */
  target?: string
  /** Optional leading icon component (override with the `icon` slot). */
  icon?: Component
  /** Optional per-item hue override. */
  color?: BarListColor
  /** Optional secondary annotation beside the label (override with the `meta` slot). */
  meta?: string
}

export type BarListProps = {
  /** Ranked entries to display. */
  data: BarListItem[]
  /** Default hue for bars. */
  color?: BarListColor
  /** Sort direction applied before rendering. */
  sortOrder?: BarListSortOrder
  /** Custom formatter for the right-aligned value (override with the `value` slot). */
  valueFormatter?: (value: number) => string
  /** Explicit maximum value for computing bar percentages. */
  max?: number
  /** Animate bar width transitions. */
  showAnimation?: boolean
  /** Message rendered when data is empty (override with the `empty` slot). */
  emptyLabel?: string
}

export const barTones: Record<BarListColor, { fill: string; accent: string }> = {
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
