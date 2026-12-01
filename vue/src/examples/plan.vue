<script setup lang="ts">
import { ref } from "vue"

import { Button } from "@/components/ui/button"
import { Plan, type PlanItem } from "@/components/ui/plan"

const initial: PlanItem[] = [
  { id: "1", title: "Add a range mode to the filter", status: "done" },
  { id: "2", title: "Wire it to Data Table", status: "done" },
  { id: "3", title: "Write the docs page", status: "running", description: "Usage, API, and an example." },
  { id: "4", title: "Add a changelog entry", status: "pending" },
]
const steps = ref<PlanItem[]>(initial)

function next() {
  const i = steps.value.findIndex((s) => s.status !== "done")
  if (i === -1) {
    steps.value = initial
    return
  }
  steps.value = steps.value.map((s, j) =>
    j === i ? { ...s, status: "done" } : j === i + 1 ? { ...s, status: "running" } : s,
  )
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col items-start gap-3">
    <Plan title="Date filter" :steps="steps" class="w-full" />
    <Button variant="outline" size="sm" @click="next">Next step</Button>
  </div>
</template>
