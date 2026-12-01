<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue"

import { Button } from "@/components/ui/button"
import { Terminal } from "@/components/ui/terminal"

const testOutput = `> planar@1.1.0 test
> node --test

✔ init writes planar.json (7ms)
✔ add copies the component (8ms)
✔ rm keeps a file another one imports (6ms)
ℹ tests 16
ℹ pass 16`

const output = ref("")
const exitCode = ref<number>()
let timers: ReturnType<typeof setTimeout>[] = []

function schedule() {
  const lines = testOutput.split("\n")
  timers = [
    ...lines.map((line, i) =>
      setTimeout(() => (output.value = output.value ? `${output.value}\n${line}` : line), 250 * (i + 1)),
    ),
    setTimeout(() => (exitCode.value = 0), 250 * (lines.length + 1)),
  ]
}

function run() {
  timers.forEach(clearTimeout)
  output.value = ""
  exitCode.value = undefined
  schedule()
}

onMounted(schedule)
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="flex w-full max-w-md flex-col items-start gap-3">
    <Terminal command="npm test" :output="output" :exit-code="exitCode" class="w-full" />
    <Button variant="outline" size="sm" :disabled="exitCode === undefined" @click="run">Run again</Button>
  </div>
</template>
