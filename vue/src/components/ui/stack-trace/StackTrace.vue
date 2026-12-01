<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { Bug } from "@lucide/vue"
import { useForwardPropsEmits, type CollapsibleRootEmits, type CollapsibleRootProps } from "reka-ui"

import { CopyButton } from "@/components/ui/copy-button"
import { Trace, TraceContent, TraceTrigger } from "@/components/ui/trace"
import FrameRow from "./FrameRow.vue"
import { parseStack, type StackFrame } from "./parse"

/**
 * A failed call: the error name and message on the row, the frames below.
 * Your code first; frames from dependencies fold behind a count.
 */
const props = withDefaults(
  defineProps<
    CollapsibleRootProps & {
      name?: string
      message: string
      /** A raw stack string, parsed for you. */
      stack?: string
      /** Or frames you parsed yourself. */
      frames?: StackFrame[]
      class?: HTMLAttributes["class"]
    }
  >(),
  { name: "Error", defaultOpen: true, open: undefined },
)
const emits = defineEmits<CollapsibleRootEmits>()

const delegated = computed(() => {
  const { class: _class, name: _name, message: _message, stack: _stack, frames: _frames, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

const frames = computed(() => props.frames ?? (props.stack ? parseStack(props.stack) : []))
const own = computed(() => frames.value.filter((frame) => !frame.internal))
const internal = computed(() => frames.value.filter((frame) => frame.internal))
</script>

<template>
  <Trace data-slot="stack-trace" variant="card" status="error" v-bind="forwarded" :class="props.class">
    <TraceTrigger :show-status="false">
      <template #icon><Bug /></template>
      <span class="font-mono text-crimson-ink">{{ name }}</span>
      <span class="text-muted-foreground">: {{ message }}</span>
    </TraceTrigger>
    <TraceContent>
      <div class="relative">
        <CopyButton
          v-if="stack"
          :value="`${name}: ${message}\n${stack}`"
          size="icon-xs"
          label="Copy stack"
          class="absolute end-1.5 top-1.5"
        />
        <ol class="m-0 flex list-none flex-col p-1.5 pe-9">
          <FrameRow v-for="(frame, index) in own" :key="index" :frame="frame" />
        </ol>
        <details v-if="internal.length > 0" class="border-t border-border">
          <summary
            class="cursor-pointer list-none px-3 py-2 text-muted-foreground outline-none select-none hover:text-foreground focus-visible:bg-muted/50 [&::-webkit-details-marker]:hidden"
          >
            {{ internal.length }} frames from dependencies
          </summary>
          <ol class="m-0 flex list-none flex-col p-1.5 pt-0 opacity-70">
            <FrameRow v-for="(frame, index) in internal" :key="index" :frame="frame" />
          </ol>
        </details>
      </div>
    </TraceContent>
  </Trace>
</template>
