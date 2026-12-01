import type { HTMLAttributes } from "vue"

export type CronMode = "minute" | "hourly" | "daily" | "weekly" | "monthly" | "custom"

export type CronPickerProps = {
  /** Controlled expression (use with v-model). */
  modelValue?: string
  /** Initial expression when uncontrolled. */
  defaultValue?: string
  disabled?: boolean
  class?: HTMLAttributes["class"]
}

export const MODE_LABELS: { id: CronMode; label: string }[] = [
  { id: "minute", label: "Minute" },
  { id: "hourly", label: "Hourly" },
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "custom", label: "Custom" },
]

export const WEEKDAY_ITEMS = [
  { value: 0, short: "Sun" },
  { value: 1, short: "Mon" },
  { value: 2, short: "Tue" },
  { value: 3, short: "Wed" },
  { value: 4, short: "Thu" },
  { value: 5, short: "Fri" },
  { value: 6, short: "Sat" },
] as const

export const MINUTE_INTERVALS = [1, 2, 5, 10, 15, 30] as const

export const FIELD_NAMES = ["Minute", "Hour", "Day (M)", "Month", "Day (W)"] as const

export const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, m) => ({
  value: String(m),
  label: pad2(m),
  hourlyLabel: `:${pad2(m)}`,
}))

export const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  value: String(h),
  label: pad2(h),
}))

export const DOM_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: `Day ${i + 1}`,
}))

export function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

export function isValidCronField(field: string, min: number, max: number): boolean {
  if (!field) return false
  const parts = field.split(",")
  for (const part of parts) {
    if (part === "*") continue
    if (/^\*\/(\d+)$/.test(part)) {
      const step = Number(part.slice(2))
      if (step < 1 || step > max) return false
      continue
    }
    const rangeMatch = /^(\d+)-(\d+)(?:\/(\d+))?$/.exec(part)
    if (rangeMatch) {
      const start = Number(rangeMatch[1])
      const end = Number(rangeMatch[2])
      const step = rangeMatch[3] ? Number(rangeMatch[3]) : 1
      if (start < min || end > max || start > end || step < 1) return false
      continue
    }
    if (/^\d+$/.test(part)) {
      const num = Number(part)
      if (num < min || num > max) return false
      continue
    }
    return false
  }
  return true
}

export function isValidCron(expression: string): boolean {
  const fields = expression.trim().split(/\s+/)
  if (fields.length !== 5) return false
  const [min, hour, dom, mon, dow] = fields
  return (
    isValidCronField(min, 0, 59) &&
    isValidCronField(hour, 0, 23) &&
    isValidCronField(dom, 1, 31) &&
    isValidCronField(mon, 1, 12) &&
    isValidCronField(dow, 0, 7)
  )
}

export function parseWeekdaysField(dow: string): number[] | null {
  if (dow === "*") return null
  const set = new Set<number>()
  for (const part of dow.split(",")) {
    const range = /^(\d)-(\d)$/.exec(part)
    if (range) {
      const a = Number(range[1])
      const b = Number(range[2])
      if (a > b || a < 0 || b > 7) return null
      for (let d = a; d <= b; d += 1) set.add(d === 7 ? 0 : d)
    } else if (/^\d$/.test(part)) {
      const d = Number(part)
      if (d < 0 || d > 7) return null
      set.add(d === 7 ? 0 : d)
    } else {
      return null
    }
  }
  return Array.from(set).sort((a, b) => a - b)
}

export function formatWeekdays(days: number[]): string {
  if (days.length === 7) return "every day"
  if (days.length === 5 && days.join(",") === "1,2,3,4,5") return "weekdays (Mon–Fri)"
  if (days.length === 2 && days.join(",") === "0,6") return "weekends (Sat–Sun)"
  return days.map((d) => WEEKDAY_ITEMS[d]?.short ?? String(d)).join(", ")
}

/**
 * Converts a 5-field cron expression into a human-readable summary.
 */
export function describeCron(expression: string): string {
  const fields = expression.trim().split(/\s+/)
  if (fields.length !== 5 || !isValidCron(expression)) {
    return "Invalid cron expression"
  }

  const [min, hour, dom, mon, dow] = fields

  if (min === "*" && hour === "*" && dom === "*" && mon === "*" && dow === "*") {
    return "Every minute"
  }

  if (
    /^\*\/\d+$/.test(min) &&
    hour === "*" &&
    dom === "*" &&
    mon === "*" &&
    dow === "*"
  ) {
    const step = Number(min.slice(2))
    return step === 1 ? "Every minute" : `Every ${step} minutes`
  }

  if (
    /^\d+$/.test(min) &&
    hour === "*" &&
    dom === "*" &&
    mon === "*" &&
    dow === "*"
  ) {
    return `Every hour at :${pad2(Number(min))}`
  }

  if (
    /^\d+$/.test(min) &&
    /^\d+$/.test(hour) &&
    dom === "*" &&
    mon === "*" &&
    dow === "*"
  ) {
    return `Every day at ${pad2(Number(hour))}:${pad2(Number(min))}`
  }

  if (
    /^\d+$/.test(min) &&
    /^\d+$/.test(hour) &&
    dom === "*" &&
    mon === "*" &&
    dow !== "*"
  ) {
    const days = parseWeekdaysField(dow)
    if (days) {
      return `Every ${formatWeekdays(days)} at ${pad2(Number(hour))}:${pad2(Number(min))}`
    }
  }

  if (
    /^\d+$/.test(min) &&
    /^\d+$/.test(hour) &&
    /^\d+$/.test(dom) &&
    mon === "*" &&
    dow === "*"
  ) {
    return `Monthly on day ${Number(dom)} at ${pad2(Number(hour))}:${pad2(Number(min))}`
  }

  return `Cron schedule: ${fields.join(" ")}`
}

export function inferMode(expression: string): CronMode {
  const fields = expression.trim().split(/\s+/)
  if (fields.length !== 5 || !isValidCron(expression)) return "custom"
  const [min, hour, dom, mon, dow] = fields

  if (
    (min === "*" || /^\*\/\d+$/.test(min)) &&
    hour === "*" &&
    dom === "*" &&
    mon === "*" &&
    dow === "*"
  ) {
    return "minute"
  }
  if (/^\d+$/.test(min) && hour === "*" && dom === "*" && mon === "*" && dow === "*") {
    return "hourly"
  }
  if (/^\d+$/.test(min) && /^\d+$/.test(hour) && dom === "*" && mon === "*" && dow === "*") {
    return "daily"
  }
  if (
    /^\d+$/.test(min) &&
    /^\d+$/.test(hour) &&
    dom === "*" &&
    mon === "*" &&
    parseWeekdaysField(dow) !== null
  ) {
    return "weekly"
  }
  if (/^\d+$/.test(min) && /^\d+$/.test(hour) && /^\d+$/.test(dom) && mon === "*" && dow === "*") {
    return "monthly"
  }
  return "custom"
}

