<script setup lang="ts">
import { computed } from "vue"

import { clamp, formatColor, hsvToRgb, type Hsva } from "./color"

const props = defineProps<{ hsva: Hsva; label: string }>()
const emit = defineEmits<{ change: [next: Hsva] }>()

const thumbClassName =
  "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)]"

const thumbStyle = computed(() => ({
  left: `${props.hsva.s * 100}%`,
  top: `${(1 - props.hsva.v) * 100}%`,
  backgroundColor: formatColor(hsvToRgb({ ...props.hsva, a: 1 }), "hex"),
}))

function move(event: PointerEvent) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  emit("change", {
    ...props.hsva,
    s: clamp((event.clientX - rect.left) / rect.width),
    v: 1 - clamp((event.clientY - rect.top) / rect.height),
  })
}

function onPointerDown(event: PointerEvent) {
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  move(event)
}

function onPointerMove(event: PointerEvent) {
  if ((event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) move(event)
}

function onKeyDown(event: KeyboardEvent) {
  const step = event.shiftKey ? 0.1 : 0.01
  const next = { ...props.hsva }
  if (event.key === "ArrowRight") next.s = clamp(props.hsva.s + step)
  else if (event.key === "ArrowLeft") next.s = clamp(props.hsva.s - step)
  else if (event.key === "ArrowUp") next.v = clamp(props.hsva.v + step)
  else if (event.key === "ArrowDown") next.v = clamp(props.hsva.v - step)
  else return
  event.preventDefault()
  emit("change", next)
}
</script>

<template>
  <div
    role="slider"
    aria-roledescription="2D slider"
    :aria-label="label"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(hsva.s * 100)"
    :aria-valuetext="`Saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`"
    tabindex="0"
    data-slot="color-picker-area"
    class="relative h-36 w-full cursor-crosshair touch-none overflow-hidden rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
    :style="{ backgroundColor: `hsl(${hsva.h} 100% 50%)` }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @keydown="onKeyDown"
  >
    <div class="pointer-events-none absolute inset-0 bg-linear-to-r from-white to-transparent" />
    <div class="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent to-black" />
    <span aria-hidden="true" :class="thumbClassName" :style="thumbStyle" />
  </div>
</template>
