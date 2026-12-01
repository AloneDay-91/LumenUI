<script setup lang="ts">
import { computed, ref } from "vue"
import { ClipboardPaste, Eye, EyeOff, Lock, Plus, Trash2, Unlock } from "@lucide/vue"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { createPairId, parseEnvText, type KeyValueEditorProps, type KeyValuePair } from "."

/**
 * Editable key/value list with per-row secret masking and bulk `.env` paste import.
 */
const props = withDefaults(defineProps<KeyValueEditorProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  keyPlaceholder: "KEY",
  valuePlaceholder: "value",
  allowSecret: true,
  allowBulkPaste: true,
  addLabel: "Add variable",
  disabled: false,
})

const emit = defineEmits<{
  "update:modelValue": [pairs: KeyValuePair[]]
}>()

const textareaClassName =
  "w-full resize-y rounded-xl border border-border bg-background px-3 py-2 font-mono text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
const bulkPlaceholder = "API_URL=https://api.example.com\nAPI_SECRET=sk_live_12345"

const internalPairs = ref<KeyValuePair[]>(props.defaultValue)
const isControlled = computed(() => props.modelValue !== undefined)
const pairs = computed(() => (isControlled.value ? (props.modelValue ?? []) : internalPairs.value))

const revealedIds = ref<Set<string>>(new Set())
const bulkOpen = ref(false)
const bulkText = ref("")

function updatePairs(next: KeyValuePair[]) {
  if (!isControlled.value) internalPairs.value = next
  emit("update:modelValue", next)
}

const duplicateKeys = computed(() => {
  const counts = new Map<string, number>()
  for (const pair of pairs.value) {
    const k = pair.key.trim()
    if (!k) continue
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  const dupes = new Set<string>()
  for (const [k, count] of counts) {
    if (count > 1) dupes.add(k)
  }
  return dupes
})

function handleFieldChange(id: string, field: "key" | "value", nextVal: string | number | undefined) {
  updatePairs(pairs.value.map((pair) => (pair.id === id ? { ...pair, [field]: String(nextVal ?? "") } : pair)))
}

function handleToggleSecret(id: string) {
  updatePairs(pairs.value.map((pair) => (pair.id === id ? { ...pair, secret: !pair.secret } : pair)))
}

function handleToggleReveal(id: string) {
  const next = new Set(revealedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  revealedIds.value = next
}

function handleAddRow() {
  updatePairs([...pairs.value, { id: createPairId(), key: "", value: "", secret: false }])
}

function handleRemoveRow(id: string) {
  updatePairs(pairs.value.filter((pair) => pair.id !== id))
}

function mergeParsedPairs(parsed: Omit<KeyValuePair, "id">[], replaceEmptyId?: string) {
  if (parsed.length === 0) return

  const base = replaceEmptyId ? pairs.value.filter((p) => p.id !== replaceEmptyId) : [...pairs.value]

  const existingIndexByKey = new Map<string, number>()
  base.forEach((p, idx) => {
    if (p.key.trim()) existingIndexByKey.set(p.key.trim(), idx)
  })

  for (const item of parsed) {
    const existingIdx = existingIndexByKey.get(item.key)
    if (existingIdx !== undefined) {
      const existing = base[existingIdx]!
      base[existingIdx] = {
        ...existing,
        value: item.value,
        secret: props.allowSecret ? (item.secret ?? existing.secret) : false,
      }
    } else {
      existingIndexByKey.set(item.key, base.length)
      base.push({
        id: createPairId(),
        key: item.key,
        value: item.value,
        secret: props.allowSecret ? item.secret : false,
      })
    }
  }

  updatePairs(base)
}

function handleKeyPaste(id: string, event: ClipboardEvent) {
  if (!props.allowBulkPaste || props.disabled) return
  const text = event.clipboardData?.getData("text") ?? ""
  if (!text.includes("=")) return

  const parsed = parseEnvText(text)
  if (parsed.length === 0) return

  // Only intercept if multiple lines or a clear KEY=VALUE assignment is pasted into an empty key cell.
  const current = pairs.value.find((p) => p.id === id)
  const currentEmpty = current && !current.key && !current.value
  if (parsed.length > 1 || currentEmpty) {
    event.preventDefault()
    mergeParsedPairs(parsed, currentEmpty ? id : undefined)
  }
}

function handleBulkImport() {
  mergeParsedPairs(parseEnvText(bulkText.value))
  bulkText.value = ""
  bulkOpen.value = false
}
</script>

<template>
  <div
    data-slot="key-value-editor"
    :class="cn('flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-3.5', props.class)"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="text-xs font-medium text-foreground">Key / Value Pairs</span>
        <Badge variant="secondary" class="tabular-nums">{{ pairs.length }}</Badge>
        <Badge v-if="duplicateKeys.size > 0" color="orange">Duplicate key</Badge>
      </div>

      <div class="flex items-center gap-1.5">
        <Button
          v-if="allowBulkPaste"
          type="button"
          variant="outline"
          size="xs"
          :disabled="disabled"
          @click="bulkOpen = !bulkOpen"
        >
          <ClipboardPaste data-icon="inline-start" />
          {{ bulkOpen ? "Close .env" : "Paste .env" }}
        </Button>
        <Button type="button" variant="default" size="xs" :disabled="disabled" @click="handleAddRow">
          <Plus data-icon="inline-start" />
          {{ addLabel }}
        </Button>
      </div>
    </div>

    <div
      v-if="bulkOpen"
      data-slot="key-value-editor-bulk"
      class="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-2.5"
    >
      <textarea v-model="bulkText" :rows="4" :placeholder="bulkPlaceholder" :class="textareaClassName" />
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] text-muted-foreground">
          Supports <code>KEY=VALUE</code> lines, quotes, and <code>#</code> comments.
        </span>
        <Button type="button" size="xs" :disabled="!bulkText.trim()" @click="handleBulkImport">Import lines</Button>
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <div
        v-if="pairs.length === 0"
        class="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border py-6 text-center"
      >
        <p class="text-xs text-muted-foreground">No entries yet.</p>
        <p class="text-[11px] text-muted-foreground">Add a variable or paste a <code>.env</code> block.</p>
      </div>
      <template v-else>
        <div
          v-for="pair in pairs"
          :key="pair.id"
          data-slot="key-value-editor-row"
          class="flex items-center gap-1.5"
        >
          <Input
            :model-value="pair.key"
            :placeholder="keyPlaceholder"
            :disabled="disabled"
            aria-label="Key"
            :aria-invalid="duplicateKeys.has(pair.key.trim()) || undefined"
            class="flex-1 font-mono"
            @update:model-value="handleFieldChange(pair.id, 'key', $event)"
            @paste="handleKeyPaste(pair.id, $event)"
          />
          <div class="relative flex flex-[1.4] items-center">
            <Input
              :type="pair.secret && !revealedIds.has(pair.id) ? 'password' : 'text'"
              :model-value="pair.value"
              :placeholder="valuePlaceholder"
              :disabled="disabled"
              aria-label="Value"
              :class="cn('w-full font-mono', pair.secret && 'pr-8')"
              @update:model-value="handleFieldChange(pair.id, 'value', $event)"
            />
            <button
              v-if="pair.secret"
              type="button"
              :disabled="disabled"
              :aria-label="!revealedIds.has(pair.id) ? 'Reveal value' : 'Hide value'"
              class="absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none"
              @click="handleToggleReveal(pair.id)"
            >
              <Eye v-if="!revealedIds.has(pair.id)" class="size-3.5" />
              <EyeOff v-else class="size-3.5" />
            </button>
          </div>

          <Button
            v-if="allowSecret"
            type="button"
            :variant="pair.secret ? 'secondary' : 'ghost'"
            size="icon-sm"
            :disabled="disabled"
            :aria-label="pair.secret ? 'Unmark as secret' : 'Mark as secret'"
            :aria-pressed="Boolean(pair.secret)"
            @click="handleToggleSecret(pair.id)"
          >
            <Lock v-if="pair.secret" class="size-3.5 text-indigo-ink" />
            <Unlock v-else class="size-3.5 text-muted-foreground" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            :disabled="disabled"
            :aria-label="`Remove ${pair.key || 'row'}`"
            class="text-muted-foreground hover:text-destructive"
            @click="handleRemoveRow(pair.id)"
          >
            <Trash2 class="size-3.5" />
          </Button>
        </div>
      </template>
    </div>
  </div>
</template>
