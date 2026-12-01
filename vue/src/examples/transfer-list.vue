<script setup lang="ts">
import { ref } from "vue"

import { TransferList, type TransferItem } from "@/components/ui/transfer-list"

const permissionItems: TransferItem[] = [
  { id: "analytics", label: "Read analytics", description: "View traffic and funnel metrics" },
  { id: "deploys", label: "Deploy previews", description: "Trigger branch preview builds" },
  { id: "members", label: "Manage members", description: "Invite and remove workspace users" },
  { id: "billing", label: "Edit billing", description: "Update invoices and payment methods" },
  { id: "webhooks", label: "Custom webhooks", description: "Configure outbound event hooks" },
  { id: "audit", label: "Export audit log", description: "Download 90-day activity CSVs" },
  { id: "keys", label: "Rotate API keys", description: "Issue and revoke service tokens" },
  { id: "sso", label: "SSO configuration", description: "Enterprise plan only", disabled: true },
]

const selected = ref<string[]>(["analytics", "deploys"])
</script>

<template>
  <div class="w-full max-w-2xl">
    <TransferList
      v-model="selected"
      :items="permissionItems"
      :titles="['Available scopes', 'Granted scopes']"
      search-placeholder="Filter scopes..."
    />
  </div>
</template>
