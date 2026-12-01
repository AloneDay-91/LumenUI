import type { HTMLAttributes } from "vue"

export { default as Masonry } from "./Masonry.vue"
export { default as MasonryItem } from "./MasonryItem.vue"

export type MasonryColumns =
  | number
  | {
      base?: number
      sm?: number
      md?: number
      lg?: number
      xl?: number
    }

export type MasonryProps = {
  columns?: MasonryColumns
  gap?: number
  class?: HTMLAttributes["class"]
  style?: HTMLAttributes["style"]
}

export type MasonryItemProps = {
  class?: HTMLAttributes["class"]
}

export function resolveColumns(columns: MasonryColumns, width: number): number {
  if (typeof columns === "number") {
    return Math.max(1, Math.floor(columns))
  }
  const base = columns.base ?? 1
  const sm = columns.sm ?? base
  const md = columns.md ?? sm
  const lg = columns.lg ?? md
  const xl = columns.xl ?? lg

  if (width >= 1280) return Math.max(1, Math.floor(xl))
  if (width >= 1024) return Math.max(1, Math.floor(lg))
  if (width >= 768) return Math.max(1, Math.floor(md))
  if (width >= 640) return Math.max(1, Math.floor(sm))
  return Math.max(1, Math.floor(base))
}
