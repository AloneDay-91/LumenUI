"use client"

import * as React from "react"
import { ChevronRightIcon, ChevronsDownUpIcon, ChevronsUpDownIcon } from "lucide-react"

import { Button } from "@/components/ui/Button"
import { Checkbox } from "@/components/ui/Checkbox"
import { cn } from "@/lib/utils"

type TreeTableRow<T = Record<string, unknown>> = {
  id: string
  data: T
  children?: TreeTableRow<T>[]
  disabled?: boolean
}

type TreeTableColumn<T = Record<string, unknown>> = {
  id: string
  header: React.ReactNode
  /** Property key on `row.data` used when `cell` is omitted. */
  accessorKey?: keyof T
  /** Custom cell renderer with hierarchy metadata. */
  cell?: (
    row: TreeTableRow<T>,
    meta: { depth: number; isExpanded: boolean; hasChildren: boolean }
  ) => React.ReactNode
  align?: "left" | "center" | "right"
  width?: string | number
  className?: string
}

type TreeTableProps<T = Record<string, unknown>> = {
  rows: TreeTableRow<T>[]
  columns: TreeTableColumn<T>[]
  /** Controlled expanded row IDs. */
  expandedIds?: string[]
  /** Initial expanded row IDs when uncontrolled. */
  defaultExpandedIds?: string[]
  /** Called whenever expanded row IDs change. */
  onExpandedIdsChange?: (ids: string[]) => void
  /** Enable row selection checkboxes. */
  selectable?: boolean
  /** Controlled selected row IDs. */
  selectedIds?: string[]
  /** Initial selected row IDs when uncontrolled. */
  defaultSelectedIds?: string[]
  /** Called whenever selected row IDs change. */
  onSelectedIdsChange?: (ids: string[]) => void
  /** Show expand/collapse all toolbar and selection summary. */
  showToolbar?: boolean
  /** Horizontal indentation per depth level in pixels. */
  indentSize?: number
  /** Content displayed when `rows` is empty. */
  emptyState?: React.ReactNode
  className?: string
}

type FlattenedRow<T> = {
  row: TreeTableRow<T>
  depth: number
  hasChildren: boolean
  isExpanded: boolean
}

function collectExpandableIds<T>(rows: TreeTableRow<T>[]): string[] {
  const ids: string[] = []
  const visit = (list: TreeTableRow<T>[]) => {
    for (const item of list) {
      if (item.children && item.children.length > 0) {
        ids.push(item.id)
        visit(item.children)
      }
    }
  }
  visit(rows)
  return ids
}

function collectAllSelectableIds<T>(rows: TreeTableRow<T>[]): string[] {
  const ids: string[] = []
  const visit = (list: TreeTableRow<T>[]) => {
    for (const item of list) {
      if (!item.disabled) ids.push(item.id)
      if (item.children && item.children.length > 0) visit(item.children)
    }
  }
  visit(rows)
  return ids
}

function collectSubtreeIds<T>(row: TreeTableRow<T>): string[] {
  const ids: string[] = []
  const visit = (node: TreeTableRow<T>) => {
    if (!node.disabled) ids.push(node.id)
    if (node.children) {
      for (const child of node.children) visit(child)
    }
  }
  visit(row)
  return ids
}

function flattenTree<T>(
  rows: TreeTableRow<T>[],
  expandedSet: Set<string>,
  depth = 0
): FlattenedRow<T>[] {
  const result: FlattenedRow<T>[] = []
  for (const row of rows) {
    const hasChildren = Boolean(row.children && row.children.length > 0)
    const isExpanded = hasChildren && expandedSet.has(row.id)
    result.push({ row, depth, hasChildren, isExpanded })
    if (isExpanded && row.children) {
      result.push(...flattenTree(row.children, expandedSet, depth + 1))
    }
  }
  return result
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
}

/**
 * Expandable hierarchical data table with depth indentation guides,
 * chevron toggles, expand/collapse all controls, and optional row selection.
 */
function TreeTable<T = Record<string, unknown>>({
  rows,
  columns,
  expandedIds: expandedProp,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  selectable = false,
  selectedIds: selectedProp,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  showToolbar = true,
  indentSize = 20,
  emptyState = "No rows to display.",
  className,
}: TreeTableProps<T>) {
  const [internalExpanded, setInternalExpanded] =
    React.useState<string[]>(defaultExpandedIds)
  const [internalSelected, setInternalSelected] =
    React.useState<string[]>(defaultSelectedIds)

  const expandedList = expandedProp ?? internalExpanded
  const selectedList = selectedProp ?? internalSelected

  const expandedSet = React.useMemo(() => new Set(expandedList), [expandedList])
  const selectedSet = React.useMemo(() => new Set(selectedList), [selectedList])

  const updateExpanded = (next: string[]) => {
    if (expandedProp === undefined) setInternalExpanded(next)
    onExpandedIdsChange?.(next)
  }

  const updateSelected = (next: string[]) => {
    if (selectedProp === undefined) setInternalSelected(next)
    onSelectedIdsChange?.(next)
  }

  const allExpandableIds = React.useMemo(() => collectExpandableIds(rows), [rows])
  const allSelectableIds = React.useMemo(() => collectAllSelectableIds(rows), [rows])
  const visibleRows = React.useMemo(
    () => flattenTree(rows, expandedSet),
    [rows, expandedSet]
  )

  const allExpanded =
    allExpandableIds.length > 0 &&
    allExpandableIds.every((id) => expandedSet.has(id))
  const allSelected =
    allSelectableIds.length > 0 &&
    allSelectableIds.every((id) => selectedSet.has(id))

  const toggleExpand = (id: string) => {
    const next = new Set(expandedSet)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    updateExpanded(Array.from(next))
  }

  const toggleSelectRow = (row: TreeTableRow<T>, checked: boolean) => {
    const next = new Set(selectedSet)
    const subtree = collectSubtreeIds(row)
    for (const id of subtree) {
      if (checked) next.add(id)
      else next.delete(id)
    }
    updateSelected(Array.from(next))
  }

  const toggleSelectAll = (checked: boolean) => {
    updateSelected(checked ? allSelectableIds : [])
  }

  return (
    <div
      data-slot="tree-table"
      className={cn("flex w-full flex-col gap-2", className)}
    >
      {showToolbar && (allExpandableIds.length > 0 || selectable) ? (
        <div
          data-slot="tree-table-toolbar"
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-1.5">
            {allExpandableIds.length > 0 ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateExpanded(allExpandableIds)}
                  disabled={allExpanded}
                >
                  <ChevronsUpDownIcon data-icon="inline-start" className="size-3.5" />
                  Expand all
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateExpanded([])}
                  disabled={expandedList.length === 0}
                >
                  <ChevronsDownUpIcon data-icon="inline-start" className="size-3.5" />
                  Collapse all
                </Button>
              </>
            ) : null}
          </div>

          {selectable ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {selectedList.length} of {allSelectableIds.length} selected
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="relative w-full min-w-0 overflow-x-auto rounded-2xl border border-border bg-card">
        <table
          data-slot="table"
          role="treegrid"
          className="w-full border-separate border-spacing-0 text-xs"
        >
          <thead className="bg-muted/40">
            <tr>
              {selectable ? (
                <th className="h-9 w-10 border-b border-border px-3.5 text-left align-middle">
                  <Checkbox
                    aria-label="Select all rows"
                    checked={allSelected}
                    onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))}
                  />
                </th>
              ) : null}
              {columns.map((col) => (
                <th
                  key={col.id}
                  style={col.width !== undefined ? { width: col.width } : undefined}
                  className={cn(
                    "h-9 border-b border-border px-4 align-middle text-xs font-medium text-muted-foreground",
                    alignClass[col.align ?? "left"],
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="[&_tr:last-child_td]:border-b-0">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  {emptyState}
                </td>
              </tr>
            ) : (
              visibleRows.map(({ row, depth, hasChildren, isExpanded }) => {
                const isSelected = selectedSet.has(row.id)
                return (
                  <tr
                    key={row.id}
                    data-slot="tree-table-row"
                    data-state={isSelected ? "selected" : undefined}
                    aria-level={depth + 1}
                    aria-expanded={hasChildren ? isExpanded : undefined}
                    className={cn(
                      "transition-colors hover:bg-muted/45 data-[state=selected]:bg-primary/6",
                      row.disabled && "opacity-55"
                    )}
                  >
                    {selectable ? (
                      <td className="border-b border-border px-3.5 py-2.5 align-middle">
                        <Checkbox
                          aria-label={`Select row ${row.id}`}
                          disabled={row.disabled}
                          checked={isSelected}
                          onCheckedChange={(checked) =>
                            toggleSelectRow(row, Boolean(checked))
                          }
                        />
                      </td>
                    ) : null}

                    {columns.map((col, colIdx) => {
                      const content = col.cell
                        ? col.cell(row, { depth, isExpanded, hasChildren })
                        : col.accessorKey !== undefined
                          ? (row.data[col.accessorKey] as React.ReactNode)
                          : null

                      if (colIdx === 0) {
                        return (
                          <td
                            key={col.id}
                            className={cn(
                              "border-b border-border px-4 py-2.5 align-middle",
                              alignClass[col.align ?? "left"],
                              col.className
                            )}
                          >
                            <div
                              className="relative flex items-center gap-1.5"
                              style={{ paddingLeft: depth * indentSize }}
                            >
                              {depth > 0
                                ? Array.from({ length: depth }, (_, level) => (
                                    <span
                                      key={level}
                                      aria-hidden
                                      className="pointer-events-none absolute -top-2.5 -bottom-2.5 w-px bg-border/75"
                                      style={{
                                        left: level * indentSize + 9,
                                      }}
                                    />
                                  ))
                                : null}

                              {hasChildren ? (
                                <button
                                  type="button"
                                  data-slot="tree-table-toggle"
                                  aria-label={isExpanded ? "Collapse row" : "Expand row"}
                                  aria-expanded={isExpanded}
                                  onClick={() => toggleExpand(row.id)}
                                  className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                                >
                                  <ChevronRightIcon
                                    className={cn(
                                      "size-3.5 transition-transform duration-150",
                                      isExpanded && "rotate-90"
                                    )}
                                  />
                                </button>
                              ) : (
                                <span aria-hidden className="inline-block size-5 shrink-0" />
                              )}

                              <div className="min-w-0 flex-1">{content}</div>
                            </div>
                          </td>
                        )
                      }

                      return (
                        <td
                          key={col.id}
                          className={cn(
                            "border-b border-border px-4 py-2.5 align-middle",
                            alignClass[col.align ?? "left"],
                            col.className
                          )}
                        >
                          {content}
                        </td>
                      )
                    })}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export { TreeTable }
export type { TreeTableColumn, TreeTableRow, TreeTableProps }
