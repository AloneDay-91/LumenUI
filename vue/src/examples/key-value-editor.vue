<script setup lang="ts">
import { ref } from "vue"
import { KeyValueEditor, type KeyValuePair } from "@/components/ui/key-value-editor"

const pairs = ref<KeyValuePair[]>([
  { id: "kv-1", key: "NEXT_PUBLIC_APP_URL", value: "https://planarui.dev" },
  { id: "kv-2", key: "DATABASE_URL", value: "postgres://user:pass@db.internal:5432/app", secret: true },
  { id: "kv-3", key: "STRIPE_SECRET_KEY", value: "sk_test_51N9xPlanarUI", secret: true },
])
</script>

<template>
  <div class="w-full max-w-xl">
    <KeyValueEditor v-model="pairs" />
  </div>
</template>
