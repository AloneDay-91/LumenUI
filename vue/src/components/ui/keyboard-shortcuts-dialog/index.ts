import type { HTMLAttributes } from "vue"

export { default as KeyboardShortcutsDialog } from "./KeyboardShortcutsDialog.vue"

export interface ShortcutEntry {
  id?: string
  label: string
  description?: string
  /** Keys in the shortcut combination or sequence (e.g. `["⌘", "K"]`). */
  keys: string[]
  /** Optional separator rendered between keys (e.g. `"then"`). */
  separator?: string
  /** Extra search terms matched by the filter input. */
  keywords?: string[]
}

export interface ShortcutGroup {
  title: string
  shortcuts: ShortcutEntry[]
}

export interface KeyboardShortcutsDialogProps {
  /** Grouped keyboard shortcuts to display. */
  groups: ShortcutGroup[]
  /** Controlled open state (`v-model:open`). */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Modal title. */
  title?: string
  /** Optional modal description. */
  description?: string
  /** Search input placeholder. */
  searchPlaceholder?: string
  /** Listen globally for `?` to toggle the dialog. Defaults to true. */
  enableHotkey?: boolean
  /** Extra class applied to `DialogContent`. */
  class?: HTMLAttributes["class"]
}
