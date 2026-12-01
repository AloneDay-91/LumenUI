import type { HTMLAttributes } from "vue"

export { default as MultiSelect } from "./MultiSelect.vue"

export type MultiSelectOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export type MultiSelectProps = {
  options: MultiSelectOption[]
  modelValue?: string[]
  defaultValue?: string[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  /** Maximum number of selected chips shown before collapsing into a +N badge. */
  maxVisible?: number
  searchable?: boolean
  disabled?: boolean
  align?: "start" | "center" | "end"
  ariaLabel?: string
  class?: HTMLAttributes["class"]
}
