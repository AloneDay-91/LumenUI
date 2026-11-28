"use client"

import * as React from "react"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/Button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover"
import { Separator } from "@/components/ui/Separator"
import { cn } from "@/lib/utils"

type DateRange = {
  from: Date | null
  to: Date | null
}

type DateRangePreset = {
  label: string
  range: () => DateRange
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const

function defaultPresets(): DateRangePreset[] {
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

function normalizeRange(a: Date, b: Date): DateRange {
  const first = startOfDay(a)
  const second = startOfDay(b)
  return isBefore(second, first)
    ? { from: second, to: first }
    : { from: first, to: second }
}

type DateRangePickerProps = {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange) => void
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
  className?: string
  "aria-label"?: string
}

/**
 * Dual-month date range picker with hover preview, quick presets, and clear control.
 */
function DateRangePicker({
  value,
  defaultValue = { from: null, to: null },
  onValueChange,
  presets,
  placeholder = "Select date range",
  numberOfMonths = 2,
  minDate,
  maxDate,
  disabled = false,
  clearable = true,
  formatString = "MMM d, yyyy",
  align = "start",
  className,
  "aria-label": ariaLabel,
}: DateRangePickerProps) {
  const isControlled = value !== undefined
  const [internalRange, setInternalRange] = React.useState<DateRange>(defaultValue)
  const range = isControlled ? value : internalRange

  const [open, setOpen] = React.useState(false)
  const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null)
  const [leftMonth, setLeftMonth] = React.useState<Date>(() =>
    startOfMonth(range.from ?? new Date())
  )

  const resolvedPresets = React.useMemo(
    () => (presets !== undefined ? presets : defaultPresets()),
    [presets]
  )

  const updateRange = React.useCallback(
    (next: DateRange) => {
      if (!isControlled) {
        setInternalRange(next)
      }
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  const isDateDisabled = React.useCallback(
    (day: Date) => {
      const normalized = startOfDay(day)
      if (minDate && isBefore(normalized, startOfDay(minDate))) return true
      if (maxDate && isAfter(normalized, startOfDay(maxDate))) return true
      return false
    },
    [minDate, maxDate]
  )

  const handleDayClick = (day: Date) => {
    if (isDateDisabled(day)) return
    const clicked = startOfDay(day)

    if (!range.from || (range.from && range.to)) {
      updateRange({ from: clicked, to: null })
      return
    }

    const next = normalizeRange(range.from, clicked)
    updateRange(next)
    setHoveredDate(null)
    setOpen(false)
  }

  const handlePresetClick = (preset: DateRangePreset) => {
    const next = preset.range()
    updateRange(next)
    if (next.from) {
      setLeftMonth(startOfMonth(next.from))
    }
    setHoveredDate(null)
    setOpen(false)
  }

  const handleClear = (event?: React.MouseEvent) => {
    event?.stopPropagation()
    updateRange({ from: null, to: null })
    setHoveredDate(null)
  }

  const previewRange = React.useMemo<DateRange>(() => {
    if (range.from && !range.to && hoveredDate) {
      return normalizeRange(range.from, hoveredDate)
    }
    return range
  }, [range, hoveredDate])

  const months = React.useMemo(() => {
    return numberOfMonths === 2
      ? [leftMonth, addMonths(leftMonth, 1)]
      : [leftMonth]
  }, [leftMonth, numberOfMonths])

  const displayLabel = React.useMemo(() => {
    if (range.from && range.to) {
      return `${format(range.from, formatString)} – ${format(range.to, formatString)}`
    }
    if (range.from) {
      return `${format(range.from, formatString)} – …`
    }
    return placeholder
  }, [range, formatString, placeholder])

  const hasValue = Boolean(range.from || range.to)

  return (
    <div
      data-slot="date-range-picker"
      className={cn("inline-flex items-center", className)}
    >
      <Popover open={open} onOpenChange={(nextOpen) => !disabled && setOpen(nextOpen)}>
        <div className="relative inline-flex w-full items-center">
          <PopoverTrigger
            disabled={disabled}
            aria-label={ariaLabel ?? placeholder}
            data-slot="date-range-picker-trigger"
            className={cn(
              "inline-flex h-8 w-full min-w-60 cursor-pointer items-center justify-between gap-2 rounded-2xl border border-border bg-transparent px-3 text-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50",
              clearable && hasValue && "pr-8",
              !hasValue && "text-muted-foreground"
            )}
          >
            <span className="inline-flex min-w-0 items-center gap-2 truncate">
              <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate tabular-nums">{displayLabel}</span>
            </span>
          </PopoverTrigger>
          {clearable && hasValue && !disabled ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear date range"
              data-slot="date-range-picker-clear"
              className="absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <XIcon className="size-3" />
            </button>
          ) : null}
        </div>

        <PopoverContent
          align={align}
          data-slot="date-range-picker-content"
          className="w-auto max-w-[calc(100vw-2rem)] p-0"
        >
          <div className="flex flex-col sm:flex-row">
            {resolvedPresets.length > 0 ? (
              <div
                data-slot="date-range-picker-presets"
                className="flex flex-row flex-wrap gap-1 border-b border-border p-2.5 sm:w-36 sm:flex-col sm:border-r sm:border-b-0"
              >
                <span className="hidden px-2 pb-1 text-[11px] font-medium text-muted-foreground sm:block">
                  Presets
                </span>
                {resolvedPresets.map((preset) => {
                  const presetRange = preset.range()
                  const isActive =
                    Boolean(range.from && range.to && presetRange.from && presetRange.to) &&
                    isSameDay(range.from!, presetRange.from!) &&
                    isSameDay(range.to!, presetRange.to!)

                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      data-active={isActive ? "" : undefined}
                      className={cn(
                        "cursor-pointer rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/40",
                        isActive
                          ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                          : "text-foreground"
                      )}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            ) : null}

            <div className="flex flex-col p-3">
              <div className="flex items-center justify-between pb-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Previous month"
                  onClick={() => setLeftMonth((m) => subMonths(m, 1))}
                >
                  <ChevronLeftIcon className="size-3.5" />
                </Button>
                <div className="flex flex-1 items-center justify-around gap-4 text-xs font-medium">
                  {months.map((month) => (
                    <span key={month.toISOString()} className="tabular-nums">
                      {format(month, "MMMM yyyy")}
                    </span>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Next month"
                  onClick={() => setLeftMonth((m) => addMonths(m, 1))}
                >
                  <ChevronRightIcon className="size-3.5" />
                </Button>
              </div>

              <div
                data-slot="date-range-picker-grid"
                className={cn(
                  "grid gap-4",
                  numberOfMonths === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
                )}
                onMouseLeave={() => setHoveredDate(null)}
              >
                {months.map((month) => {
                  const monthStart = startOfMonth(month)
                  const monthEnd = endOfMonth(month)
                  const gridStart = startOfWeek(monthStart)
                  const gridEnd = endOfWeek(monthEnd)
                  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })

                  return (
                    <div key={month.toISOString()} className="w-56">
                      <div className="mb-1 grid grid-cols-7 text-center">
                        {WEEKDAYS.map((day) => (
                          <span
                            key={day}
                            className="py-1 text-[11px] font-medium text-muted-foreground"
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-y-0.5">
                        {days.map((day) => {
                          const outside = !isSameMonth(day, month)
                          const dayDisabled = outside || isDateDisabled(day)
                          const isStart =
                            Boolean(previewRange.from) &&
                            isSameDay(day, previewRange.from!)
                          const isEnd =
                            Boolean(previewRange.to) &&
                            isSameDay(day, previewRange.to!)
                          const inRange =
                            Boolean(previewRange.from && previewRange.to) &&
                            isWithinInterval(day, {
                              start: previewRange.from!,
                              end: previewRange.to!,
                            })
                          const isToday = isSameDay(day, new Date())

                          return (
                            <button
                              key={day.toISOString()}
                              type="button"
                              disabled={dayDisabled}
                              onClick={() => handleDayClick(day)}
                              onMouseEnter={() => {
                                if (!dayDisabled) setHoveredDate(day)
                              }}
                              aria-label={format(day, "PPPP")}
                              aria-pressed={isStart || isEnd}
                              className={cn(
                                "relative flex h-7 w-full cursor-pointer items-center justify-center text-xs tabular-nums transition-colors outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring/50",
                                outside && "invisible pointer-events-none",
                                dayDisabled &&
                                  !outside &&
                                  "pointer-events-none text-muted-foreground/40",
                                !isStart &&
                                  !isEnd &&
                                  !inRange &&
                                  !dayDisabled &&
                                  "rounded-lg hover:bg-accent hover:text-accent-foreground",
                                inRange &&
                                  !isStart &&
                                  !isEnd &&
                                  "bg-primary/12 text-foreground",
                                (isStart || isEnd) &&
                                  "rounded-lg bg-primary font-medium text-primary-foreground",
                                isStart &&
                                  previewRange.to &&
                                  !isEnd &&
                                  "rounded-r-none",
                                isEnd &&
                                  previewRange.from &&
                                  !isStart &&
                                  "rounded-l-none",
                                isToday &&
                                  !isStart &&
                                  !isEnd &&
                                  "font-semibold text-primary"
                              )}
                            >
                              {format(day, "d")}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              <Separator className="my-2.5" />
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground tabular-nums">
                  {range.from && !range.to
                    ? "Select an end date"
                    : hasValue
                      ? displayLabel
                      : "Pick start and end dates"}
                </span>
                <div className="flex items-center gap-1.5">
                  {clearable && hasValue ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => handleClear()}
                    >
                      Clear
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setOpen(false)}
                  >
                    Done
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export { DateRangePicker }
export type { DateRange, DateRangePreset, DateRangePickerProps }
