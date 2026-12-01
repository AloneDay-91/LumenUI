<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { Wrench } from "@lucide/vue"
import type { CollapsibleTriggerProps } from "reka-ui"

import { TraceTrigger, type TraceStatus } from "@/components/ui/trace"
import { useTool } from "./context"

/** The Trace row with a wrench and the tool name in mono. `#meta` takes rich content. */
const props = withDefaults(
  defineProps<
  CollapsibleTriggerProps & {
    /** Right-aligned detail: a duration, a count, a model. */
    meta?: string
    showStatus?: boolean
    statusLabels?: Record<TraceStatus, string>
    class?: HTMLAttributes["class"]
  }
>(),
  { showStatus: true, statusLabels: undefined },
)

const delegated = computed(() => {
  const { showStatus, statusLabels, ...rest } = props
  return {
    ...rest,
    showStatus,
    ...(statusLabels === undefined ? {} : { statusLabels }),
  }
})

const tool = useTool()
</script>

<template>
  <TraceTrigger v-bind="delegated">
    <template #icon><Wrench /></template>
    <template v-if="$slots.meta" #meta><slot name="meta" /></template>
    <span class="font-mono">{{ tool.name }}</span>
  </TraceTrigger>
</template>
