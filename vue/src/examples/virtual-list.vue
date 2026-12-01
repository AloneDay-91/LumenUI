<script setup lang="ts">
import { ref } from "vue"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { VirtualList, type VirtualListHandle } from "@/components/ui/virtual-list"

type LogEntry = {
  id: number
  level: "INFO" | "WARN" | "ERROR"
  service: string
  message: string
  latencyMs: number
}

const services = ["edge-router", "auth-api", "billing-worker", "search-index", "webhooks"]
const messages = [
  "Request completed successfully",
  "Cache miss — revalidated from origin",
  "Rate limit threshold at 80%",
  "Upstream timeout after retry",
  "Session token refreshed",
]

const logItems: LogEntry[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  level: i % 37 === 0 ? "ERROR" : i % 11 === 0 ? "WARN" : "INFO",
  service: services[i % services.length]!,
  message: messages[i % messages.length]!,
  latencyMs: 8 + ((i * 17) % 140),
}))

const listRef = ref<VirtualListHandle | null>(null)
const range = ref({ startIndex: 0, endIndex: 12 })

const levelColor = (level: LogEntry["level"]) =>
  level === "ERROR" ? "crimson" : level === "WARN" ? "orange" : "jade"
</script>

<template>
  <div class="flex w-full max-w-2xl flex-col gap-3">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span class="text-muted-foreground tabular-nums">
        10,000 rows · rendering #{{ range.startIndex + 1 }}–#{{ range.endIndex + 1 }}
      </span>
      <div class="flex items-center gap-1.5">
        <Button type="button" variant="outline" size="sm" @click="listRef?.scrollToIndex(0, 'start')">
          Top
        </Button>
        <Button type="button" variant="outline" size="sm" @click="listRef?.scrollToIndex(4999, 'center')">
          Jump to #5,000
        </Button>
        <Button type="button" variant="outline" size="sm" @click="listRef?.scrollToIndex(9999, 'end')">
          Bottom
        </Button>
      </div>
    </div>

    <VirtualList
      ref="listRef"
      :items="logItems"
      :item-height="40"
      :height="280"
      :overscan="6"
      aria-label="Live event stream"
      :get-item-key="(item) => item.id"
      @scroll-change="(_, next) => (range = next)"
    >
      <template #default="{ item }">
        <div class="flex h-full items-center gap-3 border-b border-border/60 px-3.5 text-xs hover:bg-muted/40">
          <span class="w-14 shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">#{{ item.id }}</span>
          <Badge :color="levelColor(item.level)">{{ item.level }}</Badge>
          <span class="w-28 shrink-0 truncate font-medium text-foreground">{{ item.service }}</span>
          <span class="min-w-0 flex-1 truncate text-muted-foreground">{{ item.message }}</span>
          <span class="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{{ item.latencyMs }} ms</span>
        </div>
      </template>
    </VirtualList>
  </div>
</template>
