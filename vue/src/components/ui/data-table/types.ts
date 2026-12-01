import type { VNodeChild } from "vue"

export type SortDirection = "asc" | "desc"

export type DataTableSort = { id: string; direction: SortDirection }

export type DataTableValue = string | number | boolean | Date | null | undefined

export type DataTableColumn<Row> = {
  id: string
  /** Header content: text, a VNode, or a render function. A `header-<id>` slot overrides it. */
  header: VNodeChild | (() => VNodeChild)
  /** Value used to sort and filter. Defaults to `row[id]`. */
  accessor?: (row: Row) => DataTableValue
  /** Cell content. Defaults to the accessor value. A `cell-<id>` slot overrides it. */
  cell?: (row: Row) => VNodeChild
  sortable?: boolean
  align?: "start" | "center" | "end"
  className?: string
}

export type DataTableLabels = {
  previous?: string
  next?: string
  page?: (page: number, pageCount: number, total: number) => string
}

export function readValue<Row>(row: Row, column: DataTableColumn<Row>): DataTableValue {
  if (column.accessor) return column.accessor(row)
  return (row as Record<string, unknown>)[column.id] as DataTableValue
}

export function compare(a: unknown, b: unknown) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === "number" && typeof b === "number") return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true })
}

export const alignClass = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
} as const
