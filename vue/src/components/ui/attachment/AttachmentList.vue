<script setup lang="ts">
import { Comment, Fragment, computed, provide, ref, type VNode } from "vue"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AttachmentListProps } from "."
import { AttachmentListContextKey } from "./utils"

const props = withDefaults(defineProps<AttachmentListProps>(), { variant: "card" })

const slots = defineSlots<{ default?: () => VNode[] }>()

provide(
  AttachmentListContextKey,
  computed(() => ({ variant: props.variant })),
)

const expanded = ref(false)

/** Slot children with v-for / v-if fragments unwrapped, so they can be counted. */
function flatten(nodes: VNode[]): VNode[] {
  return nodes.flatMap((node) => {
    if (node.type === Comment) return []
    if (node.type === Fragment && Array.isArray(node.children)) return flatten(node.children as VNode[])
    return [node]
  })
}

function clamp() {
  const items = flatten(slots.default?.() ?? [])
  const shouldClamp =
    typeof props.maxVisible === "number" && props.maxVisible > 0 && !expanded.value && items.length > props.maxVisible
  const visible = shouldClamp ? items.slice(0, props.maxVisible) : items
  return { visible, hidden: items.length - visible.length }
}

/** Renders the visible children; the count is read again on every render. */
const Items = () => clamp().visible
const hiddenCount = () => clamp().hidden
</script>

<template>
  <ul
    data-slot="attachment-list"
    :data-variant="variant"
    :class="
      cn(
        'm-0 flex list-none flex-wrap items-center p-0',
        variant === 'grid' ? 'gap-2.5' : variant === 'compact' ? 'gap-1.5' : 'gap-2',
        props.class,
      )
    "
  >
    <Items />
    <li v-if="hiddenCount() > 0" data-slot="attachment-overflow">
      <Button
        type="button"
        variant="outline"
        :size="variant === 'compact' ? 'xs' : 'sm'"
        :class="
          cn(
            'font-mono text-xs text-muted-foreground tabular-nums',
            variant === 'grid' && 'h-[7.25rem] w-28 flex-col rounded-xl border-dashed',
          )
        "
        @click="expanded = true"
      >
        +{{ hiddenCount() }} more
      </Button>
    </li>
  </ul>
</template>
