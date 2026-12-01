<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import type { SeparatorProps } from "reka-ui"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

const props = defineProps<SeparatorProps & { class?: HTMLAttributes["class"] }>()

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <Separator
    data-slot="sidebar-separator"
    v-bind="delegated"
    :class="cn('mx-2 bg-border data-[orientation=horizontal]:w-auto', props.class)"
  />
</template>
