<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"

import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from "@/components/ui/preview-card"
import { SiteMark, hostOf } from "@/components/ui/sources"
import { cn } from "@/lib/utils"

/**
 * A source in the sentence: a small pill with the site name that opens a
 * preview on hover or focus, with the title, the excerpt, and the link.
 */
const props = defineProps<{
  href: string
  title?: string
  excerpt?: string
  /** Shows "[1]" style numbering instead of the site name. */
  index?: number
  class?: HTMLAttributes["class"]
}>()

defineSlots<{
  title?: () => unknown
  excerpt?: () => unknown
}>()

const host = computed(() => hostOf(props.href))

const triggerClassName =
  "mx-0.5 inline-flex h-[1.125rem] translate-y-[-1px] items-center rounded-full bg-secondary px-1.5 align-middle font-mono text-[10px] font-medium text-secondary-foreground no-underline outline-none hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)] focus-visible:ring-3 focus-visible:ring-ring/30"
</script>

<template>
  <PreviewCard>
    <PreviewCardTrigger
      :href="href"
      target="_blank"
      rel="noreferrer"
      data-slot="inline-citation"
      :class="cn(triggerClassName, props.class)"
    >
      {{ index !== undefined ? index : host }}
    </PreviewCardTrigger>
    <PreviewCardContent class="flex w-80 flex-col gap-2">
      <span class="flex items-center gap-2 text-muted-foreground">
        <SiteMark :href="href" />
        {{ host }}
      </span>
      <span class="text-sm leading-5 font-medium text-foreground"><slot name="title">{{ title }}</slot></span>
      <span v-if="$slots.excerpt || excerpt" class="line-clamp-3 leading-5 text-muted-foreground">
        <slot name="excerpt">{{ excerpt }}</slot>
      </span>
    </PreviewCardContent>
  </PreviewCard>
</template>
