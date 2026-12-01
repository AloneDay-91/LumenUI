<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const props = defineProps<{ class?: HTMLAttributes["class"] }>()
</script>

<template>
  <button
    type="button"
    data-slot="sidebar-menu-action"
    :class="
      cn(
        'absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-4xl text-muted-foreground opacity-0 outline-none hover:bg-muted focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/30 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100 group-data-[collapsible=icon]/sidebar:hidden [&_svg]:size-3.5',
        props.class,
      )
    "
  >
    <slot />
  </button>
</template>
