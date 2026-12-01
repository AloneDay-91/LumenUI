import type { HTMLAttributes } from "vue"

export { default as Gantt } from "./Gantt.vue"

export type GanttColor = "primary" | "jade" | "orange" | "crimson" | "indigo" | "cyan"
export type GanttZoom = "day" | "week" | "month"

export type GanttTask = {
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

export type GanttGroup = {
  id: string
  label: string
  /** Initial collapsed state. */
  collapsed?: boolean
}

export type GanttProps = {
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
  /** Called when a task bar is clicked (also bound by `@select-task`). */
  onSelectTask?: (task: GanttTask) => void
  /** Show the vertical today marker line. */
  showTodayLine?: boolean
  /** Show the Day / Week / Month zoom switcher in the header. */
  showZoomControls?: boolean
  /** Width of the sticky task label column in pixels. */
  sidebarWidth?: number
  class?: HTMLAttributes["class"]
}
