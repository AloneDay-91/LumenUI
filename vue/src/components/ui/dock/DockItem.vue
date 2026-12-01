<script setup lang="ts">
import { computed, inject, ref, watchEffect, type FunctionalComponent, type HTMLAttributes } from "vue"
import { TooltipProvider, TooltipRoot } from "reka-ui"

import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { DockContextKey, defaultDockContext } from "./context"

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** Tooltip text and accessible name. */
    label?: string
    active?: boolean
    type?: "button" | "submit" | "reset"
    disabled?: boolean
    class?: HTMLAttributes["class"]
  }>(),
  { active: false, type: "button", disabled: false }
)

const dockCtx = inject(DockContextKey, null)
const ctx = dockCtx ?? defaultDockContext()

// Reka's TooltipRoot needs a provider. Dock supplies one; a lone DockItem gets its own.
const PassThrough: FunctionalComponent = (_, { slots }) => slots.default?.()
const providerWrapper = dockCtx ? PassThrough : TooltipProvider

const el = ref<HTMLButtonElement | null>(null)
const scale = ref(1)

watchEffect(() => {
  const pointerPos = ctx.pointerPos.value
  const orientation = ctx.orientation.value
  const distance = ctx.distance.value
  const magnification = ctx.magnification.value
  if (ctx.reducedMotion.value || pointerPos === null || !el.value) {
    scale.value = 1
    return
  }
  const rect = el.value.getBoundingClientRect()
  const center = orientation === "horizontal" ? rect.left + rect.width / 2 : rect.top + rect.height / 2
  const delta = Math.abs(pointerPos - center)
  if (delta >= distance) {
    scale.value = 1
    return
  }
  const ratio = Math.cos((delta / distance) * (Math.PI / 2))
  scale.value = 1 + (magnification - 1) * ratio
})

const style = computed(() => {
  const horizontal = ctx.orientation.value === "horizontal"
  const lift = (scale.value - 1) * 10
  const transform =
    scale.value === 1
      ? undefined
      : horizontal
        ? `translateY(${-lift.toFixed(2)}px) scale(${scale.value.toFixed(3)})`
        : `translateX(${lift.toFixed(2)}px) scale(${scale.value.toFixed(3)})`
  return { transform, transformOrigin: horizontal ? "bottom center" : "left center" }
})

const itemClassName =
  "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-muted/60 text-foreground transition-[transform,background-color,color] duration-150 ease-out outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0"
</script>

<template>
  <!-- Without a label the tooltip is disabled and no content is rendered, like the React version. -->
  <component :is="providerWrapper">
    <TooltipRoot :disabled="!label">
      <TooltipTrigger as-child>
        <button
          ref="el"
          :type="type"
          :disabled="disabled"
          data-slot="dock-item"
          :data-active="active ? '' : undefined"
          :aria-label="label"
          :style="style"
          v-bind="$attrs"
          :class="
            cn(
              itemClassName,
              active && 'bg-primary/12 text-primary hover:bg-primary/18',
              ctx.reducedMotion.value && 'transition-colors',
              props.class,
            )
          "
        >
          <slot />
          <span
            v-if="active"
            aria-hidden="true"
            data-slot="dock-item-indicator"
            :class="
              cn(
                'pointer-events-none absolute size-1 rounded-full bg-primary',
                ctx.orientation.value === 'horizontal'
                  ? '-bottom-1 left-1/2 -translate-x-1/2'
                  : 'top-1/2 -left-1 -translate-y-1/2',
              )
            "
          />
        </button>
      </TooltipTrigger>
      <TooltipContent
        v-if="label"
        :side="ctx.orientation.value === 'horizontal' ? 'top' : 'right'"
        :side-offset="10"
      >
        {{ label }}
      </TooltipContent>
    </TooltipRoot>
  </component>
</template>
