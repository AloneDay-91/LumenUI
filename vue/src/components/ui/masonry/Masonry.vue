<script setup lang="ts">
import { Comment, Fragment, Text, computed, isVNode, type HTMLAttributes, type VNode } from "vue"
import { useWindowSize } from "@vueuse/core"

import { cn } from "@/lib/utils"
import { resolveColumns, type MasonryColumns } from "."

/**
 * Distributes its children left-to-right across flex columns, so reading order
 * stays natural and nothing is clipped like with CSS multi-column.
 */
const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    style?: HTMLAttributes["style"]
    columns?: MasonryColumns
    gap?: number
  }>(),
  { columns: () => ({ base: 1, sm: 2, md: 3 }), gap: 16 }
)

const slots = defineSlots<{ default?: () => VNode[] }>()

const { width } = useWindowSize({ initialWidth: 0 })

const columnCount = computed(() => resolveColumns(props.columns, width.value))

/** Flatten fragments (v-for, templates) and drop comments and blank text. */
function flatten(nodes: VNode[]): VNode[] {
  const out: VNode[] = []
  for (const node of nodes) {
    if (!isVNode(node) || node.type === Comment) continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      out.push(...flatten(node.children as VNode[]))
      continue
    }
    if (node.type === Text && typeof node.children === "string" && !node.children.trim()) continue
    out.push(node)
  }
  return out
}

// Called from the template so it re-reads the slot on every render.
function buckets(): VNode[][] {
  const cols: VNode[][] = Array.from({ length: columnCount.value }, () => [])
  flatten(slots.default?.() ?? []).forEach((child, index) => {
    cols[index % columnCount.value]!.push(child)
  })
  return cols
}
</script>

<template>
  <div
    data-slot="masonry"
    :data-columns="columnCount"
    :style="[{ gap: `${gap}px` }, props.style]"
    :class="cn('flex w-full items-start', props.class)"
  >
    <div
      v-for="(bucket, colIndex) in buckets()"
      :key="colIndex"
      data-slot="masonry-column"
      :style="{ gap: `${gap}px` }"
      class="flex min-w-0 flex-1 flex-col"
    >
      <component :is="child" v-for="(child, i) in bucket" :key="child.key ?? i" />
    </div>
  </div>
</template>
