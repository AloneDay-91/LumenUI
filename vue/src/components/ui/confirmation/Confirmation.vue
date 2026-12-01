<script setup lang="ts">
import { computed, useId, type HTMLAttributes } from "vue"
import { Check, ShieldAlert, X } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"
import type { ConfirmationLabels, ConfirmationState } from "."

/**
 * Asks before a tool runs: what it will do, the arguments, and Approve or
 * Deny. Once answered, the card shrinks to one line that says what was decided.
 * `#title` and `#description` slots take rich content.
 */
const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    /** The tool arguments, printed as JSON. */
    input?: unknown
    state?: ConfirmationState
    labels?: ConfirmationLabels
    class?: HTMLAttributes["class"]
  }>(),
  { state: "pending", labels: () => ({}), input: undefined },
)

const emit = defineEmits<{ approve: []; deny: [] }>()

const titleId = useId()
const approved = computed(() => props.state === "approved")
const code = computed(() =>
  props.input === undefined ? "" : typeof props.input === "string" ? props.input : JSON.stringify(props.input, null, 2),
)
</script>

<template>
  <div
    v-if="state !== 'pending'"
    data-slot="confirmation"
    :data-state="state"
    :class="cn('flex items-center gap-2 text-xs text-muted-foreground', props.class)"
  >
    <Check v-if="approved" aria-hidden="true" class="size-3.5 text-jade-ink" />
    <X v-else aria-hidden="true" class="size-3.5 text-crimson-ink" />
    <span>
      {{ approved ? (labels.approved ?? "Approved") : (labels.denied ?? "Denied") }}:
      <span class="text-foreground"><slot name="title">{{ title }}</slot></span>
    </span>
  </div>

  <section
    v-else
    data-slot="confirmation"
    :data-state="state"
    :aria-labelledby="titleId"
    :class="cn('flex flex-col gap-3 rounded-2xl border border-orange-line bg-card p-3 text-xs', props.class)"
  >
    <div class="flex items-start gap-2.5">
      <span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-orange-wash text-orange-ink">
        <ShieldAlert aria-hidden="true" class="size-3.5" />
      </span>
      <div class="flex min-w-0 flex-col gap-0.5 pt-0.5">
        <h3 :id="titleId" class="m-0 text-sm font-medium">
          <slot name="title">{{ title }}</slot>
        </h3>
        <p v-if="$slots.description || description" class="m-0 text-muted-foreground">
          <slot name="description">{{ description }}</slot>
        </p>
      </div>
    </div>
    <CodeBlock v-if="input !== undefined" :code="code" :copyable="false" wrap class="[&>pre]:p-2.5" />
    <div class="flex justify-end gap-2">
      <Button variant="ghost" size="sm" @click="emit('deny')">
        {{ labels.deny ?? "Deny" }}
      </Button>
      <Button size="sm" @click="emit('approve')">
        {{ labels.approve ?? "Approve" }}
      </Button>
    </div>
  </section>
</template>
