<script setup lang="ts">
import { TraceStatusIcon } from "@/components/ui/trace"
import { cn } from "@/lib/utils"
import type { QueueItem } from "."

defineProps<{ item: QueueItem }>()
</script>

<template>
  <li data-slot="queue-item" :data-status="item.status" class="flex items-start gap-2">
    <span class="mt-0.5">
      <TraceStatusIcon :status="item.status" />
    </span>
    <span
      :class="
        cn(
          'min-w-0',
          item.status === 'done' && 'text-muted-foreground line-through decoration-foreground/30',
          item.status === 'pending' && 'text-foreground',
          item.status === 'running' && 'shimmer',
        )
      "
    >
      <slot>{{ item.title }}</slot>
    </span>
  </li>
</template>
