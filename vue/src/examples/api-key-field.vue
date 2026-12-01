<script setup lang="ts">
import { ref } from "vue"
import { ApiKeyField } from "@/components/ui/api-key-field"

function generateKey(prefix: string) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789"
  let body = ""
  for (let i = 0; i < 24; i++) body += alphabet[Math.floor(Math.random() * alphabet.length)]
  return `${prefix}${body}`
}

const prodKey = ref("lm_live_9f4k2p8m7q1x5v3n6b8c4z2w")
const prodLastUsed = ref("4 minutes ago")

async function handleRotate() {
  await new Promise((resolve) => setTimeout(resolve, 450))
  prodKey.value = generateKey("lm_live_")
  prodLastUsed.value = "Just rotated"
}
</script>

<template>
  <div class="flex w-full max-w-lg flex-col gap-3">
    <ApiKeyField
      label="Production secret"
      :value="prodKey"
      status="active"
      :last-used="prodLastUsed"
      expires-at="Never expires"
      @rotate="handleRotate"
    />
    <ApiKeyField
      label="Staging webhook key"
      value="lm_test_3k8n1p6r4t9w2y5u7i0o8a4s"
      status="expiring"
      last-used="2 days ago"
      expires-at="Expires in 4 days"
    />
    <ApiKeyField
      label="Legacy CI token"
      value="lm_live_0a9s8d7f6g5h4j3k2l1z9x8c"
      status="revoked"
      last-used="19 days ago"
      expires-at="Revoked Nov 12"
    />
  </div>
</template>
