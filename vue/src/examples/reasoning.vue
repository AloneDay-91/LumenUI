<script setup lang="ts">
import { ref } from "vue"

import { Button } from "@/components/ui/button"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"

const thought =
  "The reader wants a date range filter.\nDate Picker already has a range mode, so the answer is to compose it with Filter Bar."
const streaming = ref(false)

function replay() {
  streaming.value = true
  setTimeout(() => (streaming.value = false), 2500)
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col items-start gap-4">
    <Reasoning :streaming="streaming" :duration="4">
      <ReasoningTrigger />
      <ReasoningContent>{{ thought }}</ReasoningContent>
    </Reasoning>
    <Button variant="outline" size="sm" :disabled="streaming" @click="replay">Replay</Button>
  </div>
</template>
