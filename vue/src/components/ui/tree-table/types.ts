import type { VNodeChild } from "vue"

export type TreeTableRow<T = Record<string, unknown>> = {
  id: string
  data: T
  children?: TreeTableRow<T>[]
  disabled?: boolean
}

export type TreeTableCellMeta = { depth: number; isExpanded: boolean; hasChildren: boolean }

export type TreeTableColumn<T = Record<string, unknown>> = {
  id: string
  /** Header content: text, a VNode, or a render function. A `header-<id>` slot overrides it. */
  header: VNodeChild | (() => VNodeChild)
  /** Property key on `row.data` used when `cell` is omitted. */
  accessorKey?: keyof T
  /** Custom cell renderer with hierarchy metadata. A `cell-<id>` slot overrides it. */
  cell?: (row: TreeTableRow<T>, meta: TreeTableCellMeta) => VNodeChild
  align?: "left" | "center" | "right"
  width?: string | number
  className?: string
}

export type TreeTableProps<T = Record<string, unknown>> = {
  rows: TreeTableRow<T>[]
  columns: TreeTableColumn<T>[]
  /** Initial expanded row IDs when uncontrolled (no `v-model:expandedIds`). */
  defaultExpandedIds?: string[]
  /** Enable row selection checkboxes. */
  selectable?: boolean
  /** Initial selected row IDs when uncontrolled (no `v-model:selectedIds`). */
  defaultSelectedIds?: string[]
  /** Show expand/collapse all toolbar and selection summary. */
  showToolbar?: boolean
  /** Horizontal indentation per depth level in pixels. */
  indentSize?: number
  /** Text displayed when `rows` is empty. An `empty` slot overrides it. */
  emptyState?: string
  class?: string
}

export type FlattenedRow<T> = {
  row: TreeTableRow<T>
  depth: number
  hasChildren: boolean
  isExpanded: boolean
}

export function collectExpandableIds<T>(rows: TreeTableRow<T>[]): string[] {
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

export function collectAllSelectableIds<T>(rows: TreeTableRow<T>[]): string[] {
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

export function collectSubtreeIds<T>(row: TreeTableRow<T>): string[] {
  const ids: string[] = []
  const visit = (node: TreeTableRow<T>) => {
    if (!node.disabled) ids.push(node.id)
    if (node.children) for (const child of node.children) visit(child)
  }
  visit(row)
  return ids
}

export function flattenTree<T>(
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

export const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const
