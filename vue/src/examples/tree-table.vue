<script setup lang="ts">
import { FileCode, Folder } from "@lucide/vue"
import { Badge } from "@/components/ui/badge"
import { TreeTable, type TreeTableColumn, type TreeTableRow } from "@/components/ui/tree-table"

type FileEntry = {
  name: string
  kind: "folder" | "file"
  size: string
  owner: string
  status: "Ready" | "Draft" | "Review"
}

const rows: TreeTableRow<FileEntry>[] = [
  {
    id: "src",
    data: { name: "src", kind: "folder", size: "148 KB", owner: "Core", status: "Ready" },
    children: [
      {
        id: "components",
        data: { name: "components/ui", kind: "folder", size: "92 KB", owner: "Design", status: "Ready" },
        children: [
          { id: "sparkline", data: { name: "Sparkline.vue", kind: "file", size: "7.4 KB", owner: "Sam", status: "Ready" } },
          { id: "gantt", data: { name: "Gantt.vue", kind: "file", size: "12.8 KB", owner: "Jules", status: "Review" } },
          { id: "treetable", data: { name: "TreeTable.vue", kind: "file", size: "9.6 KB", owner: "Alex", status: "Ready" } },
        ],
      },
      {
        id: "lib",
        data: { name: "lib", kind: "folder", size: "18 KB", owner: "Core", status: "Ready" },
        children: [
          { id: "utils", data: { name: "utils.ts", kind: "file", size: "1.2 KB", owner: "Sam", status: "Ready" } },
        ],
      },
    ],
  },
  {
    id: "docs",
    data: { name: "docs", kind: "folder", size: "64 KB", owner: "DX", status: "Draft" },
    children: [
      { id: "changelog", data: { name: "changelog.mdx", kind: "file", size: "8.1 KB", owner: "Noa", status: "Draft" } },
    ],
  },
]

const columns: TreeTableColumn<FileEntry>[] = [
  { id: "name", header: "Name" },
  { id: "owner", header: "Owner", accessorKey: "owner", className: "text-muted-foreground" },
  { id: "status", header: "Status" },
  { id: "size", header: "Size", accessorKey: "size", align: "right", className: "text-muted-foreground tabular-nums" },
]

const statusColor = { Ready: "jade", Review: "orange", Draft: "gray" } as const
</script>

<template>
  <div class="w-full max-w-2xl">
    <TreeTable :rows="rows" :columns="columns" :default-expanded-ids="['src', 'components']" selectable>
      <template #cell-name="{ row }">
        <span class="inline-flex items-center gap-1.5 font-medium text-foreground">
          <Folder v-if="row.data.kind === 'folder'" class="size-3.5 shrink-0 text-primary" />
          <FileCode v-else class="size-3.5 shrink-0 text-muted-foreground" />
          <span class="truncate">{{ row.data.name }}</span>
        </span>
      </template>
      <template #cell-status="{ row }">
        <Badge :color="statusColor[row.data.status]">{{ row.data.status }}</Badge>
      </template>
    </TreeTable>
  </div>
</template>
