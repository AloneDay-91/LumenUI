<script setup lang="ts">
import { ref } from "vue"
import { CronPicker, describeCron } from "@/components/ui/cron-picker"

const cron = ref("0 9 * * 1-5")
</script>

<template>
  <div class="flex w-full max-w-lg flex-col gap-2">
    <CronPicker v-model="cron" />
    <p class="text-xs text-muted-foreground">
      Parsed summary: <span class="text-foreground">{{ describeCron(cron) }}</span>
    </p>
  </div>
</template>
