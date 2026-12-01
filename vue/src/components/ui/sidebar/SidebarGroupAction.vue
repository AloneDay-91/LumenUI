<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const props = defineProps<{ class?: HTMLAttributes["class"] }>()
</script>

<template>
  <button
    type="button"
    data-slot="sidebar-group-action"
    :class="
      cn(
        'absolute top-2 right-3 flex size-6 items-center justify-center rounded-4xl text-muted-foreground outline-none transition-opacity duration-200 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30 group-data-[collapsible=icon]/sidebar:pointer-events-none group-data-[collapsible=icon]/sidebar:opacity-0 [&_svg]:size-4',
        props.class,
      )
    "
  >
    <slot />
  </button>
</template>
