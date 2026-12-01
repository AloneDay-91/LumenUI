<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { Primitive, type PrimitiveProps } from "reka-ui"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { sidebarMenuButtonVariants } from "./variants"

const props = withDefaults(
  defineProps<
    PrimitiveProps & {
      isActive?: boolean
      size?: "default" | "sm" | "lg"
      class?: HTMLAttributes["class"]
    }
  >(),
  { as: "button", isActive: false, size: "default" },
)
</script>

<template>
  <Primitive
    data-slot="sidebar-menu-button"
    :as="as"
    :as-child="asChild"
    :type="!asChild && as === 'button' ? 'button' : undefined"
    :data-active="isActive ? '' : undefined"
    :class="cn(buttonVariants({ variant: 'ghost', size: null }), sidebarMenuButtonVariants({ size }), props.class)"
  >
    <slot />
  </Primitive>
</template>
