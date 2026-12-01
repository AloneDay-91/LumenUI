<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { Primitive, type PrimitiveProps } from "reka-ui"

import { cn } from "@/lib/utils"

const props = withDefaults(defineProps<PrimitiveProps & { class?: HTMLAttributes["class"] }>(), { as: "div" })
</script>

<template>
  <Primitive
    data-slot="sidebar-group-label"
    :as="as"
    :as-child="asChild"
    :class="
      cn(
        // Keeps its height and fades, so the rows below do not move.
        'flex h-8 shrink-0 items-center gap-2 rounded-4xl px-3 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none transition-opacity duration-200 focus-visible:ring-3 focus-visible:ring-ring/30 group-data-[collapsible=icon]/sidebar:pointer-events-none group-data-[collapsible=icon]/sidebar:opacity-0 [&_svg]:size-4',
        props.class,
      )
    "
  >
    <slot />
  </Primitive>
</template>
