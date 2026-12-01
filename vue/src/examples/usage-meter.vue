<script setup lang="ts">
import { ref } from "vue"

import { Button } from "@/components/ui/button"
import { UsageMeter, type UsageSegment } from "@/components/ui/usage-meter"

type Preset = "healthy" | "warning" | "critical"

const STORAGE_PRESETS: Record<Preset, UsageSegment[]> = {
  healthy: [
    { id: "media", label: "Media assets", value: 24.5, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 18.0, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 9.2, color: "jade" },
  ],
  warning: [
    { id: "media", label: "Media assets", value: 46.2, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 27.4, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 11.8, color: "orange" },
  ],
  critical: [
    { id: "media", label: "Media assets", value: 52.0, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 33.6, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 12.9, color: "crimson" },
  ],
}

const presets: Preset[] = ["healthy", "warning", "critical"]
const preset = ref<Preset>("warning")
</script>

<template>
  <div class="flex w-full max-w-lg flex-col gap-3">
    <div class="flex flex-wrap items-center gap-1.5">
      <Button
        v-for="key in presets"
        :key="key"
        type="button"
        size="xs"
        :variant="preset === key ? 'default' : 'outline'"
        class="capitalize"
        @click="preset = key"
      >
        {{ key }}
      </Button>
    </div>

    <UsageMeter
      title="Workspace storage"
      description="Pro plan · Resets Dec 1"
      :segments="STORAGE_PRESETS[preset]"
      :limit="100"
      unit="GB"
    >
      <template #action>
        <Button size="xs" variant="outline">Upgrade</Button>
      </template>
    </UsageMeter>
  </div>
</template>
