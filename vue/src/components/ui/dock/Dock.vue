<script setup lang="ts">
import { provide, ref, toRef, type HTMLAttributes } from "vue"
import { useMediaQuery } from "@vueuse/core"
import { TooltipProvider } from "reka-ui"

import { cn } from "@/lib/utils"
import { DockContextKey, type DockOrientation } from "./context"

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    orientation?: DockOrientation
    /** Maximum scale factor of the item under the pointer. */
    magnification?: number
    /** Proximity radius in pixels. */
    distance?: number
    class?: HTMLAttributes["class"]
  }>(),
  { orientation: "horizontal", magnification: 1.45, distance: 120 }
)

const pointerPos = ref<number | null>(null)
const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")

// Your own @mousemove / @mouseleave listeners still run: Vue merges them with these.
function handleMouseMove(event: MouseEvent) {
  if (!reducedMotion.value) {
    pointerPos.value = props.orientation === "horizontal" ? event.clientX : event.clientY
  }
}

function handleMouseLeave() {
  pointerPos.value = null
}

provide(DockContextKey, {
  pointerPos,
  orientation: toRef(props, "orientation"),
  magnification: toRef(props, "magnification"),
  distance: toRef(props, "distance"),
  reducedMotion,
})
</script>

<template>
  <TooltipProvider :delay-duration="150">
    <div
      role="toolbar"
      :aria-orientation="orientation"
      data-slot="dock"
      :data-orientation="orientation"
      v-bind="$attrs"
      :class="
        cn(
          'inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card/85 p-1.5 shadow-lg backdrop-blur-md',
          orientation === 'horizontal' ? 'flex-row items-end' : 'flex-col items-center',
          props.class,
        )
      "
      @mousemove="handleMouseMove"
      @mouseleave="handleMouseLeave"
    >
      <slot />
    </div>
  </TooltipProvider>
</template>
