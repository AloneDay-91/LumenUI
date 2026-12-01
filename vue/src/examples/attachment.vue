<script setup lang="ts">
import { ref } from "vue"

import { Attachment, AttachmentList } from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"

const samplePreview =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141b2d"/><stop offset="50%" stop-color="#2c698d"/><stop offset="100%" stop-color="#bae8e8"/></linearGradient></defs><rect width="480" height="320" fill="url(#g)"/><circle cx="340" cy="110" r="76" fill="#fff5eb" opacity="0.22"/><rect x="44" y="180" width="220" height="84" rx="14" fill="#ffffff" opacity="0.16"/></svg>`,
  )

const initial = [
  { name: "hero-banner.png", type: "image/png", size: 428_000, previewUrl: samplePreview },
  { name: "brief.pdf", type: "application/pdf", size: 182_000 },
  { name: "tokens.json", type: "application/json", size: 4_200 },
  { name: "metrics.csv", type: "text/csv", size: 28_400 },
]

const files = ref([...initial])

function remove(name: string) {
  files.value = files.value.filter((file) => file.name !== name)
}
</script>

<template>
  <Button v-if="files.length === 0" variant="outline" size="sm" @click="files = [...initial]">
    Reset attachments
  </Button>
  <AttachmentList v-else>
    <Attachment v-for="file in files" :key="file.name" v-bind="file" @download="() => {}" @remove="remove(file.name)" />
  </AttachmentList>
</template>
