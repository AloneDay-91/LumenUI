"use client"

import * as React from "react"
import { addDays } from "date-fns"
import {
  FileCodeIcon,
  FolderIcon,
  GlobeIcon,
  SearchIcon,
  Share2Icon,
  TerminalIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { BarList, type BarListItem } from "@/components/ui/BarList"
import { Button } from "@/components/ui/Button"
import { Gantt, type GanttGroup, type GanttTask } from "@/components/ui/Gantt"
import {
  Sparkline,
  type SparklineColor,
  type SparklineVariant,
} from "@/components/ui/Sparkline"
import {
  TreeTable,
  type TreeTableColumn,
  type TreeTableRow,
} from "@/components/ui/TreeTable"
import { UptimeBar, type UptimeDay } from "@/components/ui/UptimeBar"
import { VirtualList, type VirtualListHandle } from "@/components/ui/VirtualList"

/* Sparkline ---------------------------------------------------------------- */

const sparkMetrics: {
  label: string
  value: string
  delta: string
  color: SparklineColor
  variant: SparklineVariant
  data: number[]
  labels: string[]
}[] = [
  {
    label: "Requests / min",
    value: "14,280",
    delta: "+12.4%",
    color: "primary",
    variant: "area",
    data: [9200, 9800, 10400, 10100, 11200, 11900, 12450, 12100, 13400, 13850, 14120, 14280],
    labels: ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"],
  },
  {
    label: "P95 latency",
    value: "42 ms",
    delta: "-8.1%",
    color: "jade",
    variant: "line",
    data: [62, 58, 55, 61, 52, 49, 47, 51, 46, 44, 43, 42],
    labels: ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"],
  },
  {
    label: "Error budget burn",
    value: "0.18%",
    delta: "+0.04%",
    color: "orange",
    variant: "bar",
    data: [4, 6, 3, 9, 5, 4, 12, 8, 6, 5, 7, 4],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
  },
]

export function SparklineDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
      {sparkMetrics.map((metric) => (
        <div
          key={metric.label}
          className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] text-muted-foreground">{metric.label}</div>
              <div className="text-base font-medium tracking-tight text-foreground tabular-nums">
                {metric.value}
              </div>
            </div>
            <Badge color={metric.color === "primary" ? "indigo" : metric.color}>
              {metric.delta}
            </Badge>
          </div>
          <Sparkline
            data={metric.data}
            labels={metric.labels}
            variant={metric.variant}
            color={metric.color}
            width="100%"
            height={44}
            smooth={metric.variant !== "bar"}
            showEndDot={metric.variant === "line"}
            aria-label={metric.label}
          />
        </div>
      ))}
    </div>
  )
}

/* BarList ------------------------------------------------------------------ */

const trafficSources: BarListItem[] = [
  {
    key: "direct",
    name: "Direct / Bookmarks",
    value: 18420,
    icon: <GlobeIcon />,
    href: "#direct",
    meta: "42%",
  },
  {
    key: "search",
    name: "Organic Search",
    value: 12890,
    icon: <SearchIcon />,
    href: "#search",
    meta: "29%",
  },
  {
    key: "github",
    name: "github.com/AloneDay-91",
    value: 7410,
    icon: <TerminalIcon />,
    href: "https://github.com/AloneDay-91/LumenUI",
    target: "_blank",
    meta: "17%",
  },
  {
    key: "social",
    name: "Social Referrals",
    value: 3920,
    icon: <Share2Icon />,
    meta: "9%",
  },
  {
    key: "docs",
    name: "Changelog & RSS",
    value: 1340,
    icon: <FileCodeIcon />,
    meta: "3%",
  },
]

export function BarListDemo() {
  const [sortOrder, setSortOrder] = React.useState<"descending" | "ascending">(
    "descending"
  )

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">Top referrers (30 days)</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setSortOrder((prev) =>
              prev === "descending" ? "ascending" : "descending"
            )
          }
        >
          Sort: {sortOrder === "descending" ? "Highest" : "Lowest"}
        </Button>
      </div>
      <BarList
        data={trafficSources}
        color="indigo"
        sortOrder={sortOrder}
        valueFormatter={(v) => `${v.toLocaleString()} visits`}
      />
    </div>
  )
}

/* UptimeBar ---------------------------------------------------------------- */

function buildUptimeDays(count: number): UptimeDay[] {
  const end = new Date(2026, 10, 28)
  const start = addDays(end, -(count - 1))
  return Array.from({ length: count }, (_, idx) => {
    const date = addDays(start, idx)
    if (idx === count - 19) {
      return {
        date,
        status: "outage",
        uptime: 96.42,
        duration: "51m downtime",
        note: "Elevated 5xx errors in eu-west-1 edge routing.",
      }
    }
    if (idx === count - 11 || idx === count - 4) {
      return {
        date,
        status: "degraded",
        uptime: 99.31,
        duration: "10m latency spike",
        note: "Database read replica failover caused brief tail latency.",
      }
    }
    if (idx === count - 26) {
      return {
        date,
        status: "maintenance",
        uptime: 100,
        note: "Scheduled zero-downtime Postgres minor version upgrade.",
      }
    }
    return {
      date,
      status: "operational",
      uptime: 100,
    }
  })
}

export function UptimeBarDemo() {
  const [range, setRange] = React.useState<30 | 60 | 90>(60)
  const days = React.useMemo(() => buildUptimeDays(range), [range])

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-end gap-1">
        {([30, 60, 90] as const).map((n) => (
          <Button
            key={n}
            type="button"
            variant={range === n ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setRange(n)}
          >
            {n}d
          </Button>
        ))}
      </div>
      <UptimeBar
        title="API Gateway — api.planarui.dev"
        days={days}
        showLegend
      />
    </div>
  )
}

/* Gantt -------------------------------------------------------------------- */

const ganttGroups: GanttGroup[] = [
  { id: "design", label: "Design & Tokens" },
  { id: "engineering", label: "Core Engineering" },
  { id: "release", label: "Docs & Release" },
]

const ganttTasks: GanttTask[] = [
  {
    id: "t1",
    groupId: "design",
    label: "Color & motion audit",
    start: "2026-11-02",
    end: "2026-11-07",
    progress: 100,
    color: "jade",
    assignee: "Alex",
  },
  {
    id: "t2",
    groupId: "design",
    label: "Data viz spec",
    start: "2026-11-06",
    end: "2026-11-12",
    progress: 100,
    color: "cyan",
    assignee: "Noa",
  },
  {
    id: "t3",
    groupId: "engineering",
    label: "Sparkline & BarList",
    start: "2026-11-10",
    end: "2026-11-17",
    progress: 100,
    color: "primary",
    assignee: "Sam",
  },
  {
    id: "t4",
    groupId: "engineering",
    label: "TreeTable & VirtualList",
    start: "2026-11-14",
    end: "2026-11-23",
    progress: 70,
    color: "indigo",
    assignee: "Sam",
  },
  {
    id: "t5",
    groupId: "engineering",
    label: "Gantt timeline",
    start: "2026-11-18",
    end: "2026-11-26",
    progress: 45,
    color: "orange",
    assignee: "Jules",
  },
  {
    id: "t6",
    groupId: "release",
    label: "Interactive docs & QA",
    start: "2026-11-22",
    end: "2026-11-29",
    progress: 25,
    color: "jade",
    assignee: "Alex",
  },
]

export function GanttDemo() {
  const [selected, setSelected] = React.useState<GanttTask | null>(ganttTasks[3])

  return (
    <div className="flex w-full flex-col gap-3">
      <Gantt
        groups={ganttGroups}
        tasks={ganttTasks}
        today="2026-11-19"
        selectedTaskId={selected?.id}
        onSelectTask={setSelected}
      />
      {selected ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs">
          <span className="font-medium text-foreground">{selected.label}</span>
          <span className="text-muted-foreground tabular-nums">
            {String(selected.start)} → {String(selected.end)} ·{" "}
            {selected.progress ?? 0}% complete
            {selected.assignee ? ` · ${selected.assignee}` : ""}
          </span>
        </div>
      ) : null}
    </div>
  )
}

/* TreeTable ---------------------------------------------------------------- */

type FileEntry = {
  name: string
  kind: "folder" | "file"
  size: string
  owner: string
  status: "Ready" | "Draft" | "Review"
}

const treeRows: TreeTableRow<FileEntry>[] = [
  {
    id: "src",
    data: { name: "src", kind: "folder", size: "148 KB", owner: "Core", status: "Ready" },
    children: [
      {
        id: "components",
        data: {
          name: "components/ui",
          kind: "folder",
          size: "92 KB",
          owner: "Design",
          status: "Ready",
        },
        children: [
          {
            id: "sparkline",
            data: {
              name: "Sparkline.tsx",
              kind: "file",
              size: "7.4 KB",
              owner: "Sam",
              status: "Ready",
            },
          },
          {
            id: "gantt",
            data: {
              name: "Gantt.tsx",
              kind: "file",
              size: "12.8 KB",
              owner: "Jules",
              status: "Review",
            },
          },
          {
            id: "treetable",
            data: {
              name: "TreeTable.tsx",
              kind: "file",
              size: "9.6 KB",
              owner: "Alex",
              status: "Ready",
            },
          },
        ],
      },
      {
        id: "lib",
        data: { name: "lib", kind: "folder", size: "18 KB", owner: "Core", status: "Ready" },
        children: [
          {
            id: "utils",
            data: { name: "utils.ts", kind: "file", size: "1.2 KB", owner: "Sam", status: "Ready" },
          },
        ],
      },
    ],
  },
  {
    id: "docs",
    data: { name: "docs", kind: "folder", size: "64 KB", owner: "DX", status: "Draft" },
    children: [
      {
        id: "changelog",
        data: {
          name: "changelog.mdx",
          kind: "file",
          size: "8.1 KB",
          owner: "Noa",
          status: "Draft",
        },
      },
    ],
  },
]

const treeColumns: TreeTableColumn<FileEntry>[] = [
  {
    id: "name",
    header: "Name",
    cell: (row) => (
      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
        {row.data.kind === "folder" ? (
          <FolderIcon className="size-3.5 shrink-0 text-primary" />
        ) : (
          <FileCodeIcon className="size-3.5 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate">{row.data.name}</span>
      </span>
    ),
  },
  {
    id: "owner",
    header: "Owner",
    accessorKey: "owner",
    className: "text-muted-foreground",
  },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <Badge
        color={
          row.data.status === "Ready"
            ? "jade"
            : row.data.status === "Review"
              ? "orange"
              : "gray"
        }
      >
        {row.data.status}
      </Badge>
    ),
  },
  {
    id: "size",
    header: "Size",
    accessorKey: "size",
    align: "right",
    className: "text-muted-foreground tabular-nums",
  },
]

export function TreeTableDemo() {
  return (
    <div className="w-full max-w-2xl">
      <TreeTable
        rows={treeRows}
        columns={treeColumns}
        defaultExpandedIds={["src", "components"]}
        selectable
      />
    </div>
  )
}

/* VirtualList -------------------------------------------------------------- */

type LogEntry = {
  id: number
  level: "INFO" | "WARN" | "ERROR"
  service: string
  message: string
  latencyMs: number
}

const services = ["edge-router", "auth-api", "billing-worker", "search-index", "webhooks"]
const messages = [
  "Request completed successfully",
  "Cache miss — revalidated from origin",
  "Rate limit threshold at 80%",
  "Upstream timeout after retry",
  "Session token refreshed",
]

const logItems: LogEntry[] = Array.from({ length: 10000 }, (_, i) => {
  const level: LogEntry["level"] =
    i % 37 === 0 ? "ERROR" : i % 11 === 0 ? "WARN" : "INFO"
  return {
    id: i + 1,
    level,
    service: services[i % services.length],
    message: messages[i % messages.length],
    latencyMs: 8 + ((i * 17) % 140),
  }
})

export function VirtualListDemo() {
  const listRef = React.useRef<VirtualListHandle>(null)
  const [range, setRange] = React.useState({ startIndex: 0, endIndex: 12 })

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground tabular-nums">
          10,000 rows · rendering #{range.startIndex + 1}–#{range.endIndex + 1}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => listRef.current?.scrollToIndex(0, "start")}
          >
            Top
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => listRef.current?.scrollToIndex(4999, "center")}
          >
            Jump to #5,000
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => listRef.current?.scrollToIndex(9999, "end")}
          >
            Bottom
          </Button>
        </div>
      </div>

      <VirtualList
        ref={listRef}
        items={logItems}
        itemHeight={40}
        height={280}
        overscan={6}
        aria-label="Live event stream"
        getItemKey={(item) => item.id}
        onScrollChange={(_, nextRange) => setRange(nextRange)}
        renderItem={(item) => (
          <div className="flex h-full items-center gap-3 border-b border-border/60 px-3.5 text-xs hover:bg-muted/40">
            <span className="w-14 shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
              #{item.id}
            </span>
            <Badge
              color={
                item.level === "ERROR"
                  ? "crimson"
                  : item.level === "WARN"
                    ? "orange"
                    : "jade"
              }
            >
              {item.level}
            </Badge>
            <span className="w-28 shrink-0 truncate font-medium text-foreground">
              {item.service}
            </span>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">
              {item.message}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
              {item.latencyMs} ms
            </span>
          </div>
        )}
      />
    </div>
  )
}
