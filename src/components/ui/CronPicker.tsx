"use client"

import * as React from "react"
import { ClockIcon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import { Separator } from "@/components/ui/Separator"
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/Tabs"
import { Toggle } from "@/components/ui/Toggle"
import { ToggleGroup } from "@/components/ui/ToggleGroup"
import { cn } from "@/lib/utils"

type CronMode = "minute" | "hourly" | "daily" | "weekly" | "monthly" | "custom"

type CronPickerProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (expression: string) => void
  disabled?: boolean
  className?: string
}

const MODE_LABELS: { id: CronMode; label: string }[] = [
  { id: "minute", label: "Minute" },
  { id: "hourly", label: "Hourly" },
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "custom", label: "Custom" },
]

const WEEKDAY_ITEMS = [
  { value: 0, short: "Sun" },
  { value: 1, short: "Mon" },
  { value: 2, short: "Tue" },
  { value: 3, short: "Wed" },
  { value: 4, short: "Thu" },
  { value: 5, short: "Fri" },
  { value: 6, short: "Sat" },
] as const

const MINUTE_INTERVALS = [1, 2, 5, 10, 15, 30] as const

const FIELD_NAMES = ["Minute", "Hour", "Day (M)", "Month", "Day (W)"] as const

const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, m) => ({
  value: String(m),
  label: pad2(m),
  hourlyLabel: `:${pad2(m)}`,
}))

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  value: String(h),
  label: pad2(h),
}))

const DOM_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: `Day ${i + 1}`,
}))

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function isValidCronField(field: string, min: number, max: number): boolean {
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

function isValidCron(expression: string): boolean {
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

function parseWeekdaysField(dow: string): number[] | null {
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

function formatWeekdays(days: number[]): string {
  if (days.length === 7) return "every day"
  if (days.length === 5 && days.join(",") === "1,2,3,4,5") return "weekdays (Mon–Fri)"
  if (days.length === 2 && days.join(",") === "0,6") return "weekends (Sat–Sun)"
  return days.map((d) => WEEKDAY_ITEMS[d]?.short ?? String(d)).join(", ")
}

/**
 * Converts a 5-field cron expression into a human-readable summary.
 */
function describeCron(expression: string): string {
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

function inferMode(expression: string): CronMode {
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

/**
 * Visual cron schedule builder using PlanarUI Tabs, Select, ToggleGroup, and Input,
 * synced with a 5-field cron expression and a human-readable summary.
 */
function CronPicker({
  value,
  defaultValue = "0 9 * * 1-5",
  onValueChange,
  disabled = false,
  className,
}: CronPickerProps) {
  const isControlled = value !== undefined
  const [internalExpr, setInternalExpr] = React.useState(defaultValue)
  const expression = isControlled ? value : internalExpr

  const [mode, setMode] = React.useState<CronMode>(() => inferMode(expression))
  const [minuteStep, setMinuteStep] = React.useState<number>(() => {
    const first = expression.trim().split(/\s+/)[0]
    if (first && first.startsWith("*/")) return Number(first.slice(2)) || 5
    return 1
  })
  const [minute, setMinute] = React.useState<number>(() => {
    const first = expression.trim().split(/\s+/)[0]
    return /^\d+$/.test(first ?? "") ? Number(first) : 0
  })
  const [hour, setHour] = React.useState<number>(() => {
    const second = expression.trim().split(/\s+/)[1]
    return /^\d+$/.test(second ?? "") ? Number(second) : 9
  })
  const [weekdays, setWeekdays] = React.useState<number[]>(() => {
    const fifth = expression.trim().split(/\s+/)[4] ?? ""
    return parseWeekdaysField(fifth) ?? [1, 2, 3, 4, 5]
  })
  const [dayOfMonth, setDayOfMonth] = React.useState<number>(() => {
    const third = expression.trim().split(/\s+/)[2]
    return /^\d+$/.test(third ?? "") ? Number(third) : 1
  })

  const updateExpression = React.useCallback(
    (next: string) => {
      if (!isControlled) {
        setInternalExpr(next)
      }
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  const buildExpression = React.useCallback(
    (
      nextMode: CronMode,
      params: {
        step?: number
        min?: number
        hr?: number
        days?: number[]
        dom?: number
      } = {}
    ) => {
      const s = params.step ?? minuteStep
      const m = params.min ?? minute
      const h = params.hr ?? hour
      const d = params.days ?? weekdays
      const domVal = params.dom ?? dayOfMonth

      switch (nextMode) {
        case "minute":
          return s <= 1 ? "* * * * *" : `*/${s} * * * *`
        case "hourly":
          return `${m} * * * *`
        case "daily":
          return `${m} ${h} * * *`
        case "weekly": {
          const sorted = d.length > 0 ? [...d].sort((a, b) => a - b) : [1]
          const dowPart =
            sorted.join(",") === "1,2,3,4,5" ? "1-5" : sorted.join(",")
          return `${m} ${h} * * ${dowPart}`
        }
        case "monthly":
          return `${m} ${h} ${domVal} * *`
        case "custom":
          return expression
      }
    },
    [minuteStep, minute, hour, weekdays, dayOfMonth, expression]
  )

  const handleModeChange = (nextMode: CronMode) => {
    setMode(nextMode)
    if (nextMode !== "custom") {
      updateExpression(buildExpression(nextMode))
    }
  }

  const handleManualInput = (nextExpr: string) => {
    updateExpression(nextExpr)
    const detected = inferMode(nextExpr)
    setMode(detected)
    const parts = nextExpr.trim().split(/\s+/)
    if (parts.length === 5) {
      if (/^\*\/\d+$/.test(parts[0])) setMinuteStep(Number(parts[0].slice(2)))
      else if (parts[0] === "*") setMinuteStep(1)
      else if (/^\d+$/.test(parts[0])) setMinute(Number(parts[0]))

      if (/^\d+$/.test(parts[1])) setHour(Number(parts[1]))
      if (/^\d+$/.test(parts[2])) setDayOfMonth(Number(parts[2]))
      const parsedDays = parseWeekdaysField(parts[4])
      if (parsedDays) setWeekdays(parsedDays)
    }
  }

  const valid = isValidCron(expression)
  const summary = describeCron(expression)
  const exprFields = expression.trim().split(/\s+/)
  const exprInputId = React.useId()

  return (
    <div
      data-slot="cron-picker"
      className={cn(
        "flex w-full max-w-lg flex-col gap-3.5 rounded-2xl border border-border bg-card p-4",
        className
      )}
    >
      <Tabs
        value={mode}
        onValueChange={(next) => {
          if (disabled) return
          const matched = MODE_LABELS.find((item) => item.id === next)?.id
          if (matched) handleModeChange(matched)
        }}
      >
        <TabsList data-slot="cron-picker-modes" className="w-full">
          <TabsIndicator />
          {MODE_LABELS.map((item) => (
            <TabsTab
              key={item.id}
              value={item.id}
              disabled={disabled}
              className="flex-1 px-2"
            >
              {item.label}
            </TabsTab>
          ))}
        </TabsList>
      </Tabs>

      {mode === "minute" ? (
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-normal text-muted-foreground">
            Run interval
          </Label>
          <ToggleGroup
            aria-label="Minute interval"
            disabled={disabled}
            value={[String(minuteStep)]}
            onValueChange={(next) => {
              const step = Number(next[0])
              if (!Number.isNaN(step) && step > 0) {
                setMinuteStep(step)
                updateExpression(buildExpression("minute", { step }))
              }
            }}
            className="flex flex-wrap"
          >
            {MINUTE_INTERVALS.map((step) => (
              <Toggle key={step} value={String(step)}>
                {step === 1 ? "1 min" : `${step} min`}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>
      ) : null}

      {mode === "hourly" ? (
        <div className="flex items-center gap-3">
          <Label htmlFor={`${exprInputId}-hourly-min`}>At minute</Label>
          <Select
            items={MINUTE_OPTIONS.map((item) => ({
              value: item.value,
              label: item.hourlyLabel,
            }))}
            value={String(minute)}
            disabled={disabled}
            onValueChange={(next) => {
              if (!next) return
              const nextMin = Number(next)
              setMinute(nextMin)
              updateExpression(buildExpression("hourly", { min: nextMin }))
            }}
          >
            <SelectTrigger
              id={`${exprInputId}-hourly-min`}
              size="sm"
              className="w-24 font-mono tabular-nums"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-56">
              {MINUTE_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.hourlyLabel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {mode === "daily" || mode === "weekly" || mode === "monthly" ? (
        <div className="flex flex-col gap-3">
          {mode === "weekly" ? (
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-normal text-muted-foreground">
                Days of week
              </Label>
              <ToggleGroup
                multiple
                aria-label="Days of week"
                disabled={disabled}
                value={weekdays.map(String)}
                onValueChange={(next) => {
                  const parsed = next
                    .map(Number)
                    .filter((d) => !Number.isNaN(d))
                    .sort((a, b) => a - b)
                  if (parsed.length === 0) return
                  setWeekdays(parsed)
                  updateExpression(buildExpression("weekly", { days: parsed }))
                }}
                className="flex flex-wrap"
              >
                {WEEKDAY_ITEMS.map((day) => (
                  <Toggle key={day.value} value={String(day.value)}>
                    {day.short}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
          ) : null}

          {mode === "monthly" ? (
            <div className="flex items-center gap-3">
              <Label htmlFor={`${exprInputId}-dom`}>Day of month</Label>
              <Select
                items={DOM_OPTIONS}
                value={String(dayOfMonth)}
                disabled={disabled}
                onValueChange={(next) => {
                  if (!next) return
                  const nextDom = Number(next)
                  setDayOfMonth(nextDom)
                  updateExpression(buildExpression("monthly", { dom: nextDom }))
                }}
              >
                <SelectTrigger id={`${exprInputId}-dom`} size="sm" className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-56">
                  {DOM_OPTIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor={`${exprInputId}-hour`}>Time</Label>
            <Select
              items={HOUR_OPTIONS}
              value={String(hour)}
              disabled={disabled}
              onValueChange={(next) => {
                if (!next) return
                const nextHr = Number(next)
                setHour(nextHr)
                updateExpression(buildExpression(mode, { hr: nextHr }))
              }}
            >
              <SelectTrigger
                id={`${exprInputId}-hour`}
                size="sm"
                className="w-20 font-mono tabular-nums"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-56">
                {HOUR_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">:</span>
            <Select
              items={MINUTE_OPTIONS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
              value={String(minute)}
              disabled={disabled}
              onValueChange={(next) => {
                if (!next) return
                const nextMin = Number(next)
                setMinute(nextMin)
                updateExpression(buildExpression(mode, { min: nextMin }))
              }}
            >
              <SelectTrigger
                aria-label="Minute"
                size="sm"
                className="w-20 font-mono tabular-nums"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-56">
                {MINUTE_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : null}

      {mode === "custom" ? (
        <div className="grid grid-cols-5 gap-1.5 text-center">
          {FIELD_NAMES.map((label, idx) => (
            <div
              key={label}
              className="flex flex-col gap-0.5 rounded-xl bg-muted/40 px-2 py-1.5"
            >
              <span className="font-mono text-xs font-medium text-foreground">
                {exprFields[idx] ?? "—"}
              </span>
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      ) : null}

      <Separator />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={exprInputId}>Cron expression</Label>
          <Badge color={valid ? "jade" : "crimson"}>
            {valid ? "Valid" : "Invalid"}
          </Badge>
        </div>
        <Input
          id={exprInputId}
          data-slot="cron-picker-input"
          value={expression}
          disabled={disabled}
          aria-invalid={!valid || undefined}
          onChange={(e) => handleManualInput(e.target.value)}
          placeholder="0 9 * * 1-5"
          className="font-mono tracking-wide tabular-nums"
        />
        <div
          data-slot="cron-picker-summary"
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <ClockIcon className="size-3.5 shrink-0" />
          <span>{summary}</span>
        </div>
      </div>
    </div>
  )
}

export { CronPicker, describeCron }
export type { CronMode, CronPickerProps }
