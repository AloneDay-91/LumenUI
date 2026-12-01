<script setup lang="ts">
import { ref } from "vue"
import { Badge } from "@/components/ui/badge"
import { CreditCardInput, type CreditCardValue } from "@/components/ui/credit-card-input"

const card = ref<CreditCardValue>({
  number: "",
  expiry: "",
  cvc: "",
  brand: "unknown",
  valid: false,
})
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2.5">
    <CreditCardInput v-model="card" />
    <div class="flex items-center justify-between text-xs text-muted-foreground">
      <span>Try 4242 4242 4242 4242</span>
      <Badge :color="card.valid ? 'jade' : 'gray'">
        {{ card.valid ? "Ready to submit" : "Incomplete" }}
      </Badge>
    </div>
  </div>
</template>
