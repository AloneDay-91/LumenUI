<script setup lang="ts">
import { computed, provide, type HTMLAttributes } from "vue"

import { ButtonGroup, type ButtonGroupVariantProps } from "@/components/ui/button-group"
import type { ButtonVariantProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SplitButtonContextKey } from "./context"

/**
 * A main action joined to a menu of related actions. Variant, size and
 * disabled are set once here and shared by both halves.
 */
const props = withDefaults(
  defineProps<{
    variant?: ButtonVariantProps["variant"]
    size?: ButtonVariantProps["size"]
    disabled?: boolean
    orientation?: ButtonGroupVariantProps["orientation"]
    class?: HTMLAttributes["class"]
  }>(),
  { variant: "default", size: "default", disabled: undefined, orientation: "horizontal" },
)

provide(
  SplitButtonContextKey,
  computed(() => ({ variant: props.variant, size: props.size, disabled: props.disabled })),
)
</script>

<template>
  <ButtonGroup data-slot="split-button" :data-variant="variant" :orientation="orientation" :class="cn('w-fit', props.class)">
    <slot />
  </ButtonGroup>
</template>
