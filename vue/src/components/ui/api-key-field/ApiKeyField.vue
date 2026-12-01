<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from "vue"
import { CalendarClock, Clock, Eye, EyeOff, KeyRound, RefreshCw, TriangleAlert } from "@lucide/vue"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"
import { STATUS_META, derivePrefix, formatMaskedKey, type ApiKeyStatus } from "./meta"

const props = withDefaults(
  defineProps<{
    /** Human-readable name for the key (e.g. "Production secret"). */
    label?: string
    /** Full secret or API key value. */
    value: string
    /** Visible prefix shown while masked. Defaults to the leading token before `_` or first 8 chars. */
    prefix?: string
    /** Number of trailing characters kept visible when masked. */
    visibleSuffixLength?: number
    /** Lifecycle status badge. */
    status?: ApiKeyStatus
    /** Human-readable last used timestamp (e.g. "2 hours ago"). */
    lastUsed?: string
    /** Human-readable expiration text (e.g. "Expires in 5 days"). */
    expiresAt?: string
    /** Initial reveal state when uncontrolled. */
    defaultRevealed?: boolean
    /** Called when the user confirms rotating the key; bind with `@rotate`. Awaited when async. */
    onRotate?: () => void | Promise<void>
    /** Disables reveal, copy, and rotate actions. */
    disabled?: boolean
    class?: HTMLAttributes["class"]
  }>(),
  { visibleSuffixLength: 4, status: "active", defaultRevealed: false, disabled: false }
)

const emit = defineEmits<{
  /** Fired after the key is copied. */
  copy: [value: string]
}>()

/** Controlled reveal state (`v-model:revealed`). */
const revealedModel = defineModel<boolean | undefined>("revealed", { default: undefined })
const uncontrolledRevealed = ref(props.defaultRevealed)
const revealed = computed(() => revealedModel.value ?? uncontrolledRevealed.value)

const confirmingRotate = ref(false)
const rotating = ref(false)

const resolvedPrefix = computed(() => derivePrefix(props.value, props.prefix))
const maskedValue = computed(() =>
  formatMaskedKey(props.value, resolvedPrefix.value, props.visibleSuffixLength)
)
const statusMeta = computed(() => STATUS_META[props.status])
const isRevoked = computed(() => props.status === "revoked")

function toggleReveal() {
  const next = !revealed.value
  uncontrolledRevealed.value = next
  revealedModel.value = next
}

async function handleConfirmRotate() {
  if (!props.onRotate) return
  rotating.value = true
  try {
    await props.onRotate()
    confirmingRotate.value = false
  } finally {
    rotating.value = false
  }
}
</script>

<template>
  <div
    data-slot="api-key-field"
    :data-status="status"
    :class="
      cn(
        'flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3.5 text-card-foreground',
        props.class
      )
    "
  >
    <div data-slot="api-key-header" class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <KeyRound aria-hidden="true" class="size-3.5 shrink-0 text-muted-foreground" />
        <span v-if="label" class="text-xs font-medium text-foreground">{{ label }}</span>
      </div>
      <Badge :color="statusMeta.color">{{ statusMeta.label }}</Badge>
    </div>

    <div
      data-slot="api-key-value-row"
      class="flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 py-1.5 pr-1.5 pl-3"
    >
      <code
        data-slot="api-key-secret"
        :class="
          cn(
            'min-w-0 flex-1 truncate font-mono text-xs tracking-tight text-foreground',
            revealed && 'select-all',
            isRevoked && 'text-muted-foreground line-through'
          )
        "
        :title="revealed ? value : undefined"
      >{{ revealed ? value : maskedValue }}</code>

      <div class="flex shrink-0 items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="disabled"
          :aria-label="revealed ? 'Hide API key' : 'Reveal API key'"
          :aria-pressed="revealed"
          class="text-muted-foreground hover:text-foreground"
          @click="toggleReveal"
        >
          <EyeOff v-if="revealed" />
          <Eye v-else />
        </Button>

        <CopyButton
          :value="value"
          label="Copy API key"
          copied-label="API key copied"
          :disabled="disabled || isRevoked"
          @copy="(v) => emit('copy', v)"
        />

        <Button
          v-if="onRotate && !isRevoked"
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="disabled || rotating"
          aria-label="Rotate API key"
          :aria-expanded="confirmingRotate"
          class="text-muted-foreground hover:text-foreground"
          @click="confirmingRotate = !confirmingRotate"
        >
          <RefreshCw />
        </Button>
      </div>
    </div>

    <div
      v-if="confirmingRotate && onRotate"
      data-slot="api-key-rotate-confirm"
      role="alert"
      class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-line bg-orange-wash px-3 py-2 text-xs"
    >
      <div class="flex items-center gap-2 text-orange-ink">
        <TriangleAlert aria-hidden="true" class="size-3.5 shrink-0" />
        <span>Rotating immediately invalidates the current key.</span>
      </div>
      <div class="flex items-center gap-1.5">
        <Button type="button" variant="ghost" size="xs" :disabled="rotating" @click="confirmingRotate = false">
          Cancel
        </Button>
        <Button type="button" variant="destructive" size="xs" :loading="rotating" @click="handleConfirmRotate">
          Rotate key
        </Button>
      </div>
    </div>

    <div
      v-if="lastUsed || expiresAt"
      data-slot="api-key-meta"
      class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground"
    >
      <span v-if="lastUsed" class="inline-flex items-center gap-1.5">
        <Clock aria-hidden="true" class="size-3 shrink-0" />
        <span>Last used {{ lastUsed }}</span>
      </span>
      <span
        v-if="expiresAt"
        :class="
          cn(
            'inline-flex items-center gap-1.5',
            status === 'expiring' && 'text-orange-ink',
            status === 'revoked' && 'text-crimson-ink'
          )
        "
      >
        <CalendarClock aria-hidden="true" class="size-3 shrink-0" />
        <span>{{ expiresAt }}</span>
      </span>
    </div>
  </div>
</template>
