<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import type { PrimitiveProps } from "reka-ui"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSplitButton } from "./context"

/** The main half. Variant, size and disabled come from SplitButton. */
const props = withDefaults(
  defineProps<PrimitiveProps & { loading?: boolean; class?: HTMLAttributes["class"] }>(),
  { as: "button" },
)

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})

const context = useSplitButton()
</script>

<template>
  <Button
    data-slot="split-button-action"
    v-bind="delegated"
    :variant="context.variant"
    :size="context.size"
    :disabled="context.disabled"
    :class="cn('rounded-s-4xl! rounded-e-none!', props.class)"
  >
    <slot />
  </Button>
</template>
