<script setup lang="ts" generic="T">
import { computed, ref, watch } from "vue"

import { cn } from "@/lib/utils"
import type { VirtualListHandle, VirtualListProps, VirtualListRange } from "./types"

/**
 * High-performance virtualized scroll list that renders only the visible
 * window of rows (plus overscan) from large datasets.
 */
const props = withDefaults(defineProps<VirtualListProps<T>>(), {
  overscan: 5,
  scrollTop: undefined,
  emptyState: "No items",
})

const emit = defineEmits<{
  /** Fired on scroll with the current offset and rendered index range. */
  "scroll-change": [scrollTop: number, visibleRange: VirtualListRange]
  "update:scrollTop": [scrollTop: number]
}>()

defineSlots<{
  /** Render each visible item. */
  default?: (props: { item: T; index: number }) => any
  /** Rendered when `items` is empty. */
  empty?: () => any
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const internalScrollTop = ref(0)

const scrollOffset = computed(() => props.scrollTop ?? internalScrollTop.value)
const totalHeight = computed(() => props.items.length * props.itemHeight)

watch(
  () => props.scrollTop,
  (controlled) => {
    const el = containerRef.value
    if (controlled !== undefined && el && Math.abs(el.scrollTop - controlled) > 1) {
      el.scrollTop = controlled
    }
  },
  { flush: "post", immediate: true },
)

function computeRange(offset: number): VirtualListRange {
  if (props.items.length === 0) return { startIndex: 0, endIndex: -1 }
  const rawStart = Math.floor(offset / props.itemHeight)
  const visibleCount = Math.ceil(props.height / props.itemHeight)
  const startIndex = Math.max(0, rawStart - props.overscan)
  const endIndex = Math.min(props.items.length - 1, rawStart + visibleCount + props.overscan)
  return { startIndex, endIndex }
}

const range = computed(() => computeRange(scrollOffset.value))

const visibleSlice = computed(() => {
  const rows: { item: T; index: number; key: string | number | symbol }[] = []
  for (let i = range.value.startIndex; i <= range.value.endIndex; i++) {
    const item = props.items[i] as T
    rows.push({ item, index: i, key: props.getItemKey ? props.getItemKey(item, i) : i })
  }
  return rows
})

const offsetY = computed(() => range.value.startIndex * props.itemHeight)

function commit(nextOffset: number) {
  if (props.scrollTop === undefined) internalScrollTop.value = nextOffset
  emit("update:scrollTop", nextOffset)
  emit("scroll-change", nextOffset, computeRange(nextOffset))
}

function scrollToOffset(offset: number) {
  const el = containerRef.value
  if (!el) return
  const maxScroll = Math.max(0, totalHeight.value - props.height)
  const nextOffset = Math.max(0, Math.min(maxScroll, offset))
  el.scrollTop = nextOffset
  commit(nextOffset)
}

function scrollToIndex(index: number, align: "start" | "center" | "end" = "start") {
  const el = containerRef.value
  if (!el || props.items.length === 0) return
  const clamped = Math.max(0, Math.min(props.items.length - 1, index))
  const itemTop = clamped * props.itemHeight
  let target = itemTop
  if (align === "center") target = itemTop - props.height / 2 + props.itemHeight / 2
  else if (align === "end") target = itemTop - props.height + props.itemHeight
  scrollToOffset(target)
}

function getScrollElement() {
  return containerRef.value
}

function handleScroll(event: Event) {
  commit((event.currentTarget as HTMLDivElement).scrollTop)
}

defineExpose<VirtualListHandle>({ scrollToIndex, scrollToOffset, getScrollElement })
</script>

<template>
  <div
    v-if="items.length === 0"
    data-slot="virtual-list"
    :class="
      cn(
        'flex w-full items-center justify-center rounded-2xl border border-border bg-card text-xs text-muted-foreground',
        props.class,
      )
    "
    :style="{ height: `${height}px` }"
  >
    <slot name="empty">{{ emptyState }}</slot>
  </div>
  <div
    v-else
    ref="containerRef"
    data-slot="virtual-list"
    tabindex="0"
    :aria-label="ariaLabel"
    :class="
      cn(
        'relative w-full overflow-y-auto rounded-2xl border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        props.class,
      )
    "
    :style="{ height: `${height}px` }"
    @scroll="handleScroll"
  >
    <div
      role="list"
      :aria-label="ariaLabel"
      :class="cn('relative w-full', listClass)"
      :style="{ height: `${totalHeight}px` }"
    >
      <div
        class="absolute top-0 right-0 left-0 will-change-transform"
        :style="{ transform: `translateY(${offsetY}px)` }"
      >
        <div
          v-for="row in visibleSlice"
          :key="row.key as PropertyKey"
          data-slot="virtual-list-item"
          role="listitem"
          :aria-setsize="items.length"
          :aria-posinset="row.index + 1"
          class="w-full"
          :style="{ height: `${itemHeight}px` }"
        >
          <slot :item="row.item" :index="row.index" />
        </div>
      </div>
    </div>
  </div>
</template>
