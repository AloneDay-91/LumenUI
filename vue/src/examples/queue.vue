<script setup lang="ts">
import { Queue, type QueueItem } from "@/components/ui/queue"

const items: QueueItem[] = [
  { id: "1", title: "Rename Chat Message to Message", status: "done" },
  { id: "2", title: "Build Reasoning on Trace", status: "done" },
  { id: "3", title: "Write the Plan pattern", status: "running" },
  { id: "4", title: "Add the AI overview page", status: "pending" },
  { id: "5", title: "Update From shadcn", status: "pending" },
]
</script>

<template>
  <Queue class="w-full max-w-md" :items="items" />
</template>
