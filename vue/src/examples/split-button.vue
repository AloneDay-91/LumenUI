<script setup lang="ts">
import { CalendarClock, Eye, Send } from "@lucide/vue"

import { MenuItem, MenuSeparator } from "@/components/ui/menu"
import { SplitButton, SplitButtonAction, SplitButtonMenu } from "@/components/ui/split-button"
import { ToastProvider, Toaster, createToastManager } from "@/components/ui/toast"

const toast = createToastManager()
</script>

<template>
  <ToastProvider :toast-manager="toast">
    <SplitButton>
      <SplitButtonAction @click="toast.add({ status: 'success', title: 'Published' })">
        <Send data-icon="inline-start" />
        Publish
      </SplitButtonAction>
      <SplitButtonMenu label="More publish options">
        <MenuItem @select="toast.add({ title: 'Scheduled for 9:00' })">
          <CalendarClock />
          Schedule
        </MenuItem>
        <MenuItem>
          <Eye />
          Publish as preview
        </MenuItem>
        <MenuSeparator />
        <MenuItem>Save as draft</MenuItem>
      </SplitButtonMenu>
    </SplitButton>
    <Toaster />
  </ToastProvider>
</template>
