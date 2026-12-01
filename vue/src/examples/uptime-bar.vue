<script setup lang="ts">
import { computed, ref } from "vue"
import { addDays } from "date-fns"

import { Button } from "@/components/ui/button"
import { UptimeBar, type UptimeDay } from "@/components/ui/uptime-bar"

function buildUptimeDays(count: number): UptimeDay[] {
  const end = new Date(2026, 10, 28)
  const start = addDays(end, -(count - 1))
  return Array.from({ length: count }, (_, idx): UptimeDay => {
    const date = addDays(start, idx)
    if (idx === count - 19) {
      return { date, status: "outage", uptime: 96.42, duration: "51m downtime", note: "Elevated 5xx errors in eu-west-1 edge routing." }
    }
    if (idx === count - 11 || idx === count - 4) {
      return { date, status: "degraded", uptime: 99.31, duration: "10m latency spike", note: "Database read replica failover caused brief tail latency." }
    }
    if (idx === count - 26) {
      return { date, status: "maintenance", uptime: 100, note: "Scheduled zero-downtime Postgres minor version upgrade." }
    }
    return { date, status: "operational", uptime: 100 }
  })
}

const ranges = [30, 60, 90] as const
const range = ref<30 | 60 | 90>(60)
const days = computed(() => buildUptimeDays(range.value))
</script>

<template>
  <div class="flex w-full max-w-2xl flex-col gap-4">
    <div class="flex items-center justify-end gap-1">
      <Button
        v-for="n in ranges"
        :key="n"
        type="button"
        :variant="range === n ? 'secondary' : 'ghost'"
        size="sm"
        @click="range = n"
      >
        {{ n }}d
      </Button>
    </div>
    <UptimeBar title="API Gateway — api.planarui.dev" :days="days" show-legend />
  </div>
</template>
