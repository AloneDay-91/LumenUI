<script setup lang="ts">
import { ref } from "vue"

import { Button } from "@/components/ui/button"
import { Confirmation, type ConfirmationState } from "@/components/ui/confirmation"

const state = ref<ConfirmationState>("pending")
</script>

<template>
  <div class="flex w-full max-w-md flex-col items-start gap-3">
    <Confirmation
      class="w-full"
      title="Delete the branch feat/old-banner?"
      description="The agent wants to run delete_branch. This cannot be undone."
      :input="{ repository: 'planar-ui', branch: 'feat/old-banner' }"
      :state="state"
      @approve="state = 'approved'"
      @deny="state = 'denied'"
    />
    <Button v-if="state !== 'pending'" variant="outline" size="sm" @click="state = 'pending'">
      Ask again
    </Button>
  </div>
</template>
