<script setup lang="ts">
import { computed, ref, useSlots, type HTMLAttributes } from "vue"
import { Download } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { encodeQrMatrix } from "./encode"

export type QrCodeProps = {
  value: string
  size?: number
  quietZone?: number
  fgColor?: string
  bgColor?: string
  downloadable?: boolean
  downloadFilename?: string
  label?: string
  class?: HTMLAttributes["class"]
}

const props = withDefaults(defineProps<QrCodeProps>(), {
  size: 192,
  quietZone: 2,
  fgColor: "currentColor",
  bgColor: "transparent",
  downloadable: false,
  downloadFilename: "qrcode.svg",
})

const slots = useSlots()
const svgRef = ref<SVGSVGElement | null>(null)

const matrix = computed(() => encodeQrMatrix(props.value))
const count = computed(() => matrix.value.length)
const total = computed(() => count.value + props.quietZone * 2)

const pathData = computed(() => {
  const commands: string[] = []
  const m = matrix.value
  for (let r = 0; r < count.value; r++) {
    for (let c = 0; c < count.value; c++) {
      if (m[r][c]) {
        commands.push(`M${c + props.quietZone},${r + props.quietZone}h1v1h-1z`)
      }
    }
  }
  return commands.join("")
})

function handleDownload() {
  const svg = svgRef.value
  if (!svg) return
  const computedFg = props.fgColor === "currentColor" ? getComputedStyle(svg).color : props.fgColor
  const computedBg =
    props.bgColor === "transparent"
      ? getComputedStyle(svg.parentElement ?? svg).backgroundColor || "#ffffff"
      : props.bgColor
  const t = total.value

  const serialized = `<svg xmlns="http://www.w3.org/2000/svg" width="${props.size}" height="${props.size}" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="${computedBg}"/><path d="${pathData.value}" fill="${computedFg}"/></svg>`
  const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = props.downloadFilename
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div data-slot="qr-code" :class="cn('inline-flex flex-col items-center gap-3', props.class)">
    <div
      data-slot="qr-code-frame"
      class="relative inline-flex items-center justify-center rounded-2xl border border-border bg-card p-3 text-foreground shadow-xs"
    >
      <svg
        ref="svgRef"
        role="img"
        :aria-label="label ?? `QR code for ${value}`"
        :width="size"
        :height="size"
        :viewBox="`0 0 ${total} ${total}`"
        shape-rendering="crispEdges"
        class="block"
      >
        <rect v-if="bgColor !== 'transparent'" :width="total" :height="total" :fill="bgColor" />
        <path :d="pathData" :fill="fgColor" />
      </svg>

      <div
        v-if="slots.logo"
        data-slot="qr-code-logo"
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-border bg-card p-1.5 shadow-sm"
      >
        <slot name="logo" />
      </div>
    </div>

    <Button v-if="downloadable" type="button" variant="outline" size="sm" @click="handleDownload">
      <Download data-icon="inline-start" />
      Download SVG
    </Button>
  </div>
</template>
