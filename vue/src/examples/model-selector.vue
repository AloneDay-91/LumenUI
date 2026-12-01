<script setup lang="ts">
import { ref } from "vue"

import { ModelSelector } from "@/components/ui/model-selector"

const model = ref("planar-large")
const effort = ref("medium")
const models = [
  { value: "planar-large", label: "Planar Large", description: "Best answers. Thinks before it replies." },
  { value: "planar-small", label: "Planar Small", description: "Fast and cheap, for short tasks." },
]
</script>

<template>
  <ModelSelector
    v-model:model="model"
    v-model:effort="effort"
    :models="models"
    :show-effort="model === 'planar-large'"
  />
</template>
