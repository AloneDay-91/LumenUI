import {
  endOfMonth,
  isBefore,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns"

export { default as DateRangePicker } from "./DateRangePicker.vue"

export type DateRange = {
  from: Date | null
  to: Date | null
}

export type DateRangePreset = {
  label: string
  range: () => DateRange
}

export type DateRangePickerProps = {
  modelValue?: DateRange
  defaultValue?: DateRange
  /** Quick presets rendered beside the calendar. Pass an empty array to hide. */
  presets?: DateRangePreset[]
  placeholder?: string
  /** Number of month panels shown side by side. */
  numberOfMonths?: 1 | 2
  minDate?: Date
  maxDate?: Date
  disabled?: boolean
  clearable?: boolean
  formatString?: string
  align?: "start" | "center" | "end"
  ariaLabel?: string
}

export const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const

export function defaultPresets(): DateRangePreset[] {
  return [
    {
      label: "Last 7 days",
      range: () => {
        const today = startOfDay(new Date())
        return { from: subDays(today, 6), to: today }
      },
    },
    {
      label: "Last 30 days",
      range: () => {
        const today = startOfDay(new Date())
        return { from: subDays(today, 29), to: today }
      },
    },
    {
      label: "This month",
      range: () => {
        const today = startOfDay(new Date())
        return { from: startOfMonth(today), to: endOfMonth(today) }
      },
    },
    {
      label: "Last month",
      range: () => {
        const prev = subMonths(startOfDay(new Date()), 1)
        return { from: startOfMonth(prev), to: endOfMonth(prev) }
      },
    },
  ]
}

export function normalizeRange(a: Date, b: Date): DateRange {
  const first = startOfDay(a)
  const second = startOfDay(b)
  return isBefore(second, first)
    ? { from: second, to: first }
    : { from: first, to: second }
}
