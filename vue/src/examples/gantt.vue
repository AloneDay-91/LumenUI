<script setup lang="ts">
import { ref } from "vue"
import { Gantt, type GanttGroup, type GanttTask } from "@/components/ui/gantt"

const groups: GanttGroup[] = [
  { id: "design", label: "Design & Tokens" },
  { id: "engineering", label: "Core Engineering" },
  { id: "release", label: "Docs & Release" },
]

const tasks: GanttTask[] = [
  { id: "t1", groupId: "design", label: "Color & motion audit", start: "2026-11-02", end: "2026-11-07", progress: 100, color: "jade", assignee: "Alex" },
  { id: "t2", groupId: "design", label: "Data viz spec", start: "2026-11-06", end: "2026-11-12", progress: 100, color: "cyan", assignee: "Noa" },
  { id: "t3", groupId: "engineering", label: "Sparkline & BarList", start: "2026-11-10", end: "2026-11-17", progress: 100, color: "primary", assignee: "Sam" },
  { id: "t4", groupId: "engineering", label: "TreeTable & VirtualList", start: "2026-11-14", end: "2026-11-23", progress: 70, color: "indigo", assignee: "Sam" },
  { id: "t5", groupId: "engineering", label: "Gantt timeline", start: "2026-11-18", end: "2026-11-26", progress: 45, color: "orange", assignee: "Jules" },
  { id: "t6", groupId: "release", label: "Interactive docs & QA", start: "2026-11-22", end: "2026-11-29", progress: 25, color: "jade", assignee: "Alex" },
]

const selected = ref<GanttTask | null>(tasks[3] ?? null)
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <Gantt
      :groups="groups"
      :tasks="tasks"
      today="2026-11-19"
      :selected-task-id="selected?.id"
      @select-task="selected = $event"
    />
    <div
      v-if="selected"
      class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs"
    >
      <span class="font-medium text-foreground">{{ selected.label }}</span>
      <span class="text-muted-foreground tabular-nums">
        {{ String(selected.start) }} → {{ String(selected.end) }} · {{ selected.progress ?? 0 }}% complete{{ selected.assignee ? ` · ${selected.assignee}` : "" }}
      </span>
    </div>
  </div>
</template>
