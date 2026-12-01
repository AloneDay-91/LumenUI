<script setup lang="ts">
import { computed } from "vue"

import { CodeBlock } from "@/components/ui/code-block"
import { TraceSection } from "@/components/ui/trace"
import { formatToolValue } from "./context"

/** The arguments, printed as indented JSON in a Code Block. */
const props = withDefaults(defineProps<{ value: unknown; label?: string }>(), { label: "Input" })

const code = computed(() => formatToolValue(props.value))
</script>

<template>
  <TraceSection :label="label">
    <CodeBlock :code="code" :copyable="false" wrap class="bg-muted/60 [&>pre]:p-2.5" />
  </TraceSection>
</template>
