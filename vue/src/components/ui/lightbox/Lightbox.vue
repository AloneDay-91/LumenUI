<script setup lang="ts">
import LightboxOverlay from "./LightboxOverlay.vue"
import type { LightboxProps } from "."

const props = withDefaults(defineProps<LightboxProps>(), {
  index: undefined,
  defaultIndex: 0,
  showThumbnails: true,
  loop: true,
})

const emit = defineEmits<{
  "update:open": [open: boolean]
  "update:index": [index: number]
}>()
</script>

<template>
  <Teleport to="body">
    <LightboxOverlay
      v-if="props.open && props.items.length > 0"
      :items="props.items"
      :index="props.index"
      :default-index="props.defaultIndex"
      :show-thumbnails="props.showThumbnails"
      :loop="props.loop"
      :class="props.class"
      @close="emit('update:open', false)"
      @update:index="(value: number) => emit('update:index', value)"
    />
  </Teleport>
</template>
