<script setup lang="ts">
import { computed, provide, type HTMLAttributes } from "vue"
import { useForwardPropsEmits, type CollapsibleRootEmits, type CollapsibleRootProps } from "reka-ui"

import { Trace, type TraceStatus } from "@/components/ui/trace"
import { ToolContextKey } from "./context"

/** A tool call, from input to output: a card Trace with the name in mono. */
const props = withDefaults(
  defineProps<
    CollapsibleRootProps & {
      name: string
      status?: TraceStatus
      class?: HTMLAttributes["class"]
    }
  >(),
  { status: "done" },
)
const emits = defineEmits<CollapsibleRootEmits>()

const delegated = computed(() => {
  const { name: _name, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

provide(
  ToolContextKey,
  computed(() => ({ name: props.name })),
)
</script>

<template>
  <Trace v-slot="slotProps" data-slot="tool" variant="card" v-bind="forwarded">
    <slot v-bind="slotProps" />
  </Trace>
</template>
