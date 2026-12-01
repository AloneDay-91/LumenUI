<script setup lang="ts">
import { StackTrace } from "@/components/ui/stack-trace"

const stack = `TypeError: Cannot read properties of undefined (reading 'map')
    at renderItems (/app/src/components/ui/queue/Queue.vue:42:18)
    at setup (/app/src/components/ui/queue/Queue.vue:31:7)
    at callWithErrorHandling (/app/node_modules/@vue/runtime-core/dist/runtime-core.cjs.js:200:19)
    at setupStatefulComponent (/app/node_modules/@vue/runtime-core/dist/runtime-core.cjs.js:7848:25)
    at mountComponent (/app/node_modules/@vue/runtime-core/dist/runtime-core.cjs.js:5980:7)`
</script>

<template>
  <StackTrace
    class="w-full max-w-md"
    name="TypeError"
    message="Cannot read properties of undefined (reading 'map')"
    :stack="stack"
  />
</template>
