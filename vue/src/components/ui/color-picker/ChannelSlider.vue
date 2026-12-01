<script setup lang="ts">
import { SliderRoot, SliderThumb, SliderTrack } from "reka-ui"

import { cn } from "@/lib/utils"
import { checker } from "./color"

const props = defineProps<{
  label: string
  value: number
  max: number
  step: number
  valueText: string
  background: string
  thumbColor: string
  checkered?: boolean
}>()
const emit = defineEmits<{ change: [value: number] }>()

// Reka positions the thumb with `left` and `transform`; `top-1/2 -mt-2` centres it on the track.
const thumbClassName =
  "top-1/2 -mt-2 block size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40"

function onUpdate(next: number[] | undefined) {
  if (next && next[0] !== undefined) emit("change", next[0])
}
</script>

<template>
  <SliderRoot
    :model-value="[props.value]"
    :min="0"
    :max="max"
    :step="step"
    thumb-alignment="overflow"
    class="flex w-full touch-none"
    @update:model-value="onUpdate"
  >
    <div class="flex h-4 w-full cursor-pointer items-center">
      <SliderTrack
        :class="cn('relative h-3 w-full rounded-full ring-1 ring-foreground/5 ring-inset select-none', checkered && checker)"
      >
        <span aria-hidden="true" class="absolute inset-0 rounded-full" :style="{ background }" />
        <SliderThumb
          :aria-label="label"
          :aria-valuetext="valueText"
          :class="thumbClassName"
          :style="{ backgroundColor: thumbColor }"
        />
      </SliderTrack>
    </div>
  </SliderRoot>
</template>
