<script setup lang="ts">
import { ref } from "vue"
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select"

const frameworkOptions: MultiSelectOption[] = [
  { value: "react", label: "React", description: "UI library for web and native" },
  { value: "nextjs", label: "Next.js", description: "Full-stack React framework" },
  { value: "vue", label: "Vue", description: "Progressive web framework" },
  { value: "svelte", label: "Svelte", description: "Compiler-driven components" },
  { value: "astro", label: "Astro", description: "Content-first web framework" },
  { value: "remix", label: "Remix", description: "Web-standards full-stack router" },
  { value: "solid", label: "Solid", description: "Fine-grained reactivity", disabled: true },
]

const selected = ref<string[]>(["react", "nextjs"])
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <MultiSelect
      v-model="selected"
      :options="frameworkOptions"
      placeholder="Choose frameworks..."
      :max-visible="3"
    />
    <p class="text-xs text-muted-foreground tabular-nums">{{ selected.length }} selected</p>
  </div>
</template>
