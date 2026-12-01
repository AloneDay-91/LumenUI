<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch, type HTMLAttributes } from "vue"
import { Eraser, Undo2 } from "@lucide/vue"
import type { AcceptableValue } from "reka-ui"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { INK, paint, type Point, type SignatureMode } from "./paint"

/**
 * A box to sign in with a mouse, a finger, or a pen, where pressure thickens
 * the line. Undo removes the last stroke. With `allowTyped`, a second mode
 * writes the typed name in a script face, so the keyboard alone can sign.
 * The value is a PNG data URL, or null while empty.
 */
const props = withDefaults(
  defineProps<{
    strokeWidth?: number
    /** Adds a Type mode: the name in a script face. */
    allowTyped?: boolean
    disabled?: boolean
    /** Pixels. */
    height?: number
    labels?: {
      draw?: string
      type?: string
      placeholder?: string
      namePlaceholder?: string
      undo?: string
      clear?: string
    }
    ariaLabel?: string
    class?: HTMLAttributes["class"]
  }>(),
  { strokeWidth: 2.5, allowTyped: true, height: 160, labels: () => ({}), ariaLabel: "Signature" },
)

const emit = defineEmits<{
  /** A transparent PNG data URL of the signature, or null when cleared. */
  valueChange: [value: string | null, details: { mode: SignatureMode; name?: string }]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const nameRef = ref<HTMLInputElement | null>(null)
let strokes: Point[][] = []
let drawing = false
const count = ref(0)
const mode = ref<SignatureMode>("draw")
const name = ref("")

const color = () => (canvasRef.value ? getComputedStyle(canvasRef.value).color : "#000")
function redraw() {
  if (canvasRef.value) paint(canvasRef.value, strokes, color(), props.strokeWidth)
}

watch(() => props.strokeWidth, redraw)

// Resize and theme observers live as long as the canvas does.
let cleanup: (() => void) | undefined
watch(
  canvasRef,
  (canvas) => {
    cleanup?.()
    cleanup = undefined
    if (!canvas) return
    const observer = new ResizeObserver(redraw)
    observer.observe(canvas)
    // The ink follows the theme.
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const theme = new MutationObserver(redraw)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    media.addEventListener("change", redraw)
    cleanup = () => {
      observer.disconnect()
      theme.disconnect()
      media.removeEventListener("change", redraw)
    }
  },
  { flush: "post" },
)
onBeforeUnmount(() => cleanup?.())

// The exported image always has dark ink, whatever the theme on screen.
function emitDrawn() {
  const canvas = canvasRef.value
  if (!strokes.length || !canvas) {
    emit("valueChange", null, { mode: "draw" })
    return
  }
  const out = document.createElement("canvas")
  out.style.width = `${canvas.clientWidth}px`
  out.style.height = `${canvas.clientHeight}px`
  document.body.appendChild(out)
  paint(out, strokes, INK, props.strokeWidth)
  out.remove()
  emit("valueChange", out.toDataURL("image/png"), { mode: "draw" })
}

function emitTyped(text: string) {
  if (!text.trim()) {
    emit("valueChange", null, { mode: "type", name: text })
    return
  }
  const canvas = document.createElement("canvas")
  const ratio = window.devicePixelRatio || 1
  const width = nameRef.value?.parentElement?.clientWidth ?? 400
  canvas.width = width * ratio
  canvas.height = props.height * ratio
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  ctx.scale(ratio, ratio)
  const family = nameRef.value ? getComputedStyle(nameRef.value).fontFamily : "serif"
  ctx.font = `italic ${Math.round(props.height * 0.32)}px ${family}`
  ctx.fillStyle = INK
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(text, width / 2, props.height / 2, width - 32)
  emit("valueChange", canvas.toDataURL("image/png"), { mode: "type", name: text })
}

function toPoint(event: PointerEvent, rect: DOMRect): Point {
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height,
    // Mice report 0.5; pens and some touch screens report real pressure.
    p: event.pointerType === "mouse" || !event.pressure ? 0.5 : event.pressure,
  }
}

function onPointerDown(event: PointerEvent) {
  if (event.button !== 0) return
  const target = event.currentTarget as HTMLCanvasElement
  try {
    target.setPointerCapture(event.pointerId)
  } catch {
    // An unknown pointer id (a synthetic event) cannot be captured; draw anyway.
  }
  drawing = true
  strokes = [...strokes, [toPoint(event, target.getBoundingClientRect())]]
  count.value = strokes.length
  redraw()
}

function onPointerMove(event: PointerEvent) {
  if (!drawing) return
  const stroke = strokes[strokes.length - 1]
  if (!stroke) return
  const rect = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect()
  const events = event.getCoalescedEvents?.() ?? [event]
  for (const e of events.length ? events : [event]) stroke.push(toPoint(e, rect))
  redraw()
}

function onPointerUp() {
  if (!drawing) return
  drawing = false
  emitDrawn()
}

function onPointerCancel() {
  drawing = false
}

function onNameInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  name.value = value
  emitTyped(value)
}

function undo() {
  strokes = strokes.slice(0, -1)
  count.value = strokes.length
  redraw()
  emitDrawn()
}

function clear() {
  if (mode.value === "type") {
    name.value = ""
    emitTyped("")
    return
  }
  strokes = []
  count.value = 0
  redraw()
  emitDrawn()
}

async function onModeChange(next: AcceptableValue[]) {
  const m = next[0] as SignatureMode | undefined
  if (!m || m === mode.value) return
  mode.value = m
  await nextTick()
  if (m === "type") emitTyped(name.value)
  else {
    // Redraw the strokes kept from before, once the canvas is back.
    requestAnimationFrame(() => {
      redraw()
      emitDrawn()
    })
  }
}

const empty = computed(() => (mode.value === "draw" ? count.value === 0 : !name.value.trim()))
const canvasLabel = computed(() =>
  count.value ? `${props.ariaLabel}: drawn, ${count.value} strokes` : `${props.ariaLabel}: empty`,
)

const inputClassName =
  "absolute inset-0 size-full bg-transparent px-6 text-center font-serif text-[2rem] italic outline-none placeholder:font-sans placeholder:text-sm placeholder:not-italic placeholder:text-muted-foreground"
</script>

<template>
  <div
    role="group"
    :aria-label="ariaLabel"
    data-slot="signature-pad"
    :class="cn('flex w-full flex-col gap-2', disabled && 'pointer-events-none opacity-50', props.class)"
  >
    <div class="relative overflow-hidden rounded-2xl border border-border bg-background" :style="{ height: `${height}px` }">
      <canvas
        v-if="mode === 'draw'"
        ref="canvasRef"
        role="img"
        :aria-label="canvasLabel"
        class="absolute inset-0 size-full cursor-crosshair touch-none text-foreground"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
      />
      <input
        v-else
        ref="nameRef"
        :value="name"
        :placeholder="labels.namePlaceholder ?? 'Type your full name'"
        :aria-label="`${ariaLabel}: typed name`"
        :class="inputClassName"
        @input="onNameInput"
      />
      <!-- The signing line. -->
      <span aria-hidden="true" class="pointer-events-none absolute inset-x-6 bottom-8 border-b border-dashed border-border" />
      <span
        v-if="mode === 'draw' && count === 0"
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-2.5 text-center text-[11px] text-muted-foreground"
      >
        {{ labels.placeholder ?? "Sign above the line" }}
      </span>
    </div>

    <div class="flex items-center gap-1">
      <ToggleGroup v-if="allowTyped" aria-label="Signature mode" :model-value="[mode]" @update:model-value="onModeChange">
        <ToggleGroupItem value="draw">{{ labels.draw ?? "Draw" }}</ToggleGroupItem>
        <ToggleGroupItem value="type">{{ labels.type ?? "Type" }}</ToggleGroupItem>
      </ToggleGroup>
      <span class="flex-1" />
      <Button v-if="mode === 'draw'" variant="ghost" size="sm" :disabled="count === 0" @click="undo">
        <Undo2 data-icon="inline-start" />
        {{ labels.undo ?? "Undo" }}
      </Button>
      <Button variant="ghost" size="sm" :disabled="empty" @click="clear">
        <Eraser data-icon="inline-start" />
        {{ labels.clear ?? "Clear" }}
      </Button>
    </div>
  </div>
</template>
