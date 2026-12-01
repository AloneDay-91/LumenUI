import { format } from "date-fns"

export type UptimeStatus = "operational" | "degraded" | "outage" | "maintenance" | "unknown"

export type UptimeDay = {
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

export type UptimeBarProps = {
  /** Ordered daily status history (typically 30, 60, or 90 entries). */
  days: UptimeDay[]
  /** Service or endpoint title shown in the header (or use the `title` slot). */
  title?: string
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
}

export const statusMeta: Record<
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

export function defaultFormatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return String(value)
  return format(d, "MMM d, yyyy")
}
