import type { HTMLAttributes } from "vue"

export type VirtualListHandle = {
  /** Scroll the list so that `index` is visible at the requested alignment. */
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void
  /** Scroll directly to a pixel offset from the top. */
  scrollToOffset: (offset: number) => void
  /** Access the underlying scrollable container element. */
  getScrollElement: () => HTMLDivElement | null
}

export type VirtualListRange = { startIndex: number; endIndex: number }

export type VirtualListProps<T> = {
  /** Full array of items (supports thousands of rows). */
  items: readonly T[]
  /** Fixed height of each row in pixels. */
  itemHeight: number
  /** Viewport height of the scroll container in pixels. */
  height: number
  /** Number of extra rows rendered above and below the viewport. */
  overscan?: number
  /** Optional stable key extractor; defaults to item index. */
  getItemKey?: (item: T, index: number) => string | number | symbol
  /** Controlled scroll offset in pixels (`v-model:scroll-top`). */
  scrollTop?: number
  /** Text rendered when `items` is empty (or use the `empty` slot). */
  emptyState?: string
  /** Accessible label for the list region. */
  ariaLabel?: string
  class?: HTMLAttributes["class"]
  listClass?: HTMLAttributes["class"]
}
