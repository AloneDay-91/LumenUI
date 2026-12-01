<script setup lang="ts" generic="T = Record<string, unknown>">
import { computed, ref, type FunctionalComponent, type VNodeChild } from "vue"
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import {
  alignClass,
  collectAllSelectableIds,
  collectExpandableIds,
  collectSubtreeIds,
  flattenTree,
  type TreeTableColumn,
  type TreeTableRow,
} from "./types"

/**
 * Expandable hierarchical data table with depth indentation guides,
 * chevron toggles, expand/collapse all controls, and optional row selection.
 */
const props = withDefaults(
  defineProps<{
    rows: TreeTableRow<T>[]
    columns: TreeTableColumn<T>[]
    /** Initial expanded row IDs when uncontrolled. */
    defaultExpandedIds?: string[]
    /** Enable row selection checkboxes. */
    selectable?: boolean
    /** Initial selected row IDs when uncontrolled. */
    defaultSelectedIds?: string[]
    /** Show expand/collapse all toolbar and selection summary. */
    showToolbar?: boolean
    /** Horizontal indentation per depth level in pixels. */
    indentSize?: number
    /** Text displayed when `rows` is empty. */
    emptyState?: string
    class?: string
  }>(),
  {
    defaultExpandedIds: () => [],
    selectable: false,
    defaultSelectedIds: () => [],
    showToolbar: true,
    indentSize: 20,
    emptyState: "No rows to display.",
  }
)

/** Controlled expanded row IDs (`v-model:expandedIds`). */
const expandedModel = defineModel<string[] | undefined>("expandedIds", { default: undefined })
/** Controlled selected row IDs (`v-model:selectedIds`). */
const selectedModel = defineModel<string[] | undefined>("selectedIds", { default: undefined })

type CellSlotProps = {
  row: TreeTableRow<T>
  value: unknown
  depth: number
  isExpanded: boolean
  hasChildren: boolean
}

defineSlots<{
  [key: `cell-${string}`]: (props: CellSlotProps) => any
  [key: `header-${string}`]: (props: { column: TreeTableColumn<T> }) => any
  empty?: () => any
}>()

const RenderNode: FunctionalComponent<{ content: unknown }> = (p) =>
  (typeof p.content === "function" ? (p.content as () => VNodeChild)() : p.content) as any

const internalExpanded = ref<string[]>([...props.defaultExpandedIds])
const internalSelected = ref<string[]>([...props.defaultSelectedIds])

const expandedList = computed(() => expandedModel.value ?? internalExpanded.value)
const selectedList = computed(() => selectedModel.value ?? internalSelected.value)
const expandedSet = computed(() => new Set(expandedList.value))
const selectedSet = computed(() => new Set(selectedList.value))

function updateExpanded(next: string[]) {
  internalExpanded.value = next
  expandedModel.value = next
}
function updateSelected(next: string[]) {
  internalSelected.value = next
  selectedModel.value = next
}

const allExpandableIds = computed(() => collectExpandableIds(props.rows))
const allSelectableIds = computed(() => collectAllSelectableIds(props.rows))
const visibleRows = computed(() => flattenTree(props.rows, expandedSet.value))

const allExpanded = computed(
  () =>
    allExpandableIds.value.length > 0 &&
    allExpandableIds.value.every((id) => expandedSet.value.has(id))
)
const allSelected = computed(
  () =>
    allSelectableIds.value.length > 0 &&
    allSelectableIds.value.every((id) => selectedSet.value.has(id))
)

function toggleExpand(id: string) {
  const next = new Set(expandedSet.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  updateExpanded(Array.from(next))
}

function toggleSelectRow(row: TreeTableRow<T>, checked: boolean) {
  const next = new Set(selectedSet.value)
  for (const id of collectSubtreeIds(row)) {
    if (checked) next.add(id)
    else next.delete(id)
  }
  updateSelected(Array.from(next))
}

function toggleSelectAll(checked: boolean) {
  updateSelected(checked ? allSelectableIds.value : [])
}

function cellValue(col: TreeTableColumn<T>, row: TreeTableRow<T>, meta: { depth: number; isExpanded: boolean; hasChildren: boolean }) {
  if (col.cell) return col.cell(row, meta)
  if (col.accessorKey !== undefined) return (row.data as Record<PropertyKey, unknown>)[col.accessorKey as PropertyKey]
  return null
}

function rawValue(col: TreeTableColumn<T>, row: TreeTableRow<T>) {
  return col.accessorKey !== undefined
    ? (row.data as Record<PropertyKey, unknown>)[col.accessorKey as PropertyKey]
    : undefined
}

function colWidth(col: TreeTableColumn<T>) {
  if (col.width === undefined) return undefined
  return { width: typeof col.width === "number" ? `${col.width}px` : col.width }
}

const toggleClass =
  "inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
</script>

<template>
  <div data-slot="tree-table" :class="cn('flex w-full flex-col gap-2', props.class)">
    <div
      v-if="showToolbar && (allExpandableIds.length > 0 || selectable)"
      data-slot="tree-table-toolbar"
      class="flex flex-wrap items-center justify-between gap-2"
    >
      <div class="flex items-center gap-1.5">
        <template v-if="allExpandableIds.length > 0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="allExpanded"
            @click="updateExpanded(allExpandableIds)"
          >
            <ChevronsUpDown data-icon="inline-start" class="size-3.5" />
            Expand all
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="expandedList.length === 0"
            @click="updateExpanded([])"
          >
            <ChevronsDownUp data-icon="inline-start" class="size-3.5" />
            Collapse all
          </Button>
        </template>
      </div>

      <span v-if="selectable" class="text-xs text-muted-foreground tabular-nums">
        {{ selectedList.length }} of {{ allSelectableIds.length }} selected
      </span>
    </div>

    <div class="relative w-full min-w-0 overflow-x-auto rounded-2xl border border-border bg-card">
      <table data-slot="table" role="treegrid" class="w-full border-separate border-spacing-0 text-xs">
        <thead class="bg-muted/40">
          <tr>
            <th v-if="selectable" class="h-9 w-10 border-b border-border px-3.5 text-left align-middle">
              <Checkbox
                aria-label="Select all rows"
                :model-value="allSelected"
                @update:model-value="(checked) => toggleSelectAll(Boolean(checked))"
              />
            </th>
            <th
              v-for="col in columns"
              :key="col.id"
              :style="colWidth(col)"
              :class="
                cn(
                  'h-9 border-b border-border px-4 align-middle text-xs font-medium text-muted-foreground',
                  alignClass[col.align ?? 'left'],
                  col.className
                )
              "
            >
              <slot :name="`header-${col.id}`" :column="col">
                <RenderNode :content="col.header" />
              </slot>
            </th>
          </tr>
        </thead>

        <tbody class="[&_tr:last-child_td]:border-b-0">
          <tr v-if="visibleRows.length === 0">
            <td
              :colspan="columns.length + (selectable ? 1 : 0)"
              class="px-4 py-8 text-center text-muted-foreground"
            >
              <slot name="empty">{{ emptyState }}</slot>
            </td>
          </tr>
          <template v-else>
            <tr
              v-for="{ row, depth, hasChildren, isExpanded } in visibleRows"
              :key="row.id"
              data-slot="tree-table-row"
              :data-state="selectedSet.has(row.id) ? 'selected' : undefined"
              :aria-level="depth + 1"
              :aria-expanded="hasChildren ? isExpanded : undefined"
              :class="
                cn(
                  'transition-colors hover:bg-muted/45 data-[state=selected]:bg-primary/6',
                  row.disabled && 'opacity-55'
                )
              "
            >
              <td v-if="selectable" class="border-b border-border px-3.5 py-2.5 align-middle">
                <Checkbox
                  :aria-label="`Select row ${row.id}`"
                  :disabled="row.disabled"
                  :model-value="selectedSet.has(row.id)"
                  @update:model-value="(checked) => toggleSelectRow(row, Boolean(checked))"
                />
              </td>

              <td
                v-for="(col, colIdx) in columns"
                :key="col.id"
                :class="
                  cn(
                    'border-b border-border px-4 py-2.5 align-middle',
                    alignClass[col.align ?? 'left'],
                    col.className
                  )
                "
              >
                <div
                  v-if="colIdx === 0"
                  class="relative flex items-center gap-1.5"
                  :style="{ paddingLeft: `${depth * indentSize}px` }"
                >
                  <span
                    v-for="level in depth"
                    :key="level"
                    aria-hidden="true"
                    class="pointer-events-none absolute -top-2.5 -bottom-2.5 w-px bg-border/75"
                    :style="{ left: `${(level - 1) * indentSize + 9}px` }"
                  />

                  <button
                    v-if="hasChildren"
                    type="button"
                    data-slot="tree-table-toggle"
                    :aria-label="isExpanded ? 'Collapse row' : 'Expand row'"
                    :aria-expanded="isExpanded"
                    :class="toggleClass"
                    @click="toggleExpand(row.id)"
                  >
                    <ChevronRight
                      :class="cn('size-3.5 transition-transform duration-150', isExpanded && 'rotate-90')"
                    />
                  </button>
                  <span v-else aria-hidden="true" class="inline-block size-5 shrink-0" />

                  <div class="min-w-0 flex-1">
                    <slot
                      :name="`cell-${col.id}`"
                      :row="row"
                      :value="rawValue(col, row)"
                      :depth="depth"
                      :is-expanded="isExpanded"
                      :has-children="hasChildren"
                    >
                      <RenderNode :content="cellValue(col, row, { depth, isExpanded, hasChildren })" />
                    </slot>
                  </div>
                </div>
                <slot
                  v-else
                  :name="`cell-${col.id}`"
                  :row="row"
                  :value="rawValue(col, row)"
                  :depth="depth"
                  :is-expanded="isExpanded"
                  :has-children="hasChildren"
                >
                  <RenderNode :content="cellValue(col, row, { depth, isExpanded, hasChildren })" />
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
