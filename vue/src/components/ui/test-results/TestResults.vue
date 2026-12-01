<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { FlaskConical } from "@lucide/vue"
import { useForwardPropsEmits, type CollapsibleRootEmits, type CollapsibleRootProps } from "reka-ui"

import { Trace, TraceContent, TraceTrigger, type TraceStatus } from "@/components/ui/trace"
import SuiteRow from "./SuiteRow.vue"
import type { TestCase, TestSuite } from "./types"

/**
 * A test run: counts and a bar on the row, then each suite. Suites with a
 * failure open by default and show the error under the test.
 * The `#title` slot replaces the `title` text.
 */
const props = withDefaults(
  defineProps<
    CollapsibleRootProps & {
      suites: TestSuite[]
      running?: boolean
      title?: string
      class?: HTMLAttributes["class"]
    }
  >(),
  { running: false, title: "Tests", defaultOpen: true },
)
const emits = defineEmits<CollapsibleRootEmits>()

const delegated = computed(() => {
  const { class: _class, suites: _suites, running: _running, title: _title, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

const tests = computed(() => props.suites.flatMap((suite) => suite.tests))
const count = (status: TestCase["status"]) => tests.value.filter((test) => test.status === status).length
const passed = computed(() => count("passed"))
const failed = computed(() => count("failed"))
const skipped = computed(() => count("skipped"))
const status = computed<TraceStatus>(() => (props.running ? "running" : failed.value > 0 ? "error" : "done"))
const total = computed(() => tests.value.length || 1)
</script>

<template>
  <Trace data-slot="test-results" variant="card" :status="status" v-bind="forwarded" :class="props.class">
    <TraceTrigger :show-status="false">
      <template #icon><FlaskConical /></template>
      <slot name="title">{{ title }}</slot>
      <template #meta>
        <span class="flex items-center gap-2 font-mono text-[11px]">
          <span class="text-jade-ink">{{ passed }} passed</span>
          <span v-if="failed > 0" class="text-crimson-ink">{{ failed }} failed</span>
          <span v-if="skipped > 0">{{ skipped }} skipped</span>
        </span>
      </template>
    </TraceTrigger>
    <div aria-hidden="true" class="flex h-1 w-full bg-muted">
      <span class="bg-jade-solid" :style="{ width: `${(passed / total) * 100}%` }" />
      <span class="bg-crimson-solid" :style="{ width: `${(failed / total) * 100}%` }" />
    </div>
    <TraceContent>
      <div class="flex flex-col">
        <SuiteRow v-for="suite in suites" :key="suite.name" :suite="suite" />
      </div>
    </TraceContent>
  </Trace>
</template>
