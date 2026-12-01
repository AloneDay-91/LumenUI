<script setup lang="ts">
import { computed } from "vue"

import { cn } from "@/lib/utils"
import type { StackFrame } from "./parse"

const props = defineProps<{ frame: StackFrame }>()

const location = computed(() =>
  [props.frame.file, props.frame.line, props.frame.column].filter((part) => part !== undefined).join(":"),
)
</script>

<template>
  <li :class="cn('flex flex-col gap-0.5 rounded-lg px-1.5 py-1 font-mono text-[11px] hover:bg-muted/60')">
    <span class="text-foreground">{{ frame.fn ?? "<anonymous>" }}</span>
    <span class="truncate text-muted-foreground" :title="location">{{ location }}</span>
  </li>
</template>
