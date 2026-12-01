<script setup lang="ts">
import { cn } from "@/lib/utils"

defineProps<{ name: string; progress?: number }>()
</script>

<template>
  <div
    role="progressbar"
    :aria-valuenow="progress"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-label="`Uploading ${name}`"
    class="absolute inset-x-0 bottom-0 h-0.5 bg-muted"
  >
    <div
      :class="cn('h-full bg-primary transition-[width] duration-200', progress === undefined && 'w-1/2 animate-pulse')"
      :style="progress !== undefined ? { width: `${progress}%` } : undefined"
    />
  </div>
</template>
