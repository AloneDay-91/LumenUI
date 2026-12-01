<script setup lang="ts">
import { computed, ref } from "vue"
import { startOfDay, subDays } from "date-fns"

import { DateRangePicker, type DateRange } from "@/components/ui/date-range-picker"

const today = startOfDay(new Date())
const range = ref<DateRange>({ from: subDays(today, 6), to: today })

const summary = computed(() => {
  const { from, to } = range.value
  return from && to
    ? `Selected ${Math.round((to.getTime() - from.getTime()) / 86400000) + 1} days`
    : "Choose a start and end date."
})
</script>

<template>
  <div class="flex w-full max-w-sm flex-col items-start gap-2.5">
    <DateRangePicker v-model="range" />
    <p class="text-xs text-muted-foreground tabular-nums">{{ summary }}</p>
  </div>
</template>
