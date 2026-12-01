<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const props = defineProps<{ class?: HTMLAttributes["class"] }>()
</script>

<template>
  <div data-slot="masonry-item" :class="cn('w-full min-w-0', props.class)">
    <slot />
  </div>
</template>
