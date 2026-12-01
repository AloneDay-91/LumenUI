<script setup lang="ts">
import { Badge } from "@/components/ui/badge"
import { Sparkline, type SparklineColor, type SparklineVariant } from "@/components/ui/sparkline"

const hours = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"]

const metrics: {
  label: string
  value: string
  delta: string
  color: SparklineColor
  variant: SparklineVariant
  data: number[]
  labels: string[]
}[] = [
  {
    label: "Requests / min",
    value: "14,280",
    delta: "+12.4%",
    color: "primary",
    variant: "area",
    data: [9200, 9800, 10400, 10100, 11200, 11900, 12450, 12100, 13400, 13850, 14120, 14280],
    labels: hours,
  },
  {
    label: "P95 latency",
    value: "42 ms",
    delta: "-8.1%",
    color: "jade",
    variant: "line",
    data: [62, 58, 55, 61, 52, 49, 47, 51, 46, 44, 43, 42],
    labels: hours,
  },
  {
    label: "Error budget burn",
    value: "0.18%",
    delta: "+0.04%",
    color: "orange",
    variant: "bar",
    data: [4, 6, 3, 9, 5, 4, 12, 8, 6, 5, 7, 4],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
  },
]
</script>

<template>
  <div class="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
    <div
      v-for="metric in metrics"
      :key="metric.label"
      class="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5"
    >
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="text-[11px] text-muted-foreground">{{ metric.label }}</div>
          <div class="text-base font-medium tracking-tight text-foreground tabular-nums">
            {{ metric.value }}
          </div>
        </div>
        <Badge :color="metric.color === 'primary' ? 'indigo' : metric.color">{{ metric.delta }}</Badge>
      </div>
      <Sparkline
        :data="metric.data"
        :labels="metric.labels"
        :variant="metric.variant"
        :color="metric.color"
        width="100%"
        :height="44"
        :smooth="metric.variant !== 'bar'"
        :show-end-dot="metric.variant === 'line'"
        :aria-label="metric.label"
      />
    </div>
  </div>
</template>
