<script setup lang="ts">
import { ref } from "vue"
import { TreeSelect, type TreeSelectNode } from "@/components/ui/tree-select"

const workspaceTree: TreeSelectNode[] = [
  {
    id: "eng",
    label: "Engineering",
    meta: "3 teams",
    children: [
      {
        id: "eng-frontend",
        label: "Frontend",
        children: [
          { id: "eng-design-system", label: "Design System", meta: "6" },
          { id: "eng-web-app", label: "Web App", meta: "11" },
        ],
      },
      { id: "eng-platform", label: "Platform & Infra", meta: "8" },
      { id: "eng-mobile", label: "Mobile", meta: "5" },
    ],
  },
  {
    id: "design",
    label: "Design",
    meta: "2 teams",
    children: [
      { id: "design-product", label: "Product Design", meta: "4" },
      { id: "design-brand", label: "Brand Studio", meta: "3" },
    ],
  },
  {
    id: "ops",
    label: "Operations",
    children: [
      { id: "ops-security", label: "Security", meta: "4" },
      { id: "ops-legal", label: "Legal", disabled: true },
    ],
  },
]

const selected = ref<string | string[] | null>(["eng-design-system", "design-product"])
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <TreeSelect
      v-model="selected"
      :nodes="workspaceTree"
      multiple
      :default-expanded-ids="['eng', 'eng-frontend', 'design']"
      placeholder="Assign teams..."
    />
    <p class="text-xs text-muted-foreground">Filter branches by name; matching ancestors expand automatically.</p>
  </div>
</template>
