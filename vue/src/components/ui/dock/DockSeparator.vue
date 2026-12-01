<script setup lang="ts">
import { computed, inject, type HTMLAttributes } from "vue"
import type { SeparatorProps } from "reka-ui"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { DockContextKey, defaultDockContext } from "./context"

const props = defineProps<Omit<SeparatorProps, "orientation"> & { class?: HTMLAttributes["class"] }>()

const ctx = inject(DockContextKey, defaultDockContext, true)

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <Separator
    data-slot="dock-separator"
    v-bind="delegated"
    :orientation="ctx.orientation.value === 'horizontal' ? 'vertical' : 'horizontal'"
    :class="cn(ctx.orientation.value === 'horizontal' ? 'mx-0.5 my-1 h-7' : 'mx-1 my-0.5 w-7', props.class)"
  />
</template>
