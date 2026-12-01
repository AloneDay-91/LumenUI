<script setup lang="ts">
import { computed, type FunctionalComponent, type HTMLAttributes, type VNode, Comment, Fragment, Text } from "vue"

import { Typography } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { parseMarkdown, renderMarkdownBlocks } from "./markdown"

/**
 * Markdown rendered with Planar's Typography: headings, lists and task lists,
 * tables, quotes, code blocks with a copy button, links, and images. Text is
 * escaped, raw HTML is shown as text, and only safe link schemes are kept.
 * Pass the source as `source`, or as plain text in the default slot.
 */
const props = withDefaults(
  defineProps<{
    /** The Markdown source. Takes precedence over the default slot's text. */
    source?: string
    class?: HTMLAttributes["class"]
    /** `article` for pages, `compact` for chat replies and cards. */
    variant?: "article" | "compact"
    /** Shift heading levels down, e.g. 1 turns # into h2 inside a page that has its h1. */
    headingOffset?: number
    /** Give headings ids from their text, for anchor links. */
    headingIds?: boolean
    /** A copy button on code blocks. */
    copyCode?: boolean
  }>(),
  { variant: "article", headingOffset: 0, headingIds: false, copyCode: true },
)

const slots = defineSlots<{ default?: () => VNode[] }>()

function textOf(nodes: VNode[] | undefined): string {
  if (!nodes) return ""
  return nodes
    .map((node) => {
      if (node.type === Comment) return ""
      if (node.type === Text) return String(node.children ?? "")
      if (node.type === Fragment && Array.isArray(node.children)) return textOf(node.children as VNode[])
      return typeof node.children === "string" ? node.children : ""
    })
    .join("")
}

const source = computed(() => props.source ?? textOf(slots.default?.()))
const blocks = computed(() => parseMarkdown(source.value ?? ""))

const Blocks: FunctionalComponent = () =>
  renderMarkdownBlocks(blocks.value, {
    headingOffset: props.headingOffset,
    headingIds: props.headingIds,
    copyCode: props.copyCode,
  })
</script>

<template>
  <Typography data-markdown="" :variant="variant" :class="cn('[&_img]:max-w-full [&_img]:rounded-xl', props.class)">
    <Blocks />
  </Typography>
</template>
