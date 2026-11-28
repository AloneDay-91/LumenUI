"use client"

import * as React from "react"
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isSameDay,
  startOfDay,
  startOfWeek,
} from "date-fns"
import { CalendarIcon, ChevronDownIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type GanttColor = "primary" | "jade" | "orange" | "crimson" | "indigo" | "cyan"
type GanttZoom = "day" | "week" | "month"

type GanttTask = {
  id: string
  label: string
  start: Date | string
  end: Date | string
  /** Completion percentage from 0 to 100. */
  progress?: number
  /** Semantic hue for the task bar. */
  color?: GanttColor
  /** Optional group ID matching a GanttGroup. */
  groupId?: string
  /** Optional owner or assignee label. */
  assignee?: string
  /** Optional short metadata string shown on hover/title. */
  meta?: string
}

type GanttGroup = {
  id: string
  label: string
  /** Initial collapsed state. */
  collapsed?: boolean
}

type GanttProps = {
  tasks: GanttTask[]
  groups?: GanttGroup[]
  /** Override timeline start date; defaults to earliest task minus buffer. */
  startDate?: Date | string
  /** Override timeline end date; defaults to latest task plus buffer. */
  endDate?: Date | string
  /** Reference date for the today marker line. */
  today?: Date | string
  /** Controlled zoom scale. */
  zoom?: GanttZoom
  /** Initial uncontrolled zoom scale. */
  defaultZoom?: GanttZoom
  /** Called when the user switches zoom levels. */
  onZoomChange?: (zoom: GanttZoom) => void
  /** Currently selected task ID. */
  selectedTaskId?: string | null
  /** Called when a task bar is clicked. */
  onSelectTask?: (task: GanttTask) => void
  /** Show the vertical today marker line. */
  showTodayLine?: boolean
  /** Show the Day / Week / Month zoom switcher in the header. */
  showZoomControls?: boolean
  /** Width of the sticky task label column in pixels. */
  sidebarWidth?: number
  className?: string
}

const zoomDayWidth: Record<GanttZoom, number> = {
  day: 44,
  week: 26,
  month: 14,
}

const taskTones: Record<
  GanttColor,
  { track: string; fill: string; border: string; text: string }
> = {
  primary: {
    track: "bg-primary/18",
    fill: "bg-primary",
    border: "border-primary/40",
    text: "text-foreground",
  },
  jade: {
    track: "bg-jade-wash",
    fill: "bg-jade-solid",
    border: "border-jade-line",
    text: "text-jade-ink-deep",
  },
  orange: {
    track: "bg-orange-wash",
    fill: "bg-orange-solid",
    border: "border-orange-line",
    text: "text-orange-ink-deep",
  },
  crimson: {
    track: "bg-crimson-wash",
    fill: "bg-crimson-solid",
    border: "border-crimson-line",
    text: "text-crimson-ink-deep",
  },
  indigo: {
    track: "bg-indigo-wash",
    fill: "bg-indigo-solid",
    border: "border-indigo-line",
    text: "text-indigo-ink-deep",
  },
  cyan: {
    track: "bg-cyan-wash",
    fill: "bg-cyan-solid",
    border: "border-cyan-line",
    text: "text-cyan-ink-deep",
  },
}

const subscribeNothing = () => () => {}

function toDay(value: Date | string): Date {
  return startOfDay(typeof value === "string" ? new Date(value) : value)
}

/**
 * Interactive horizontal timeline scheduler with grouped rows,
 * date header, today marker line, progress-filled task bars, and zoom controls.
 */
function Gantt({
  tasks,
  groups = [],
  startDate,
  endDate,
  today: todayProp,
  zoom: zoomProp,
  defaultZoom = "week",
  onZoomChange,
  selectedTaskId,
  onSelectTask,
  showTodayLine = true,
  showZoomControls = true,
  sidebarWidth = 216,
  className,
}: GanttProps) {
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
  const [internalZoom, setInternalZoom] = React.useState<GanttZoom>(defaultZoom)
  const zoom = zoomProp ?? internalZoom

  const setZoom = (next: GanttZoom) => {
    if (zoomProp === undefined) setInternalZoom(next)
    onZoomChange?.(next)
  }

  const [collapsedGroups, setCollapsedGroups] = React.useState<Set<string>>(() => {
    const initial = new Set<string>()
    for (const g of groups) {
      if (g.collapsed) initial.add(g.id)
    }
    return initial
  })

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const normalizedTasks = React.useMemo(
    () =>
      tasks.map((t) => {
        const s = toDay(t.start)
        const e = toDay(t.end)
        return {
          task: t,
          start: s,
          end: e < s ? s : e,
        }
      }),
    [tasks]
  )

  const todayDate = React.useMemo(() => {
    if (todayProp) return toDay(todayProp)
    if (hydrated) return startOfDay(new Date())
    if (normalizedTasks.length > 0) return normalizedTasks[0].start
    return new Date(2026, 0, 1)
  }, [todayProp, hydrated, normalizedTasks])

  const { rangeStart, rangeEnd, days } = React.useMemo(() => {
    let minD: Date
    let maxD: Date
    if (startDate) {
      minD = toDay(startDate)
    } else if (normalizedTasks.length > 0) {
      minD = normalizedTasks.reduce(
        (acc, t) => (t.start < acc ? t.start : acc),
        normalizedTasks[0].start
      )
      minD = addDays(minD, -2)
    } else {
      minD = addDays(todayDate, -7)
    }

    if (endDate) {
      maxD = toDay(endDate)
    } else if (normalizedTasks.length > 0) {
      maxD = normalizedTasks.reduce(
        (acc, t) => (t.end > acc ? t.end : acc),
        normalizedTasks[0].end
      )
      maxD = addDays(maxD, 4)
    } else {
      maxD = addDays(todayDate, 21)
    }

    if (maxD < minD) maxD = addDays(minD, 14)

    return {
      rangeStart: minD,
      rangeEnd: maxD,
      days: eachDayOfInterval({ start: minD, end: maxD }),
    }
  }, [startDate, endDate, normalizedTasks, todayDate])

  const dayWidth = zoomDayWidth[zoom]
  const totalWidth = days.length * dayWidth

  const todayOffset = React.useMemo(() => {
    if (!showTodayLine) return null
    const diff = differenceInCalendarDays(todayDate, rangeStart)
    if (diff < 0 || diff >= days.length) return null
    return diff * dayWidth + dayWidth / 2
  }, [showTodayLine, todayDate, rangeStart, days.length, dayWidth])

  // Build visible row list (group headers + tasks).
  type RowItem =
    | { kind: "group"; group: GanttGroup; count: number }
    | { kind: "task"; task: GanttTask; start: Date; end: Date; grouped: boolean }

  const rows = React.useMemo<RowItem[]>(() => {
    if (groups.length === 0) {
      return normalizedTasks.map((entry) => ({
        kind: "task",
        task: entry.task,
        start: entry.start,
        end: entry.end,
        grouped: false,
      }))
    }

    const result: RowItem[] = []
    const groupedIds = new Set(groups.map((g) => g.id))

    for (const group of groups) {
      const members = normalizedTasks.filter((e) => e.task.groupId === group.id)
      result.push({ kind: "group", group, count: members.length })
      if (!collapsedGroups.has(group.id)) {
        for (const m of members) {
          result.push({
            kind: "task",
            task: m.task,
            start: m.start,
            end: m.end,
            grouped: true,
          })
        }
      }
    }

    const ungrouped = normalizedTasks.filter(
      (e) => !e.task.groupId || !groupedIds.has(e.task.groupId)
    )
    for (const u of ungrouped) {
      result.push({
        kind: "task",
        task: u.task,
        start: u.start,
        end: u.end,
        grouped: false,
      })
    }

    return result
  }, [groups, normalizedTasks, collapsedGroups])

  // Month spans for top header tier.
  const monthSpans = React.useMemo(() => {
    const spans: { key: string; label: string; width: number }[] = []
    for (const day of days) {
      const key = format(day, "yyyy-MM")
      const last = spans[spans.length - 1]
      if (last && last.key === key) {
        last.width += dayWidth
      } else {
        spans.push({ key, label: format(day, "MMMM yyyy"), width: dayWidth })
      }
    }
    return spans
  }, [days, dayWidth])

  return (
    <div
      data-slot="gantt"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-xs",
        className
      )}
    >
      {/* Top toolbar */}
      <div
        data-slot="gantt-toolbar"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2"
      >
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarIcon className="size-3.5 shrink-0" />
          <span className="font-medium text-foreground tabular-nums">
            {format(rangeStart, "MMM d")} – {format(rangeEnd, "MMM d, yyyy")}
          </span>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            ({tasks.length} {tasks.length === 1 ? "task" : "tasks"})
          </span>
        </div>

        {showZoomControls ? (
          <div
            role="group"
            aria-label="Timeline zoom"
            className="inline-flex items-center rounded-lg border border-border bg-background p-0.5"
          >
            {(["day", "week", "month"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setZoom(level)}
                aria-pressed={zoom === level}
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-medium capitalize transition-colors",
                  zoom === level
                    ? "bg-muted text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {level}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Scrollable timeline body */}
      <div className="w-full overflow-x-auto">
        <div style={{ minWidth: sidebarWidth + totalWidth }}>
          {/* Timeline header */}
          <div className="flex border-b border-border bg-muted/25">
            <div
              className="sticky left-0 z-20 flex shrink-0 items-end border-r border-border bg-card px-3.5 py-2 font-medium text-muted-foreground"
              style={{ width: sidebarWidth }}
            >
              Task
            </div>

            <div className="relative flex flex-col" style={{ width: totalWidth }}>
              {/* Month row */}
              <div className="flex border-b border-border/60">
                {monthSpans.map((span) => (
                  <div
                    key={span.key}
                    className="truncate border-r border-border/60 px-2 py-1 text-[11px] font-medium text-muted-foreground last:border-r-0"
                    style={{ width: span.width }}
                  >
                    {span.label}
                  </div>
                ))}
              </div>

              {/* Day/Week tick row */}
              <div className="flex">
                {days.map((day, idx) => {
                  const isToday = isSameDay(day, todayDate)
                  const isWeekend = day.getDay() === 0 || day.getDay() === 6
                  const isWeekStart = isSameDay(day, startOfWeek(day, { weekStartsOn: 1 }))
                  const showLabel =
                    zoom === "day" ||
                    (zoom === "week" && (idx % 2 === 0 || isToday)) ||
                    (zoom === "month" && (isWeekStart || idx === 0))

                  return (
                    <div
                      key={day.toISOString()}
                      className={cn(
                        "flex h-6 shrink-0 items-center justify-center border-r border-border/40 text-[10px] tabular-nums last:border-r-0",
                        isWeekend && "bg-muted/40",
                        isToday
                          ? "font-semibold text-primary"
                          : "text-muted-foreground"
                      )}
                      style={{ width: dayWidth }}
                    >
                      {showLabel
                        ? zoom === "day"
                          ? format(day, "EEE d")
                          : format(day, "d")
                        : null}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Rows */}
          <div className="relative divide-y divide-border/70">
            {/* Background grid + today line overlay */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 z-0 flex"
              style={{ left: sidebarWidth, width: totalWidth }}
            >
              {days.map((day) => {
                const isWeekend = day.getDay() === 0 || day.getDay() === 6
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "h-full shrink-0 border-r border-border/35 last:border-r-0",
                      isWeekend && "bg-muted/25"
                    )}
                    style={{ width: dayWidth }}
                  />
                )
              })}

              {todayOffset !== null ? (
                <div
                  data-slot="gantt-today-line"
                  className="absolute inset-y-0 z-10 w-px bg-primary"
                  style={{ left: todayOffset }}
                >
                  <span className="absolute -top-1.5 -left-1 size-2 rounded-full bg-primary" />
                </div>
              ) : null}
            </div>

            {rows.map((row) => {
              if (row.kind === "group") {
                const isCollapsed = collapsedGroups.has(row.group.id)
                return (
                  <div
                    key={`group-${row.group.id}`}
                    data-slot="gantt-group"
                    className="relative z-10 flex h-8 items-center bg-muted/35"
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(row.group.id)}
                      aria-expanded={!isCollapsed}
                      className="sticky left-0 z-20 flex h-full shrink-0 items-center gap-1.5 border-r border-border bg-muted/60 px-3 text-left font-medium text-foreground backdrop-blur-xs hover:bg-muted"
                      style={{ width: sidebarWidth }}
                    >
                      {isCollapsed ? (
                        <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="truncate">{row.group.label}</span>
                      <span className="ml-auto text-[10px] font-normal text-muted-foreground tabular-nums">
                        {row.count}
                      </span>
                    </button>
                    <div style={{ width: totalWidth }} />
                  </div>
                )
              }

              const { task, start, end, grouped } = row
              const offsetDays = differenceInCalendarDays(start, rangeStart)
              const durationDays = Math.max(
                1,
                differenceInCalendarDays(end, start) + 1
              )
              const leftPx = offsetDays * dayWidth + 2
              const widthPx = Math.max(dayWidth - 4, durationDays * dayWidth - 4)
              const progress = Math.max(0, Math.min(100, task.progress ?? 0))
              const tone = taskTones[task.color ?? "primary"]
              const isSelected = selectedTaskId === task.id

              return (
                <div
                  key={task.id}
                  data-slot="gantt-row"
                  className="relative z-10 flex h-10 items-center transition-colors hover:bg-muted/25"
                >
                  <div
                    className={cn(
                      "sticky left-0 z-20 flex h-full shrink-0 items-center justify-between gap-2 border-r border-border bg-card px-3.5",
                      grouped && "pl-7"
                    )}
                    style={{ width: sidebarWidth }}
                  >
                    <span className="truncate font-medium text-foreground">
                      {task.label}
                    </span>
                    {task.assignee ? (
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {task.assignee}
                      </span>
                    ) : null}
                  </div>

                  <div
                    className="relative flex h-full items-center"
                    style={{ width: totalWidth }}
                  >
                    <button
                      type="button"
                      data-slot="gantt-bar"
                      data-selected={isSelected ? "" : undefined}
                      onClick={() => onSelectTask?.(task)}
                      title={`${task.label} (${format(start, "MMM d")} – ${format(end, "MMM d")})${
                        task.progress !== undefined ? ` · ${progress}%` : ""
                      }${task.meta ? ` · ${task.meta}` : ""}`}
                      className={cn(
                        "group/task absolute flex h-6 items-center overflow-hidden rounded-md border text-left transition-[box-shadow,transform] outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                        tone.track,
                        tone.border,
                        onSelectTask && "cursor-pointer hover:shadow-xs",
                        isSelected && "ring-2 ring-primary ring-offset-1 ring-offset-card"
                      )}
                      style={{ left: leftPx, width: widthPx }}
                    >
                      {progress > 0 ? (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute inset-y-0 left-0 opacity-30 transition-[width] duration-300",
                            tone.fill
                          )}
                          style={{ width: `${progress}%` }}
                        />
                      ) : null}
                      <span
                        aria-hidden
                        className={cn("absolute inset-y-0 left-0 w-1", tone.fill)}
                      />
                      <span
                        className={cn(
                          "relative z-10 truncate pl-2.5 pr-2 text-[11px] font-medium",
                          tone.text
                        )}
                      >
                        {widthPx >= 72 ? task.label : ""}
                      </span>
                      {widthPx >= 115 && task.progress !== undefined ? (
                        <span className="relative z-10 ml-auto pr-2 text-[10px] text-muted-foreground tabular-nums">
                          {progress}%
                        </span>
                      ) : null}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export { Gantt }
export type { GanttTask, GanttGroup, GanttColor, GanttZoom, GanttProps }
