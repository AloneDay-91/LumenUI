import type { HTMLAttributes } from "vue"
import type { SeparatorProps } from "reka-ui"

import type { DockOrientation } from "./context"

export { default as Dock } from "./Dock.vue"
export { default as DockItem } from "./DockItem.vue"
export { default as DockSeparator } from "./DockSeparator.vue"

export type { DockOrientation } from "./context"

export type DockProps = {
  orientation?: DockOrientation
  magnification?: number
  distance?: number
  class?: HTMLAttributes["class"]
}

export type DockItemProps = {
  label?: string
  active?: boolean
  type?: "button" | "submit" | "reset"
  disabled?: boolean
  class?: HTMLAttributes["class"]
}

export type DockSeparatorProps = Omit<SeparatorProps, "orientation"> & {
  class?: HTMLAttributes["class"]
}
