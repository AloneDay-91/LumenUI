<script setup lang="ts">
import { Tool, ToolContent, ToolInput, ToolOutput, ToolTrigger } from "@/components/ui/tool"
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-2">
    <Tool name="get_weather" status="done" default-open>
      <ToolTrigger meta="240ms" />
      <ToolContent>
        <ToolInput :value="{ city: 'Lyon', unit: 'celsius' }" />
        <ToolOutput :value="{ temperature: 14, sky: 'overcast' }" />
      </ToolContent>
    </Tool>
    <Tool name="search_docs" status="running">
      <ToolTrigger />
      <ToolContent>
        <ToolInput :value="{ query: 'tag input paste' }" />
      </ToolContent>
    </Tool>
    <Tool name="create_issue" status="error">
      <ToolTrigger />
      <ToolContent>
        <ToolInput :value="{ title: 'Tour skips a step' }" />
        <ToolOutput error="403: the token cannot write issues." />
      </ToolContent>
    </Tool>
  </div>
</template>
