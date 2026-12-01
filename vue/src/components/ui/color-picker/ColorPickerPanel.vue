<script setup lang="ts">
import { computed, onMounted, ref, toRef, type HTMLAttributes } from "vue"
import { Check, Pipette } from "@lucide/vue"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { inputClassName } from "@/components/ui/styles"
import ChannelSlider from "./ChannelSlider.vue"
import SaturationArea from "./SaturationArea.vue"
import { checker, formatColor, parseColor, rgbToOklch, type ColorFormat, type ColorPickerPanelProps } from "./color"
import { useColorState } from "./useColorState"

/**
 * The picker itself, without a popover: a saturation and brightness area,
 * hue and opacity sliders, a field that reads and writes hex, rgb, hsl, and
 * oklch, an eyedropper, and swatches. Use it inline, in a sidebar or a card.
 */
const props = withDefaults(defineProps<ColorPickerPanelProps & { class?: HTMLAttributes["class"] }>(), {
  modelValue: undefined,
  defaultValue: "#262626",
  format: "hex",
  formats: () => ["hex", "rgb", "hsl", "oklch"],
  alpha: false,
  swatches: undefined,
  eyeDropper: true,
  ariaLabel: "Color",
})
/** Emitted with the colour written in `format`. */
const emit = defineEmits<{ "update:modelValue": [value: string] }>()

const shown = ref<ColorFormat>(props.format)
const { hsva, rgba, commit, commitText } = useColorState({
  value: toRef(props, "modelValue"),
  defaultValue: toRef(props, "defaultValue"),
  onValueChange: (value) => emit("update:modelValue", value),
  format: toRef(props, "format"),
  alpha: toRef(props, "alpha"),
})
const draft = ref<string | null>(null)
const invalid = ref(false)
const canPick = ref(false)
onMounted(() => {
  canPick.value = "EyeDropper" in window
})

const solid = computed(() => formatColor({ ...rgba.value, a: 1 }, "hex"))
const text = computed(() => formatColor(rgba.value, shown.value))
const outputValue = computed(() => formatColor(rgba.value, props.format))
const rgbFill = computed(() => formatColor(rgba.value, "rgb"))

const swatchItems = computed(() =>
  (props.swatches ?? []).flatMap((swatch) => {
    const color = parseColor(swatch)
    if (!color) return []
    const selected = formatColor(color, "hex") === formatColor(props.alpha ? rgba.value : { ...rgba.value, a: 1 }, "hex")
    return [{ swatch, color, fill: formatColor(color, "rgb"), selected, ink: rgbToOklch(color).l > 0.6 ? "#000" : "#fff" }]
  }),
)

async function pick() {
  try {
    const dropper = new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper()
    const result = await dropper.open()
    commitText(result.sRGBHex)
  } catch {
    // Escape or a refused permission: nothing to do.
  }
}

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value
  invalid.value = false
}

function onBlur() {
  if (draft.value !== null && draft.value !== text.value && !commitText(draft.value)) invalid.value = true
  draft.value = null
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    event.preventDefault()
    if (draft.value !== null && !commitText(draft.value)) invalid.value = true
    else draft.value = null
  } else if (event.key === "Escape" && draft.value !== null) {
    event.stopPropagation()
    draft.value = null
    invalid.value = false
  }
}

function onFormatChange(next: unknown[]) {
  if (next[0]) shown.value = next[0] as ColorFormat
}

const swatchClassName =
  "relative flex aspect-square items-center justify-center overflow-hidden rounded-lg ring-1 ring-foreground/10 ring-inset outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/40"
</script>

<template>
  <div
    role="group"
    :aria-label="ariaLabel"
    data-slot="color-picker-panel"
    :class="cn('flex w-full flex-col gap-3', props.class)"
  >
    <SaturationArea :hsva="hsva" :label="`${ariaLabel}: saturation and brightness`" @change="commit" />

    <div class="flex items-center gap-3">
      <div class="flex min-w-0 flex-1 flex-col gap-2.5">
        <ChannelSlider
          :label="`${ariaLabel}: hue`"
          :value="hsva.h"
          :max="359"
          :step="1"
          :value-text="`${Math.round(hsva.h)} degrees`"
          background="linear-gradient(to right in hsl longer hue, hsl(0 100% 50%), hsl(360 100% 50%))"
          :thumb-color="`hsl(${hsva.h} 100% 50%)`"
          @change="(h) => commit({ ...hsva, h })"
        />
        <ChannelSlider
          v-if="alpha"
          :label="`${ariaLabel}: opacity`"
          :value="hsva.a"
          :max="1"
          :step="0.01"
          :value-text="`${Math.round(hsva.a * 100)}%`"
          :background="`linear-gradient(to right, transparent, ${solid})`"
          :thumb-color="rgbFill"
          checkered
          @change="(a) => commit({ ...hsva, a })"
        />
      </div>
      <Button
        v-if="eyeDropper && canPick"
        variant="outline"
        size="icon-sm"
        aria-label="Pick a color from the screen"
        @click="pick"
      >
        <Pipette />
      </Button>
    </div>

    <div class="flex items-center gap-1.5">
      <span aria-hidden="true" :class="cn('size-8 shrink-0 overflow-hidden rounded-xl ring-1 ring-foreground/10 ring-inset', checker)">
        <span class="block size-full" :style="{ backgroundColor: rgbFill }" />
      </span>
      <input
        :value="draft ?? text"
        spellcheck="false"
        autocomplete="off"
        :aria-label="`${ariaLabel}, ${shown}`"
        :aria-invalid="invalid || undefined"
        :class="cn(inputClassName, 'min-w-0 flex-1 px-2.5 font-mono text-[11px]')"
        @focus="draft = text"
        @input="onInput"
        @blur="onBlur"
        @keydown="onKeyDown"
      />
      <CopyButton :value="outputValue" size="icon-sm" :label="`Copy ${outputValue}`" />
    </div>

    <ToggleGroup
      v-if="formats.length > 1"
      aria-label="Color format"
      :model-value="[shown]"
      class="w-full"
      @update:model-value="onFormatChange"
    >
      <ToggleGroupItem v-for="f in formats" :key="f" :value="f" class="flex-1 px-2 font-mono text-[11px] uppercase">
        {{ f }}
      </ToggleGroupItem>
    </ToggleGroup>

    <div v-if="swatches?.length" role="group" aria-label="Swatches" class="grid grid-cols-8 gap-1.5">
      <button
        v-for="item in swatchItems"
        :key="item.swatch"
        type="button"
        :aria-label="item.swatch"
        :aria-pressed="item.selected"
        :class="cn(swatchClassName, checker)"
        @click="commitText(item.swatch)"
      >
        <span aria-hidden="true" class="absolute inset-0" :style="{ backgroundColor: item.fill }" />
        <Check v-if="item.selected" aria-hidden="true" class="relative size-3" :style="{ color: item.ink }" />
      </button>
    </div>
  </div>
</template>
