<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type HTMLAttributes } from "vue"
import { useEventListener } from "@vueuse/core"
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP } from "./constants"
import type { LightboxMedia } from "."

const props = defineProps<{
  items: LightboxMedia[]
  index?: number
  defaultIndex: number
  showThumbnails: boolean
  loop: boolean
  class?: HTMLAttributes["class"]
}>()

const emit = defineEmits<{
  close: []
  "update:index": [index: number]
}>()

const internalIndex = ref(props.defaultIndex)
const zoom = ref(1)

const currentIndex = computed(() =>
  Math.min(Math.max(0, props.index ?? internalIndex.value), Math.max(0, props.items.length - 1)),
)

function setCurrentIndex(next: number) {
  const count = props.items.length
  if (count === 0) return
  const resolved = props.loop ? ((next % count) + count) % count : Math.min(Math.max(0, next), count - 1)
  if (props.index === undefined) internalIndex.value = resolved
  emit("update:index", resolved)
  zoom.value = 1
}

const canPrev = computed(() => props.items.length > 1 && (props.loop || currentIndex.value > 0))
const canNext = computed(
  () => props.items.length > 1 && (props.loop || currentIndex.value < props.items.length - 1),
)

function zoomIn() {
  zoom.value = Math.min(MAX_ZOOM, Number((zoom.value + ZOOM_STEP).toFixed(2)))
}
function zoomOut() {
  zoom.value = Math.max(MIN_ZOOM, Number((zoom.value - ZOOM_STEP).toFixed(2)))
}
function resetZoom() {
  zoom.value = 1
}
function close() {
  emit("close")
}

let prevOverflow = ""
onMounted(() => {
  prevOverflow = document.body.style.overflow
  document.body.style.overflow = "hidden"
})
onBeforeUnmount(() => {
  document.body.style.overflow = prevOverflow
})

useEventListener(window, "keydown", (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    event.preventDefault()
    close()
  } else if (event.key === "ArrowLeft" && canPrev.value) {
    event.preventDefault()
    setCurrentIndex(currentIndex.value - 1)
  } else if (event.key === "ArrowRight" && canNext.value) {
    event.preventDefault()
    setCurrentIndex(currentIndex.value + 1)
  } else if (event.key === "+" || event.key === "=") {
    event.preventDefault()
    zoomIn()
  } else if (event.key === "-" || event.key === "_") {
    event.preventDefault()
    zoomOut()
  } else if (event.key === "0") {
    event.preventDefault()
    resetZoom()
  }
})

const active = computed(() => props.items[currentIndex.value]!)

function onStageClick(event: MouseEvent) {
  if (event.target === event.currentTarget) close()
}
</script>

<template>
  <div
    role="dialog"
    aria-modal="true"
    :aria-label="active.caption ?? active.alt"
    data-slot="lightbox"
    :class="
      cn(
        'fixed inset-0 z-50 flex flex-col bg-background/95 text-foreground backdrop-blur-md',
        props.class,
      )
    "
  >
    <header
      data-slot="lightbox-header"
      class="flex items-center justify-between gap-4 border-b border-border bg-card/80 px-4 py-2.5"
    >
      <div class="flex min-w-0 items-center gap-3">
        <span
          class="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground"
        >
          {{ currentIndex + 1 }} / {{ items.length }}
        </span>
        <p class="truncate text-sm font-medium text-foreground">
          {{ active.caption ?? active.alt }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="zoom <= MIN_ZOOM"
          aria-label="Zoom out"
          @click="zoomOut"
        >
          <ZoomOut />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Reset zoom"
          class="min-w-14 tabular-nums"
          @click="resetZoom"
        >
          {{ Math.round(zoom * 100) }}%
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="zoom >= MAX_ZOOM"
          aria-label="Zoom in"
          @click="zoomIn"
        >
          <ZoomIn />
        </Button>
        <Button
          v-if="zoom !== 1"
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Reset zoom to 100%"
          @click="resetZoom"
        >
          <RotateCcw />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Close lightbox"
          class="ml-1"
          @click="close"
        >
          <X />
        </Button>
      </div>
    </header>

    <div
      data-slot="lightbox-stage"
      class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-6 sm:p-10"
      @click="onStageClick"
    >
      <Button
        v-if="canPrev"
        type="button"
        variant="outline"
        size="icon"
        aria-label="Previous image"
        class="absolute left-4 z-10 bg-card/85 backdrop-blur-sm"
        @click="setCurrentIndex(currentIndex - 1)"
      >
        <ChevronLeft />
      </Button>

      <img
        :src="active.src"
        :alt="active.alt"
        :style="{ transform: `scale(${zoom})` }"
        class="max-h-full max-w-full cursor-zoom-in rounded-xl object-contain shadow-2xl transition-transform duration-150 ease-out select-none"
        @dblclick="zoom = zoom === 1 ? 2 : 1"
      />

      <Button
        v-if="canNext"
        type="button"
        variant="outline"
        size="icon"
        aria-label="Next image"
        class="absolute right-4 z-10 bg-card/85 backdrop-blur-sm"
        @click="setCurrentIndex(currentIndex + 1)"
      >
        <ChevronRight />
      </Button>
    </div>

    <div
      v-if="showThumbnails && items.length > 1"
      data-slot="lightbox-thumbnails"
      class="flex items-center justify-center gap-2 overflow-x-auto border-t border-border bg-card/80 px-4 py-3"
    >
      <button
        v-for="(item, idx) in items"
        :key="`${item.src}-${idx}`"
        type="button"
        :aria-label="`View image ${idx + 1}: ${item.alt}`"
        :aria-current="idx === currentIndex ? 'true' : undefined"
        :class="
          cn(
            'relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring',
            idx === currentIndex
              ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
              : 'opacity-60 hover:opacity-100',
          )
        "
        @click="setCurrentIndex(idx)"
      >
        <img :src="item.thumbnail ?? item.src" :alt="item.alt" class="size-full object-cover" />
      </button>
    </div>
  </div>
</template>
