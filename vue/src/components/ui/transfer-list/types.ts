import type { HTMLAttributes } from "vue"

export type TransferItem = {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export type TransferListProps = {
  items: TransferItem[]
  /** Uncontrolled initial selection. Use `v-model` for controlled selection. */
  defaultValue?: string[]
  titles?: [string, string]
  searchable?: boolean
  searchPlaceholder?: string
  emptyText?: string
  height?: number | string
  class?: HTMLAttributes["class"]
}
