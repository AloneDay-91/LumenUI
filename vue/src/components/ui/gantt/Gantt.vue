<script setup lang="ts">
import { computed, onMounted, ref, type HTMLAttributes } from "vue"
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isSameDay,
  startOfDay,
  startOfWeek,
} from "date-fns"
import { Calendar, ChevronDown, ChevronRight } from "@lucide/vue"

import { cn } from "@/lib/utils"
import type { GanttColor, GanttGroup, GanttTask, GanttZoom } from "."

/**
 * Interactive horizontal timeline scheduler with grouped rows,
 * date header, today marker line, progress-filled task bars, and zoom controls.
 */
const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    tasks: GanttTask[]
    groups?: GanttGroup[]
    /** Override timeline start date; defaults to earliest task minus buffer. */
    startDate?: Date | string
    /** Override timeline end date; defaults to latest task plus buffer. */
    endDate?: Date | string
    /** Reference date for the today marker line. */
    today?: Date | string
    /** Initial zoom scale when `v-model:zoom` is not bound. */
    defaultZoom?: GanttZoom
    /** Currently selected task ID. */
    selectedTaskId?: string | null
    /** Called when a task bar is clicked. Bound by `@select-task`. */
    onSelectTask?: (task: GanttTask) => void
    /** Show the vertical today marker line. */
    showTodayLine?: boolean
    /** Show the Day / Week / Month zoom switcher in the header. */
    showZoomControls?: boolean
    /** Width of the sticky task label column in pixels. */
    sidebarWidth?: number
  }>(),
  {
    groups: () => [],
    defaultZoom: "week",
    showTodayLine: true,
    showZoomControls: true,
    sidebarWidth: 216,
  }
)

/** Controlled zoom scale (`v-model:zoom`); falls back to `defaultZoom`. */
const zoomModel = defineModel<GanttZoom | undefined>("zoom", { default: undefined })
const internalZoom = ref<GanttZoom>(props.defaultZoom)
const zoom = computed<GanttZoom>(() => zoomModel.value ?? internalZoom.value)

function setZoom(next: GanttZoom) {
  internalZoom.value = next
  zoomModel.value = next
}

const zoomDayWidth: Record<GanttZoom, number> = {
  day: 44,
  week: 26,
  month: 14,
}

const taskTones: Record<GanttColor, { track: string; fill: string; border: string; text: string }> = {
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

const zoomLevels = ["day", "week", "month"] as const

function toDay(value: Date | string): Date {
  return startOfDay(typeof value === "string" ? new Date(value) : value)
}

const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})

const collapsedGroups = ref<Set<string>>(
  new Set(props.groups.filter((g) => g.collapsed).map((g) => g.id))
)

function toggleGroup(id: string) {
  const next = new Set(collapsedGroups.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  collapsedGroups.value = next
}

const normalizedTasks = computed(() =>
  props.tasks.map((t) => {
    const s = toDay(t.start)
    const e = toDay(t.end)
    return { task: t, start: s, end: e < s ? s : e }
  })
)

const todayDate = computed(() => {
  if (props.today) return toDay(props.today)
  if (hydrated.value) return startOfDay(new Date())
  if (normalizedTasks.value.length > 0) return normalizedTasks.value[0]!.start
  return new Date(2026, 0, 1)
})

const range = computed(() => {
  const tasks = normalizedTasks.value
  let minD: Date
  let maxD: Date
  if (props.startDate) {
    minD = toDay(props.startDate)
  } else if (tasks.length > 0) {
    minD = tasks.reduce((acc, t) => (t.start < acc ? t.start : acc), tasks[0]!.start)
    minD = addDays(minD, -2)
  } else {
    minD = addDays(todayDate.value, -7)
  }

  if (props.endDate) {
    maxD = toDay(props.endDate)
  } else if (tasks.length > 0) {
    maxD = tasks.reduce((acc, t) => (t.end > acc ? t.end : acc), tasks[0]!.end)
    maxD = addDays(maxD, 4)
  } else {
    maxD = addDays(todayDate.value, 21)
  }

  if (maxD < minD) maxD = addDays(minD, 14)

  return {
    rangeStart: minD,
    rangeEnd: maxD,
    days: eachDayOfInterval({ start: minD, end: maxD }),
  }
})

const dayWidth = computed(() => zoomDayWidth[zoom.value])
const totalWidth = computed(() => range.value.days.length * dayWidth.value)

const todayOffset = computed<number | null>(() => {
  if (!props.showTodayLine) return null
  const diff = differenceInCalendarDays(todayDate.value, range.value.rangeStart)
  if (diff < 0 || diff >= range.value.days.length) return null
  return diff * dayWidth.value + dayWidth.value / 2
})

type RowItem =
  | { kind: "group"; group: GanttGroup; count: number }
  | { kind: "task"; task: GanttTask; start: Date; end: Date; grouped: boolean }

const rows = computed<RowItem[]>(() => {
  const tasks = normalizedTasks.value
  if (props.groups.length === 0) {
    return tasks.map((entry) => ({
      kind: "task",
      task: entry.task,
      start: entry.start,
      end: entry.end,
      grouped: false,
    }))
  }

  const result: RowItem[] = []
  const groupedIds = new Set(props.groups.map((g) => g.id))

  for (const group of props.groups) {
    const members = tasks.filter((e) => e.task.groupId === group.id)
    result.push({ kind: "group", group, count: members.length })
    if (!collapsedGroups.value.has(group.id)) {
      for (const m of members) {
        result.push({ kind: "task", task: m.task, start: m.start, end: m.end, grouped: true })
      }
    }
  }

  for (const u of tasks.filter((e) => !e.task.groupId || !groupedIds.has(e.task.groupId))) {
    result.push({ kind: "task", task: u.task, start: u.start, end: u.end, grouped: false })
  }

  return result
})

const monthSpans = computed(() => {
  const spans: { key: string; label: string; width: number }[] = []
  for (const day of range.value.days) {
    const key = format(day, "yyyy-MM")
    const last = spans[spans.length - 1]
    if (last && last.key === key) {
      last.width += dayWidth.value
    } else {
      spans.push({ key, label: format(day, "MMMM yyyy"), width: dayWidth.value })
    }
  }
  return spans
})

const isWeekend = (day: Date) => day.getDay() === 0 || day.getDay() === 6

const ticks = computed(() =>
  range.value.days.map((day, idx) => {
    const isToday = isSameDay(day, todayDate.value)
    const isWeekStart = isSameDay(day, startOfWeek(day, { weekStartsOn: 1 }))
    const showLabel =
      zoom.value === "day" ||
      (zoom.value === "week" && (idx % 2 === 0 || isToday)) ||
      (zoom.value === "month" && (isWeekStart || idx === 0))
    return {
      key: day.toISOString(),
      isToday,
      weekend: isWeekend(day),
      label: showLabel ? (zoom.value === "day" ? format(day, "EEE d") : format(day, "d")) : "",
    }
  })
)

function barFor(task: GanttTask, start: Date, end: Date) {
  const offsetDays = differenceInCalendarDays(start, range.value.rangeStart)
  const durationDays = Math.max(1, differenceInCalendarDays(end, start) + 1)
  const leftPx = offsetDays * dayWidth.value + 2
  const widthPx = Math.max(dayWidth.value - 4, durationDays * dayWidth.value - 4)
  const progress = Math.max(0, Math.min(100, task.progress ?? 0))
  const tone = taskTones[task.color ?? "primary"]
  const isSelected = props.selectedTaskId === task.id
  const title = `${task.label} (${format(start, "MMM d")} – ${format(end, "MMM d")})${
    task.progress !== undefined ? ` · ${progress}%` : ""
  }${task.meta ? ` · ${task.meta}` : ""}`
  return { leftPx, widthPx, progress, tone, isSelected, title }
}

function selectTask(task: GanttTask) {
  props.onSelectTask?.(task)
}
</script>

<template>
  <div
    data-slot="gantt"
    :class="
      cn(
        'flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-xs',
        props.class
      )
    "
  >
    <!-- Top toolbar -->
    <div
      data-slot="gantt-toolbar"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2"
    >
      <div class="flex items-center gap-2 text-muted-foreground">
        <Calendar class="size-3.5 shrink-0" />
        <span class="font-medium text-foreground tabular-nums">
          {{ format(range.rangeStart, "MMM d") }} – {{ format(range.rangeEnd, "MMM d, yyyy") }}
        </span>
        <span class="text-[11px] text-muted-foreground tabular-nums">
          ({{ tasks.length }} {{ tasks.length === 1 ? "task" : "tasks" }})
        </span>
      </div>

      <div
        v-if="showZoomControls"
        role="group"
        aria-label="Timeline zoom"
        class="inline-flex items-center rounded-lg border border-border bg-background p-0.5"
      >
        <button
          v-for="level in zoomLevels"
          :key="level"
          type="button"
          :aria-pressed="zoom === level"
          :class="
            cn(
              'rounded-md px-2 py-0.5 text-[11px] font-medium capitalize transition-colors',
              zoom === level
                ? 'bg-muted text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            )
          "
          @click="setZoom(level)"
        >
          {{ level }}
        </button>
      </div>
    </div>

    <!-- Scrollable timeline body -->
    <div class="w-full overflow-x-auto">
      <div :style="{ minWidth: `${sidebarWidth + totalWidth}px` }">
        <!-- Timeline header -->
        <div class="flex border-b border-border bg-muted/25">
          <div
            class="sticky left-0 z-20 flex shrink-0 items-end border-r border-border bg-card px-3.5 py-2 font-medium text-muted-foreground"
            :style="{ width: `${sidebarWidth}px` }"
          >
            Task
          </div>

          <div class="relative flex flex-col" :style="{ width: `${totalWidth}px` }">
            <!-- Month row -->
            <div class="flex border-b border-border/60">
              <div
                v-for="span in monthSpans"
                :key="span.key"
                class="truncate border-r border-border/60 px-2 py-1 text-[11px] font-medium text-muted-foreground last:border-r-0"
                :style="{ width: `${span.width}px` }"
              >
                {{ span.label }}
              </div>
            </div>

            <!-- Day/Week tick row -->
            <div class="flex">
              <div
                v-for="tick in ticks"
                :key="tick.key"
                :class="
                  cn(
                    'flex h-6 shrink-0 items-center justify-center border-r border-border/40 text-[10px] tabular-nums last:border-r-0',
                    tick.weekend && 'bg-muted/40',
                    tick.isToday ? 'font-semibold text-primary' : 'text-muted-foreground'
                  )
                "
                :style="{ width: `${dayWidth}px` }"
              >
                {{ tick.label }}
              </div>
            </div>
          </div>
        </div>

        <!-- Rows -->
        <div class="relative divide-y divide-border/70">
          <!-- Background grid + today line overlay -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 z-0 flex"
            :style="{ left: `${sidebarWidth}px`, width: `${totalWidth}px` }"
          >
            <div
              v-for="tick in ticks"
              :key="tick.key"
              :class="
                cn(
                  'h-full shrink-0 border-r border-border/35 last:border-r-0',
                  tick.weekend && 'bg-muted/25'
                )
              "
              :style="{ width: `${dayWidth}px` }"
            />

            <div
              v-if="todayOffset !== null"
              data-slot="gantt-today-line"
              class="absolute inset-y-0 z-10 w-px bg-primary"
              :style="{ left: `${todayOffset}px` }"
            >
              <span class="absolute -top-1.5 -left-1 size-2 rounded-full bg-primary" />
            </div>
          </div>

          <template
            v-for="row in rows"
            :key="row.kind === 'group' ? `group-${row.group.id}` : row.task.id"
          >
            <div
              v-if="row.kind === 'group'"
              data-slot="gantt-group"
              class="relative z-10 flex h-8 items-center bg-muted/35"
            >
              <button
                type="button"
                :aria-expanded="!collapsedGroups.has(row.group.id)"
                class="sticky left-0 z-20 flex h-full shrink-0 items-center gap-1.5 border-r border-border bg-muted/60 px-3 text-left font-medium text-foreground backdrop-blur-xs hover:bg-muted"
                :style="{ width: `${sidebarWidth}px` }"
                @click="toggleGroup(row.group.id)"
              >
                <ChevronRight
                  v-if="collapsedGroups.has(row.group.id)"
                  class="size-3.5 shrink-0 text-muted-foreground"
                />
                <ChevronDown v-else class="size-3.5 shrink-0 text-muted-foreground" />
                <span class="truncate">{{ row.group.label }}</span>
                <span class="ml-auto text-[10px] font-normal text-muted-foreground tabular-nums">
                  {{ row.count }}
                </span>
              </button>
              <div :style="{ width: `${totalWidth}px` }" />
            </div>

            <div
              v-else
              data-slot="gantt-row"
              class="relative z-10 flex h-10 items-center transition-colors hover:bg-muted/25"
            >
              <div
                :class="
                  cn(
                    'sticky left-0 z-20 flex h-full shrink-0 items-center justify-between gap-2 border-r border-border bg-card px-3.5',
                    row.grouped && 'pl-7'
                  )
                "
                :style="{ width: `${sidebarWidth}px` }"
              >
                <span class="truncate font-medium text-foreground">{{ row.task.label }}</span>
                <span v-if="row.task.assignee" class="shrink-0 text-[10px] text-muted-foreground">
                  {{ row.task.assignee }}
                </span>
              </div>

              <div class="relative flex h-full items-center" :style="{ width: `${totalWidth}px` }">
                <template v-for="bar in [barFor(row.task, row.start, row.end)]" :key="row.task.id">
                  <button
                    type="button"
                    data-slot="gantt-bar"
                    :data-selected="bar.isSelected ? '' : undefined"
                    :title="bar.title"
                    :class="
                      cn(
                        'group/task absolute flex h-6 items-center overflow-hidden rounded-md border text-left transition-[box-shadow,transform] outline-none focus-visible:ring-2 focus-visible:ring-ring/60',
                        bar.tone.track,
                        bar.tone.border,
                        props.onSelectTask && 'cursor-pointer hover:shadow-xs',
                        bar.isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-card'
                      )
                    "
                    :style="{ left: `${bar.leftPx}px`, width: `${bar.widthPx}px` }"
                    @click="selectTask(row.task)"
                  >
                    <span
                      v-if="bar.progress > 0"
                      aria-hidden="true"
                      :class="
                        cn(
                          'absolute inset-y-0 left-0 opacity-30 transition-[width] duration-300',
                          bar.tone.fill
                        )
                      "
                      :style="{ width: `${bar.progress}%` }"
                    />
                    <span
                      aria-hidden="true"
                      :class="cn('absolute inset-y-0 left-0 w-1', bar.tone.fill)"
                    />
                    <span
                      :class="
                        cn('relative z-10 truncate pl-2.5 pr-2 text-[11px] font-medium', bar.tone.text)
                      "
                    >
                      {{ bar.widthPx >= 72 ? row.task.label : "" }}
                    </span>
                    <span
                      v-if="bar.widthPx >= 115 && row.task.progress !== undefined"
                      class="relative z-10 ml-auto pr-2 text-[10px] text-muted-foreground tabular-nums"
                    >
                      {{ bar.progress }}%
                    </span>
                  </button>
                </template>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
