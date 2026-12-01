<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { Badge, type BadgeColor, type BadgeVariantProps } from "@/components/ui/badge"

/** A count pinned to the end of a menu row. Props and attributes go to the outline Badge. */
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    variant?: BadgeVariantProps["variant"]
    color?: BadgeColor
    highContrast?: boolean
    class?: HTMLAttributes["class"]
  }>(),
  { variant: "outline", highContrast: false },
)
</script>

<template>
  <span
    data-slot="sidebar-menu-badge"
    class="pointer-events-none absolute top-1/2 right-1.5 flex -translate-y-1/2 transition-opacity duration-200 group-data-[collapsible=icon]/sidebar:opacity-0"
  >
    <Badge v-bind="$attrs" :variant="variant" :color="color" :high-contrast="highContrast" :class="props.class">
      <slot />
    </Badge>
  </span>
</template>
