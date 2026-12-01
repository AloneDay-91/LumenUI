<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import ColorPickerPanel from "./ColorPickerPanel.vue"
import { checker, formatColor, parseColor, type ColorPickerPanelProps } from "./color"

/**
 * A swatch that opens the picker in a popover. With `showValue`, the trigger
 * is a field-sized button with the swatch and the value written out.
 */
const props = withDefaults(
  defineProps<
    ColorPickerPanelProps & {
      disabled?: boolean
      /** A field-like trigger with the value next to the swatch. */
      showValue?: boolean
      placeholder?: string
      /** Whether the popover is open. Can be bound with `v-model:open`. */
      open?: boolean
      defaultOpen?: boolean
      class?: HTMLAttributes["class"]
    }
  >(),
  {
    modelValue: undefined,
    defaultValue: "#262626",
    format: "hex",
    formats: () => ["hex", "rgb", "hsl", "oklch"],
    alpha: false,
    swatches: undefined,
    eyeDropper: true,
    ariaLabel: "Color",
    disabled: false,
    showValue: false,
    placeholder: undefined,
    open: undefined,
    defaultOpen: false,
  },
)
const emit = defineEmits<{
  "update:modelValue": [value: string]
  "update:open": [open: boolean]
}>()

// The trigger mirrors the panel's value; keep an uncontrolled copy for it.
const uncontrolled = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? uncontrolled.value)
const parsed = computed(() => parseColor(current.value))
const fill = computed(() =>
  parsed.value ? formatColor(props.alpha ? parsed.value : { ...parsed.value, a: 1 }, "rgb") : "transparent",
)
const written = computed(() =>
  parsed.value ? formatColor(props.alpha ? parsed.value : { ...parsed.value, a: 1 }, props.format) : "",
)

function onValueChange(next: string) {
  if (props.modelValue === undefined) uncontrolled.value = next
  emit("update:modelValue", next)
}

const triggerClassName = computed(() =>
  cn(
    "outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50",
    props.showValue
      ? "flex h-8 w-full min-w-0 items-center gap-2 rounded-2xl border border-border bg-transparent ps-1.5 pe-3 text-start text-xs transition-colors hover:bg-muted/50 data-[state=open]:border-ring"
      : "size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-foreground/10 ring-offset-0 transition-transform hover:scale-105",
    props.class,
  ),
)
const swatchClassName = cn("block size-full overflow-hidden rounded-[inherit]", checker)
</script>

<template>
  <Popover :open="open" :default-open="defaultOpen" @update:open="(value) => emit('update:open', value)">
    <PopoverTrigger
      type="button"
      :disabled="disabled"
      :aria-label="showValue ? `${ariaLabel}: ${written || placeholder || 'none'}` : ariaLabel"
      data-slot="color-picker"
      :class="triggerClassName"
    >
      <template v-if="showValue">
        <span class="size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-foreground/10">
          <span aria-hidden="true" :class="swatchClassName">
            <span class="block size-full" :style="{ backgroundColor: fill }" />
          </span>
        </span>
        <span :class="cn('min-w-0 flex-1 truncate font-mono text-[11px]', !written && 'text-muted-foreground')">
          {{ written || placeholder }}
        </span>
      </template>
      <span v-else aria-hidden="true" :class="swatchClassName">
        <span class="block size-full" :style="{ backgroundColor: fill }" />
      </span>
    </PopoverTrigger>
    <PopoverContent align="start" class="w-64 p-3">
      <ColorPickerPanel
        :model-value="current"
        :default-value="defaultValue"
        :format="format"
        :formats="formats"
        :alpha="alpha"
        :swatches="swatches"
        :eye-dropper="eyeDropper"
        :aria-label="ariaLabel"
        @update:model-value="onValueChange"
      />
    </PopoverContent>
  </Popover>
</template>
