<script setup lang="ts">
import { inject } from "vue"
import { Check, ChevronRight } from "@lucide/vue"

import { cn } from "@/lib/utils"
import { TREE_SELECT_CONTEXT, type TreeSelectNode } from "./types"

defineOptions({ name: "TreeSelectBranch" })

const props = withDefaults(defineProps<{ items: TreeSelectNode[]; depth?: number }>(), {
  depth: 0,
})

const ctx = inject(TREE_SELECT_CONTEXT)!
</script>

<template>
  <div
    v-for="node in props.items"
    :key="node.id"
    role="treeitem"
    :aria-expanded="node.children?.length ? ctx.isExpanded(node.id) : undefined"
    :aria-selected="ctx.isSelected(node.id)"
  >
    <div
      data-slot="tree-select-node"
      :data-selected="ctx.isSelected(node.id) ? '' : undefined"
      :class="
        cn(
          'flex min-h-7 items-center gap-1 rounded-xl pr-2 text-xs transition-colors',
          !node.disabled && 'hover:bg-accent hover:text-accent-foreground',
          ctx.isSelected(node.id) && !ctx.multiple.value && 'bg-accent/70 font-medium text-accent-foreground',
          node.disabled && 'opacity-50',
        )
      "
      :style="{ paddingLeft: `${props.depth * 14 + 6}px` }"
    >
      <button
        v-if="node.children?.length"
        type="button"
        :aria-label="ctx.isExpanded(node.id) ? `Collapse ${node.label}` : `Expand ${node.label}`"
        class="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
        @click.stop="ctx.toggleExpand(node.id)"
      >
        <ChevronRight
          :class="cn('size-3.5 transition-transform duration-150', ctx.isExpanded(node.id) && 'rotate-90')"
        />
      </button>
      <span v-else class="inline-block size-5 shrink-0" aria-hidden="true" />

      <button
        type="button"
        :disabled="node.disabled"
        class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-1 text-left outline-none disabled:cursor-not-allowed"
        @click="ctx.selectNode(node)"
      >
        <span
          v-if="ctx.multiple.value"
          aria-hidden="true"
          :class="
            cn(
              'flex size-3.5 shrink-0 items-center justify-center rounded border transition-colors',
              ctx.isSelected(node.id)
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background',
            )
          "
        >
          <Check v-if="ctx.isSelected(node.id)" class="size-2.5" />
        </span>
        <span class="truncate">{{ node.label }}</span>
        <span v-if="node.meta" class="ml-auto shrink-0 text-[11px] text-muted-foreground">
          {{ node.meta }}
        </span>
        <Check v-if="!ctx.multiple.value && ctx.isSelected(node.id)" class="ml-auto size-3.5 shrink-0 text-primary" />
      </button>
    </div>

    <div v-if="node.children?.length && ctx.isExpanded(node.id)" role="group">
      <TreeSelectBranch :items="node.children" :depth="props.depth + 1" />
    </div>
  </div>
</template>
