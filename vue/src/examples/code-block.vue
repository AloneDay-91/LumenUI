<script setup lang="ts">
import { CodeBlock } from "@/components/ui/code-block"

const code = `{
  "style": "planar",
  "aliases": {
    "components": "@/components/ui",
    "utils": "@/lib/utils"
  }
}`
</script>

<template>
  <CodeBlock class="w-full max-w-md" title="planar.json" line-numbers :code="code" />
</template>
