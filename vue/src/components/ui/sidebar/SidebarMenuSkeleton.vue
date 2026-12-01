<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const props = withDefaults(defineProps<{ showIcon?: boolean; class?: HTMLAttributes["class"] }>(), {
  showIcon: false,
})
</script>

<template>
  <div data-slot="sidebar-menu-skeleton" :class="cn('flex h-8 items-center gap-2 px-3', props.class)">
    <Skeleton v-if="showIcon" class="size-4 rounded-md" />
    <Skeleton class="h-3 max-w-32 flex-1" />
  </div>
</template>
