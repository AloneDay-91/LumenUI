<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { Primitive, type PrimitiveProps } from "reka-ui"

import { cn } from "@/lib/utils"

const props = withDefaults(
  defineProps<PrimitiveProps & { isActive?: boolean; class?: HTMLAttributes["class"] }>(),
  { as: "a", isActive: false },
)
</script>

<template>
  <Primitive
    data-slot="sidebar-menu-sub-button"
    :as="as"
    :as-child="asChild"
    :data-active="isActive ? '' : undefined"
    :class="
      cn(
        'flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-4xl px-2.5 text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 data-active:bg-muted data-active:font-medium data-active:text-foreground [&>span:last-child]:truncate',
        props.class,
      )
    "
  >
    <slot />
  </Primitive>
</template>
