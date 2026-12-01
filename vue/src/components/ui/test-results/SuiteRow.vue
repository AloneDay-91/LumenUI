<script setup lang="ts">
import { computed } from "vue"
import { CircleDashed } from "@lucide/vue"

import { TraceStatusIcon } from "@/components/ui/trace"
import { cn } from "@/lib/utils"
import { toTrace, type TestSuite } from "./types"

const props = defineProps<{ suite: TestSuite }>()

const failed = computed(() => props.suite.tests.some((test) => test.status === "failed"))

const summaryClassName =
  "flex cursor-pointer list-none items-center gap-2 px-3 py-2 outline-none select-none hover:bg-muted/50 focus-visible:bg-muted/50 [&::-webkit-details-marker]:hidden"
</script>

<template>
  <details :open="failed" class="group/suite border-b border-border last:border-b-0">
    <summary :class="summaryClassName">
      <TraceStatusIcon :status="failed ? 'error' : 'done'" />
      <span class="min-w-0 flex-1 truncate font-mono">{{ suite.name }}</span>
      <span class="font-mono text-[11px] text-muted-foreground">{{ suite.tests.length }}</span>
    </summary>
    <ul class="m-0 flex list-none flex-col gap-1 px-3 pb-2.5 ps-8">
      <li v-for="test in suite.tests" :key="test.name" class="flex flex-col gap-1">
        <span class="flex items-center gap-2">
          <CircleDashed v-if="test.status === 'skipped'" aria-hidden="true" class="size-3.5 shrink-0 text-muted-foreground" />
          <TraceStatusIcon v-else :status="toTrace[test.status]" />
          <span :class="cn('min-w-0 flex-1 truncate', test.status !== 'failed' && 'text-muted-foreground')">
            {{ test.name }}
          </span>
          <span v-if="test.duration !== undefined" class="font-mono text-[11px] text-muted-foreground tabular-nums">{{ test.duration }}ms</span>
          <span class="sr-only">{{ test.status }}</span>
        </span>
        <pre
          v-if="test.error"
          class="m-0 ms-5.5 overflow-x-auto rounded-lg bg-crimson-wash px-2.5 py-1.5 font-mono text-[11px] leading-4 whitespace-pre-wrap text-crimson-ink"
        >{{ test.error }}</pre>
      </li>
    </ul>
  </details>
</template>
