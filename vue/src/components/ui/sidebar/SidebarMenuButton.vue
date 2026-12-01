<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import type { PrimitiveProps } from "reka-ui"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import SidebarMenuButtonPrimitive from "./SidebarMenuButtonPrimitive.vue"
import { useSidebar } from "./context"
import type { SidebarMenuButtonVariantProps } from "./variants"

/**
 * A row of the menu. `tooltip` shows its label beside the collapsed icon rail.
 * `as` / `as-child` render a link or a router link instead of a button.
 */
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<
    PrimitiveProps & {
      isActive?: boolean
      size?: SidebarMenuButtonVariantProps["size"]
      tooltip?: string
      class?: HTMLAttributes["class"]
    }
  >(),
  { as: "button", isActive: false, size: "default" },
)

const { state, isMobile, side } = useSidebar()
const buttonSize = computed(() => (props.size === "sm" ? "sm" : props.size === "lg" ? "lg" : "default"))
// Always the same tree when a tooltip is set: switching wrappers on collapse
// would remount the row and cut its label fade.
const showTooltip = computed(() => state.value === "collapsed" && !isMobile.value)
</script>

<template>
  <Tooltip v-if="tooltip" :disabled="!showTooltip">
    <TooltipTrigger as-child>
      <SidebarMenuButtonPrimitive
        v-bind="$attrs"
        :as="as"
        :as-child="asChild"
        :is-active="isActive"
        :size="buttonSize"
        :class="props.class"
      >
        <slot />
      </SidebarMenuButtonPrimitive>
    </TooltipTrigger>
    <TooltipContent :side="side === 'right' ? 'left' : 'right'">
      {{ tooltip }}
    </TooltipContent>
  </Tooltip>
  <SidebarMenuButtonPrimitive
    v-else
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :is-active="isActive"
    :size="buttonSize"
    :class="props.class"
  >
    <slot />
  </SidebarMenuButtonPrimitive>
</template>
