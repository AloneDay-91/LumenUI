<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { ListTodo } from "@lucide/vue"
import { useForwardPropsEmits, type CollapsibleRootEmits, type CollapsibleRootProps } from "reka-ui"

import { Trace, TraceContent, TraceTrigger, type TraceStatus } from "@/components/ui/trace"
import QueueRow from "./QueueRow.vue"
import type { QueueItem } from "."

/**
 * The agent's todo list: what is left on top, what is done folded below it,
 * struck through. A card Trace whose meta counts what remains.
 */
const props = withDefaults(
  defineProps<
    CollapsibleRootProps & {
      title?: string
      items: QueueItem[]
      doneLabel?: (count: number) => string
      class?: HTMLAttributes["class"]
    }
  >(),
  { title: "To do", doneLabel: (count: number) => `Done (${count})`, defaultOpen: true, open: undefined },
)
const emits = defineEmits<CollapsibleRootEmits>()

defineSlots<{
  /** Replaces the header label. */
  title?: () => unknown
  /** Replaces an item's title. */
  item?: (props: { item: QueueItem }) => unknown
}>()

const delegated = computed(() => {
  const { class: _class, title: _title, items: _items, doneLabel: _doneLabel, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

const left = computed(() => props.items.filter((item) => item.status !== "done"))
const done = computed(() => props.items.filter((item) => item.status === "done"))
const status = computed<TraceStatus>(() =>
  left.value.some((item) => item.status === "running") ? "running" : left.value.length === 0 ? "done" : "pending",
)
</script>

<template>
  <Trace data-slot="queue" variant="card" :status="status" v-bind="forwarded" :class="props.class">
    <TraceTrigger :show-status="false">
      <template #icon><ListTodo /></template>
      <template #meta><span class="font-mono text-[11px]">{{ left.length }} left</span></template>
      <slot name="title">{{ title }}</slot>
    </TraceTrigger>
    <TraceContent>
      <ul class="m-0 flex list-none flex-col gap-1.5 p-3">
        <QueueRow v-for="item in left" :key="item.id" :item="item">
          <slot name="item" :item="item">{{ item.title }}</slot>
        </QueueRow>
      </ul>
      <details v-if="done.length > 0" class="group/queue-done border-t border-border">
        <summary
          class="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-muted-foreground outline-none select-none hover:text-foreground focus-visible:bg-muted/50 [&::-webkit-details-marker]:hidden"
        >
          {{ doneLabel(done.length) }}
        </summary>
        <ul class="m-0 flex list-none flex-col gap-1.5 px-3 pb-3">
          <QueueRow v-for="item in done" :key="item.id" :item="item">
            <slot name="item" :item="item">{{ item.title }}</slot>
          </QueueRow>
        </ul>
      </details>
    </TraceContent>
  </Trace>
</template>
