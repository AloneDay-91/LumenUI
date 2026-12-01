<script setup lang="ts">
import { ref } from "vue"
import { ColorPicker } from "@/components/ui/color-picker"

const brand = ["#262626", "#5877f7", "#0ea5a4", "#16a34a", "#eab308", "#f97316", "#e11d48", "#a855f7"]
const color = ref("#5877f7")
</script>

<template>
  <div class="flex w-full max-w-xs flex-col items-start gap-4">
    <div class="flex items-center gap-3">
      <ColorPicker v-model="color" :swatches="brand" aria-label="Primary" />
      <span class="font-mono text-xs text-muted-foreground">{{ color }}</span>
    </div>
    <ColorPicker
      show-value
      default-value="oklch(62.8% 0.2 29)"
      format="oklch"
      alpha
      :swatches="brand"
      aria-label="Accent"
    />
  </div>
</template>
