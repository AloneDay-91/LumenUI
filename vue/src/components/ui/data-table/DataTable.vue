<script setup lang="ts" generic="Row">
import { computed, ref, type FunctionalComponent, type HTMLAttributes, type VNodeChild } from "vue"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/ui/search-input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import {
  alignClass,
  compare,
  readValue,
  type DataTableColumn,
  type DataTableLabels,
  type DataTableSort,
  type DataTableValue,
} from "./types"

/**
 * Table with sortable columns, a filter field, and pages. Sorting and
 * filtering run in the browser. Other attributes land on the wrapper.
 */
const props = withDefaults(
  defineProps<{
    columns: DataTableColumn<Row>[]
    data: Row[]
    getRowId?: (row: Row, index: number) => string
    /** Adds a search field that matches every column's accessor value. */
    filterable?: boolean
    filterPlaceholder?: string
    filterLabel?: string
    /** Rows per page. Leave unset to show every row. */
    pageSize?: number
    defaultSort?: DataTableSort
    /** Shown when no row matches. The `#empty` slot takes rich content. */
    emptyMessage?: string
    labels?: DataTableLabels
    class?: HTMLAttributes["class"]
  }>(),
  {
    getRowId: (_row: unknown, index: number) => String(index),
    filterable: false,
    filterPlaceholder: "Filter…",
    filterLabel: "Filter rows",
    pageSize: undefined,
    defaultSort: undefined,
    emptyMessage: "No results.",
    labels: () => ({}),
  },
)

defineSlots<{
  [key: `cell-${string}`]: (props: { row: Row; value: DataTableValue }) => any
  [key: `header-${string}`]: (props: { column: DataTableColumn<Row> }) => any
  /** Extra controls next to the filter. */
  toolbar?: () => any
  empty?: () => any
}>()

const RenderNode: FunctionalComponent<{ content: unknown }> = (p) =>
  (typeof p.content === "function" ? (p.content as () => VNodeChild)() : p.content) as any

const query = ref("")
const sort = ref<DataTableSort | undefined>(props.defaultSort)
const page = ref(0)

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase()
  if (!needle) return props.data
  return props.data.filter((row) =>
    props.columns.some((column) => {
      const value = readValue(row, column)
      return value != null && String(value).toLowerCase().includes(needle)
    }),
  )
})

const sorted = computed(() => {
  const current = sort.value
  const column = current && props.columns.find((entry) => entry.id === current.id)
  if (!current || !column) return filtered.value
  const factor = current.direction === "asc" ? 1 : -1
  return [...filtered.value].sort((a, b) => compare(readValue(a, column), readValue(b, column)) * factor)
})

const pageCount = computed(() => (props.pageSize ? Math.max(1, Math.ceil(sorted.value.length / props.pageSize)) : 1))
const currentPage = computed(() => Math.min(page.value, pageCount.value - 1))
const rows = computed(() =>
  props.pageSize
    ? sorted.value.slice(currentPage.value * props.pageSize, (currentPage.value + 1) * props.pageSize)
    : sorted.value,
)

function toggleSort(id: string) {
  const previous = sort.value
  if (!previous || previous.id !== id) sort.value = { id, direction: "asc" }
  else if (previous.direction === "asc") sort.value = { id, direction: "desc" }
  else sort.value = undefined
}

function onQuery(next: string) {
  query.value = next
  page.value = 0
}

const pageText = computed(() =>
  (props.labels.page ?? ((p: number, count: number, total: number) => `Page ${p} of ${count} · ${total} rows`))(
    currentPage.value + 1,
    pageCount.value,
    sorted.value.length,
  ),
)

function activeOf(column: DataTableColumn<Row>) {
  return sort.value?.id === column.id ? sort.value.direction : undefined
}

function ariaSort(column: DataTableColumn<Row>) {
  const active = activeOf(column)
  return active === "asc" ? "ascending" : active === "desc" ? "descending" : undefined
}

function cellContent(row: Row, column: DataTableColumn<Row>): VNodeChild {
  return column.cell ? column.cell(row) : String(readValue(row, column) ?? "")
}

const sortButtonClass =
  "-mx-2 inline-flex h-6 items-center gap-1 rounded-xl px-2 font-medium outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
</script>

<template>
  <div data-slot="data-table" :class="cn('flex flex-col gap-3', props.class)">
    <div v-if="filterable || $slots.toolbar" data-slot="data-table-toolbar" class="flex flex-wrap items-center gap-2">
      <SearchInput
        v-if="filterable"
        class="max-w-64"
        :model-value="query"
        :placeholder="filterPlaceholder"
        :aria-label="filterLabel"
        @update:model-value="onQuery"
      />
      <slot name="toolbar" />
    </div>

    <Table>
      <TableHeader>
        <TableRow>
          <TableHead
            v-for="column in columns"
            :key="column.id"
            :aria-sort="ariaSort(column)"
            :class="cn(alignClass[column.align ?? 'start'], column.className)"
          >
            <button
              v-if="column.sortable"
              type="button"
              :class="
                cn(sortButtonClass, activeOf(column) && 'text-foreground', column.align === 'end' && 'flex-row-reverse')
              "
              @click="toggleSort(column.id)"
            >
              <slot :name="`header-${column.id}`" :column="column">
                <RenderNode :content="column.header" />
              </slot>
              <ArrowUp v-if="activeOf(column) === 'asc'" aria-hidden="true" class="size-3" />
              <ArrowDown v-else-if="activeOf(column) === 'desc'" aria-hidden="true" class="size-3" />
              <ChevronsUpDown v-else aria-hidden="true" class="size-3 opacity-50" />
            </button>
            <slot v-else :name="`header-${column.id}`" :column="column">
              <RenderNode :content="column.header" />
            </slot>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-if="rows.length === 0" class="hover:bg-transparent">
          <TableCell :colspan="columns.length" class="h-24 text-center text-muted-foreground">
            <slot name="empty">{{ emptyMessage }}</slot>
          </TableCell>
        </TableRow>
        <template v-else>
          <TableRow v-for="(row, index) in rows" :key="getRowId(row, index)">
            <TableCell
              v-for="column in columns"
              :key="column.id"
              :class="cn(alignClass[column.align ?? 'start'], column.className)"
            >
              <slot :name="`cell-${column.id}`" :row="row" :value="readValue(row, column)">
                <RenderNode :content="cellContent(row, column)" />
              </slot>
            </TableCell>
          </TableRow>
        </template>
      </TableBody>
    </Table>

    <div v-if="pageSize" data-slot="data-table-pagination" class="flex items-center justify-between gap-3">
      <p class="m-0 text-xs text-muted-foreground tabular-nums" aria-live="polite">
        {{ pageText }}
      </p>
      <div class="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          :aria-label="labels.previous ?? 'Previous page'"
          :disabled="currentPage === 0"
          @click="page = currentPage - 1"
        >
          <ChevronLeft class="rtl:rotate-180" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          :aria-label="labels.next ?? 'Next page'"
          :disabled="currentPage >= pageCount - 1"
          @click="page = currentPage + 1"
        >
          <ChevronRight class="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  </div>
</template>
