<script setup lang="ts">
import { Wrench } from "@lucide/vue"

import { CodeBlock } from "@/components/ui/code-block"
import { Subagent, SubagentResult, SubagentSteps, SubagentTask } from "@/components/ui/subagent"
import { Trace, TraceContent, TraceSection, TraceTrigger } from "@/components/ui/trace"

const calls = [
  { name: "search_docs", meta: "90ms", input: { query: "split button" } },
  { name: "read_page", meta: "140ms", input: { path: "/docs/choose" } },
]
</script>

<template>
  <Subagent name="Docs researcher" meta="3 tools · 4.2s" default-open class="w-full max-w-md">
    <SubagentTask>Find every page that mentions Split Button and list what each says.</SubagentTask>
    <SubagentSteps>
      <Trace v-for="call in calls" :key="call.name" variant="card" status="done">
        <TraceTrigger :meta="call.meta">
          <template #icon><Wrench /></template>
          <span class="font-mono">{{ call.name }}</span>
        </TraceTrigger>
        <TraceContent>
          <TraceSection label="Input">
            <CodeBlock
              :code="JSON.stringify(call.input, null, 2)"
              :copyable="false"
              wrap
              class="bg-muted/60 [&>pre]:p-2.5"
            />
          </TraceSection>
        </TraceContent>
      </Trace>
    </SubagentSteps>
    <SubagentResult>Two pages: the component page, and Choose a component under Actions.</SubagentResult>
  </Subagent>
</template>
