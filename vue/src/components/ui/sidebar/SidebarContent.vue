<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

const props = defineProps<{ class?: HTMLAttributes["class"] }>()

// No scrollbar in the narrow icon rail.
const contentClass =
  "flex min-h-0 flex-1 flex-col group-data-[collapsible=icon]/sidebar:[&_[data-slot=scroll-area-scrollbar]]:opacity-0"
</script>

<template>
  <div data-slot="sidebar-content" :class="cn(contentClass, props.class)">
    <ScrollArea class="min-h-0 flex-1">
      <div class="flex flex-col gap-2">
        <slot />
      </div>
    </ScrollArea>
  </div>
</template>
