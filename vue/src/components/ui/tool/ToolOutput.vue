<script setup lang="ts">
import { computed, useSlots } from "vue"

import { CodeBlock } from "@/components/ui/code-block"
import { TraceSection } from "@/components/ui/trace"
import { formatToolValue } from "./context"

/**
 * The result, or the error with `error` (or the `#error` slot). The default
 * slot renders the result your way instead.
 */
const props = withDefaults(defineProps<{ value?: unknown; error?: string; label?: string }>(), {
  value: undefined,
})

const slots = useSlots()
const hasError = computed(() => Boolean(props.error || slots.error))
const code = computed(() => (props.value === undefined ? "" : formatToolValue(props.value)))
</script>

<template>
  <TraceSection v-if="hasError" :label="label ?? 'Error'">
    <p class="m-0 rounded-xl bg-crimson-wash px-2.5 py-2 text-crimson-ink">
      <slot name="error">{{ error }}</slot>
    </p>
  </TraceSection>
  <TraceSection v-else :label="label ?? 'Output'">
    <slot>
      <CodeBlock v-if="value !== undefined" :code="code" :copyable="false" wrap class="bg-muted/60 [&>pre]:p-2.5" />
    </slot>
  </TraceSection>
</template>
