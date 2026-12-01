<script setup lang="ts">
import { computed, nextTick, ref, useId, watch, type HTMLAttributes } from "vue"
import { Check, ChevronDown, Search, X } from "@lucide/vue"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import type { MultiSelectOption } from "."

const props = withDefaults(
  defineProps<{
    options: MultiSelectOption[]
    modelValue?: string[]
    defaultValue?: string[]
    placeholder?: string
    searchPlaceholder?: string
    emptyText?: string
    /** Maximum number of selected chips shown before collapsing into a +N badge. */
    maxVisible?: number
    searchable?: boolean
    disabled?: boolean
    align?: "start" | "center" | "end"
    ariaLabel?: string
    class?: HTMLAttributes["class"]
  }>(),
  {
    modelValue: undefined,
    defaultValue: () => [],
    placeholder: "Select options...",
    searchPlaceholder: "Search options...",
    emptyText: "No matching options.",
    maxVisible: 3,
    searchable: true,
    disabled: false,
    align: "start",
  }
)

const emit = defineEmits<{ "update:modelValue": [value: string[]] }>()

const triggerClassName =
  "flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-border bg-transparent px-2.5 py-1 text-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-disabled:pointer-events-none aria-disabled:opacity-50"
const itemClassName =
  "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-left text-xs transition-colors outline-none disabled:pointer-events-none disabled:opacity-50"

const internalValue = ref<string[]>([...props.defaultValue])
const selected = computed(() => props.modelValue ?? internalValue.value)

const open = ref(false)
const query = ref("")
const highlightedIndex = ref(0)
const searchWrapper = ref<HTMLElement | null>(null)
const listboxId = useId()

function updateSelected(next: string[]) {
  if (props.modelValue === undefined) internalValue.value = next
  emit("update:modelValue", next)
}

const selectedSet = computed(() => new Set(selected.value))

const selectedOptions = computed(() => {
  const byValue = new Map(props.options.map((opt) => [opt.value, opt]))
  return selected.value
    .map((val) => byValue.get(val))
    .filter((opt): opt is MultiSelectOption => Boolean(opt))
})

const filteredOptions = computed(() => {
  const trimmed = query.value.trim().toLowerCase()
  if (!trimmed) return props.options
  return props.options.filter(
    (opt) =>
      opt.label.toLowerCase().includes(trimmed) ||
      opt.description?.toLowerCase().includes(trimmed)
  )
})

const visibleChips = computed(() => selectedOptions.value.slice(0, props.maxVisible))
const overflowCount = computed(() => Math.max(0, selectedOptions.value.length - props.maxVisible))
const allFilteredDisabled = computed(() => filteredOptions.value.every((opt) => opt.disabled))

watch(open, async (isOpen) => {
  if (!isOpen || !props.searchable) return
  await nextTick()
  requestAnimationFrame(() => {
    searchWrapper.value?.querySelector("input")?.focus()
  })
})

function setOpen(nextOpen: boolean) {
  if (props.disabled) return
  open.value = nextOpen
  highlightedIndex.value = 0
  if (!nextOpen) query.value = ""
}

function toggleOption(optValue: string) {
  if (selectedSet.value.has(optValue)) {
    updateSelected(selected.value.filter((v) => v !== optValue))
  } else {
    updateSelected([...selected.value, optValue])
  }
}

function handleRemoveChip(optValue: string) {
  updateSelected(selected.value.filter((v) => v !== optValue))
}

function handleSelectAll() {
  const enabledFiltered = filteredOptions.value.filter((opt) => !opt.disabled).map((opt) => opt.value)
  updateSelected(Array.from(new Set([...selected.value, ...enabledFiltered])))
}

function handleClear() {
  updateSelected([])
}

function handleTriggerKeyDown(event: KeyboardEvent) {
  if (props.disabled || event.target !== event.currentTarget) return
  if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
    event.preventDefault()
    setOpen(true)
  } else if (event.key === "Backspace" && selected.value.length > 0 && !open.value) {
    event.preventDefault()
    updateSelected(selected.value.slice(0, -1))
  }
}

function handleListKeyDown(event: KeyboardEvent) {
  const count = filteredOptions.value.length
  if (count === 0) return

  if (event.key === "ArrowDown") {
    event.preventDefault()
    highlightedIndex.value = (highlightedIndex.value + 1) % count
  } else if (event.key === "ArrowUp") {
    event.preventDefault()
    highlightedIndex.value = (highlightedIndex.value - 1 + count) % count
  } else if (event.key === "Enter") {
    event.preventDefault()
    const target = filteredOptions.value[highlightedIndex.value]
    if (target && !target.disabled) toggleOption(target.value)
  }
}

function onQueryInput(value: string | number | undefined) {
  query.value = String(value ?? "")
  highlightedIndex.value = 0
}

function clearQuery() {
  query.value = ""
  highlightedIndex.value = 0
}
</script>

<template>
  <div data-slot="multi-select" :class="cn('w-full max-w-sm', props.class)">
    <Popover :open="open" @update:open="setOpen">
      <PopoverTrigger as-child>
        <div
          data-slot="multi-select-trigger"
          role="combobox"
          :aria-expanded="open"
          :aria-controls="listboxId"
          aria-haspopup="listbox"
          :aria-disabled="disabled || undefined"
          :aria-label="ariaLabel ?? placeholder"
          :tabindex="disabled ? -1 : 0"
          :class="triggerClassName"
          @keydown="handleTriggerKeyDown"
        >
          <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            <span v-if="selectedOptions.length === 0" class="px-0.5 text-muted-foreground">
              {{ placeholder }}
            </span>
            <template v-else>
              <Badge v-for="opt in visibleChips" :key="opt.value" variant="secondary" class="gap-1 pr-1 pl-2">
                <span class="max-w-28 truncate">{{ opt.label }}</span>
                <button
                  v-if="!disabled"
                  type="button"
                  :aria-label="`Remove ${opt.label}`"
                  class="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                  @pointerdown.stop
                  @mousedown.stop
                  @click.stop="handleRemoveChip(opt.value)"
                >
                  <X class="size-2.5" />
                </button>
              </Badge>
              <Badge v-if="overflowCount > 0" variant="outline" class="tabular-nums">
                +{{ overflowCount }}
              </Badge>
            </template>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <button
              v-if="selected.length > 0 && !disabled"
              type="button"
              aria-label="Clear selection"
              class="inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              @pointerdown.stop
              @mousedown.stop
              @click.stop="handleClear"
            >
              <X class="size-3" />
            </button>
            <ChevronDown
              :class="cn('size-4 text-muted-foreground transition-transform duration-150', open && 'rotate-180')"
            />
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent
        :align="align"
        data-slot="multi-select-content"
        class="w-(--reka-popper-anchor-width) min-w-64 overflow-hidden p-0"
        @keydown="handleListKeyDown"
      >
        <div v-if="searchable" ref="searchWrapper" class="border-b border-border p-1.5">
          <InputGroup class="h-7">
            <InputGroupAddon align="start">
              <Search class="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              :model-value="query"
              :placeholder="searchPlaceholder"
              @update:model-value="onQueryInput"
            />
            <InputGroupAddon v-if="query" align="end" class="pe-1">
              <Button type="button" variant="ghost" size="icon-xs" aria-label="Clear search" @click="clearQuery">
                <X />
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div
          :id="listboxId"
          role="listbox"
          aria-multiselectable="true"
          class="max-h-56 scroll-fade overflow-y-auto p-1"
        >
          <p v-if="filteredOptions.length === 0" class="py-6 text-center text-xs text-muted-foreground">
            {{ emptyText }}
          </p>
          <template v-else>
            <button
              v-for="(opt, index) in filteredOptions"
              :key="opt.value"
              type="button"
              role="option"
              :aria-selected="selectedSet.has(opt.value)"
              :disabled="opt.disabled"
              data-slot="multi-select-item"
              :data-highlighted="index === highlightedIndex ? '' : undefined"
              :class="cn(itemClassName, index === highlightedIndex && 'bg-accent text-accent-foreground')"
              @mouseenter="highlightedIndex = index"
              @click="toggleOption(opt.value)"
            >
              <span
                aria-hidden="true"
                :class="
                  cn(
                    'flex size-4 shrink-0 items-center justify-center rounded-md border transition-colors',
                    selectedSet.has(opt.value)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background',
                  )
                "
              >
                <Check v-if="selectedSet.has(opt.value)" class="size-3" />
              </span>
              <span class="flex min-w-0 flex-1 flex-col">
                <span class="truncate font-medium">{{ opt.label }}</span>
                <span v-if="opt.description" class="truncate text-[11px] text-muted-foreground">
                  {{ opt.description }}
                </span>
              </span>
            </button>
          </template>
        </div>

        <Separator />
        <div class="flex items-center justify-between gap-2 px-2.5 py-2">
          <Button type="button" variant="ghost" size="xs" :disabled="allFilteredDisabled" @click="handleSelectAll">
            Select all
          </Button>
          <div class="flex items-center gap-1">
            <Button v-if="selected.length > 0" type="button" variant="ghost" size="xs" @click="handleClear">
              Clear
            </Button>
            <Button type="button" variant="outline" size="xs" @click="setOpen(false)">Done</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
