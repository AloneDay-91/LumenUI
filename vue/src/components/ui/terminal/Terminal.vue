<script setup lang="ts">
import { computed, nextTick, ref, watch, type HTMLAttributes } from "vue"
import { SquareTerminal } from "@lucide/vue"
import { useForwardPropsEmits, type CollapsibleRootEmits, type CollapsibleRootProps } from "reka-ui"

import { CopyButton } from "@/components/ui/copy-button"
import { Trace, TraceContent, TraceTrigger, type TraceStatus } from "@/components/ui/trace"
import { cn } from "@/lib/utils"

/**
 * A command the agent runs and its output as it streams. Ink on a dark pane
 * in both themes, like a real terminal; the exit code sets the status.
 */
const props = withDefaults(
  defineProps<
    CollapsibleRootProps & {
      command: string
      output?: string
      /** Running until an exit code arrives, unless set. */
      status?: TraceStatus
      exitCode?: number
      cwd?: string
      maxHeight?: string
      class?: HTMLAttributes["class"]
    }
  >(),
  { output: "", maxHeight: "16rem", defaultOpen: true, open: undefined },
)
const emits = defineEmits<CollapsibleRootEmits>()

const delegated = computed(() => {
  const {
    class: _class,
    command: _command,
    output: _output,
    status: _status,
    exitCode: _exitCode,
    cwd: _cwd,
    maxHeight: _maxHeight,
    ...rest
  } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

const resolved = computed<TraceStatus>(
  () => props.status ?? (props.exitCode === undefined ? "running" : props.exitCode === 0 ? "done" : "error"),
)

const body = ref<HTMLPreElement>()

// Follow the output while it streams.
watch(
  () => [props.output, resolved.value] as const,
  async () => {
    await nextTick()
    if (body.value && resolved.value === "running") body.value.scrollTop = body.value.scrollHeight
  },
  { immediate: true },
)
</script>

<template>
  <Trace data-slot="terminal" variant="card" :status="resolved" v-bind="forwarded" :class="props.class">
    <TraceTrigger>
      <template #icon><SquareTerminal /></template>
      <template v-if="exitCode !== undefined" #meta>
        <span class="font-mono text-[11px]">exit {{ exitCode }}</span>
      </template>
      <span class="font-mono">{{ command }}</span>
    </TraceTrigger>
    <TraceContent>
      <div class="relative bg-neutral-950 text-neutral-100">
        <CopyButton
          :value="`$ ${command}\n${output}`"
          size="icon-xs"
          label="Copy output"
          class="absolute end-1.5 top-1.5 text-neutral-400 hover:bg-white/10 hover:text-neutral-100"
        />
        <pre
          ref="body"
          tabindex="0"
          :aria-live="resolved === 'running' ? 'polite' : undefined"
          class="m-0 overflow-auto p-3 pe-10 font-mono text-[12px] leading-5 whitespace-pre-wrap outline-none focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:ring-inset"
          :style="{ maxHeight }"
        ><span class="text-neutral-500 select-none">{{ cwd ? `${cwd} ` : "" }}$ </span><span class="text-neutral-50">{{ command }}</span>{{ "\n" }}<span :class="cn(resolved === 'error' ? 'text-red-300' : 'text-neutral-300')">{{ output }}</span><span v-if="resolved === 'running'" aria-hidden="true" class="ms-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-neutral-300" /></pre>
      </div>
    </TraceContent>
  </Trace>
</template>
