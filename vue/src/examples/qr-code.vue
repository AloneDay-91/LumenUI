<script setup lang="ts">
import { ref } from "vue"
import { Sparkles } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { QrCode } from "@/components/ui/qr-code"

const value = ref("https://planarui.dev")
const showLogo = ref(true)
</script>

<template>
  <div class="flex w-full max-w-sm flex-col items-center gap-4">
    <QrCode :value="value || 'https://planarui.dev'" :size="180" downloadable>
      <template v-if="showLogo" #logo>
        <Sparkles class="size-4 text-primary" />
      </template>
    </QrCode>
    <div class="flex w-full items-center gap-2">
      <Input v-model="value" placeholder="Enter URL or text..." aria-label="QR code content" />
      <Button type="button" variant="outline" size="sm" @click="showLogo = !showLogo">
        {{ showLogo ? "Hide logo" : "Show logo" }}
      </Button>
    </div>
  </div>
</template>
