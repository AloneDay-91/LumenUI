<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { ChevronDown } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import { useSplitButton } from "./context"

/** The chevron half. Its default slot takes Menu items. */
const props = withDefaults(
  defineProps<{
    /** Accessible name of the chevron button. */
    label?: string
    align?: "start" | "center" | "end"
    class?: HTMLAttributes["class"]
    contentClass?: HTMLAttributes["class"]
  }>(),
  { label: "More options", align: "end" },
)

const context = useSplitButton()

const iconSize = computed(() => {
  const size = context.value.size
  return size === "xs" ? "icon-xs" : size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"
})

const filled = computed(() => {
  const variant = context.value.variant ?? "default"
  return variant === "default" || variant === "secondary" || variant === "destructive"
})
</script>

<template>
  <Menu>
    <MenuTrigger as-child :disabled="context.disabled">
      <Button
        data-slot="split-button-trigger"
        :variant="context.variant"
        :size="iconSize"
        :aria-label="label"
        :disabled="context.disabled"
        :class="
          cn(
            // Set here, not by ButtonGroup: the menu may insert elements in the group,
            // so this button is not always its :last-child.
            'rounded-s-none! rounded-e-4xl!',
            // A hairline between two filled halves; outline already has its borders.
            filled && 'border-s-current/15',
            props.class,
          )
        "
      >
        <ChevronDown aria-hidden="true" />
      </Button>
    </MenuTrigger>
    <MenuContent :align="align" :class="cn('w-auto min-w-44', contentClass)">
      <slot />
    </MenuContent>
  </Menu>
</template>
