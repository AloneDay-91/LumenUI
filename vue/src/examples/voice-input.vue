<script setup lang="ts">
import { ref } from "vue"
import { VoiceInput, type VoiceInputState } from "@/components/ui/voice-input"

const state = ref<VoiceInputState>("idle")
const lastDuration = ref<number | null>(null)
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-2">
    <VoiceInput
      demo
      :max-duration="60"
      @state-change="state = $event"
      @recording-complete="lastDuration = $event.duration"
    />
    <p class="text-xs text-muted-foreground tabular-nums">
      State: <code class="text-foreground">{{ state }}</code>
      {{ lastDuration !== null ? ` · Last clip: ${lastDuration}s` : "" }}
    </p>
  </div>
</template>
