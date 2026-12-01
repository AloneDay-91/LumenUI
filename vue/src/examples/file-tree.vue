<script setup lang="ts">
import { FileTree, type FileNode } from "@/components/ui/file-tree"

const files: FileNode[] = [
  {
    name: "src",
    children: [
      {
        name: "components",
        children: [
          { name: "Trace.vue", change: "added" },
          { name: "Reasoning.vue", change: "modified" },
          { name: "ToolCall.vue", change: "deleted" },
        ],
      },
      { name: "lib", children: [{ name: "docs-nav.ts", change: "modified" }] },
    ],
  },
  { name: "package.json" },
]
</script>

<template>
  <FileTree class="w-full max-w-xs" :files="files" />
</template>
