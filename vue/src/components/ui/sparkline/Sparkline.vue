<script setup lang="ts">
import { computed, ref, useId } from "vue"

import { cn } from "@/lib/utils"
import { buildPath, colorTokens, type SparklineProps } from "./types"

/**
 * Lightweight inline SVG sparkline supporting line, area, and bar variants
 * with semantic PlanarUI hues and interactive point readout.
 */
const props = withDefaults(defineProps<SparklineProps>(), {
  variant: "line",
  color: "primary",
  width: 160,
  height: 40,
  strokeWidth: 1.75,
  smooth: false,
  interactive: true,
  showEndDot: false,
})

defineSlots<{
  /** Rich content for the hover readout value. */
  value?: (props: { value: number; index: number; label?: string }) => unknown
}>()

const gradientId = useId()
const svgRef = ref<SVGSVGElement | null>(null)
const activeIndex = ref<number | null>(null)

const vbWidth = computed(() => (typeof props.width === "number" ? props.width : 200))
const vbHeight = computed(() => Math.max(16, props.height))
const padX = computed(() => (props.variant === "bar" ? 2 : Math.max(4, props.strokeWidth * 2)))
const padY = computed(() => Math.max(4, props.strokeWidth * 2))
const plotW = computed(() => Math.max(1, vbWidth.value - padX.value * 2))
const plotH = computed(() => Math.max(1, vbHeight.value - padY.value * 2))

const series = computed(() => {
  const data = props.data
  if (data.length === 0) {
    return { minVal: 0, maxVal: 0, points: [] as { x: number; y: number }[] }
  }
  const computedMin = props.min ?? Math.min(...data)
  const computedMax = props.max ?? Math.max(...data)
  const span = computedMax - computedMin || 1

  const points = data.map((value, idx) => {
    const ratioX =
      data.length === 1
        ? 0.5
        : props.variant === "bar"
          ? (idx + 0.5) / data.length
          : idx / (data.length - 1)
    const ratioY =
      props.variant === "bar" && props.min === undefined && computedMin >= 0
        ? value / (computedMax || 1)
        : (value - computedMin) / span
    return {
      x: padX.value + ratioX * plotW.value,
      y: padY.value + (1 - Math.max(0, Math.min(1, ratioY))) * plotH.value,
    }
  })
  return { minVal: computedMin, maxVal: computedMax, points }
})

const points = computed(() => series.value.points)
const linePath = computed(() => buildPath(points.value, props.smooth))
const baselineY = computed(() => vbHeight.value - padY.value)
const areaPath = computed(() => {
  if (points.value.length < 2) return ""
  const first = points.value[0]
  const last = points.value[points.value.length - 1]
  const baseline = baselineY.value
  return `${linePath.value} L ${last.x.toFixed(2)} ${baseline.toFixed(2)} L ${first.x.toFixed(2)} ${baseline.toFixed(2)} Z`
})

const token = computed(() => colorTokens[props.color])

function updateIndexFromClientX(clientX: number) {
  if (!props.interactive || !svgRef.value || props.data.length === 0) return
  const rect = svgRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  activeIndex.value = Math.min(
    props.data.length - 1,
    Math.max(0, Math.round(rel * (props.data.length - 1)))
  )
}

function handleKeyDown(event: KeyboardEvent) {
  const length = props.data.length
  if (!props.interactive || length === 0) return
  const prev = activeIndex.value
  if (event.key === "ArrowRight") {
    event.preventDefault()
    activeIndex.value = prev === null ? 0 : Math.min(length - 1, prev + 1)
  } else if (event.key === "ArrowLeft") {
    event.preventDefault()
    activeIndex.value = prev === null ? length - 1 : Math.max(0, prev - 1)
  } else if (event.key === "Escape") {
    activeIndex.value = null
  }
}

const activePoint = computed(() =>
  activeIndex.value !== null ? (points.value[activeIndex.value] ?? null) : null
)
const activeValue = computed(() =>
  activeIndex.value !== null ? (props.data[activeIndex.value] ?? null) : null
)
const activeLabel = computed(() =>
  activeIndex.value !== null ? props.labels?.[activeIndex.value] : undefined
)
const formattedActive = computed(() => {
  if (activeIndex.value === null || activeValue.value === null) return null
  return props.formatValue
    ? props.formatValue(activeValue.value, activeIndex.value)
    : activeValue.value.toLocaleString()
})

const barStep = computed(() => (props.data.length > 0 ? plotW.value / props.data.length : plotW.value))
const barGap = computed(() => Math.min(3, Math.max(1, barStep.value * 0.22)))
const barW = computed(() => Math.max(1.5, barStep.value - barGap.value))

const bars = computed(() =>
  points.value.map((pt, idx) => {
    const barH = Math.max(2, baselineY.value - pt.y)
    const isActive = activeIndex.value === idx
    const isDimmed = activeIndex.value !== null && !isActive
    return {
      x: padX.value + idx * barStep.value + barGap.value / 2,
      y: baselineY.value - barH,
      height: barH,
      class: cn(token.value.fill, "transition-opacity duration-150", isDimmed ? "opacity-35" : "opacity-90"),
    }
  })
)

const lastPoint = computed(() => points.value[points.value.length - 1])

const summary = computed(
  () =>
    props.ariaLabel ??
    (props.data.length > 0
      ? `Sparkline with ${props.data.length} points, min ${series.value.minVal}, max ${series.value.maxVal}, latest ${props.data[props.data.length - 1]}`
      : "Empty sparkline")
)

const rootStyle = computed(() => ({
  width: typeof props.width === "number" ? `${props.width}px` : props.width,
  height: `${vbHeight.value}px`,
}))

const readoutStyle = computed(() => ({
  left: activePoint.value
    ? `${Math.max(12, Math.min(88, (activePoint.value.x / vbWidth.value) * 100))}%`
    : undefined,
}))
</script>

<template>
  <div
    data-slot="sparkline"
    :data-variant="variant"
    :data-color="color"
    role="img"
    :aria-label="summary"
    :tabindex="interactive && data.length > 0 ? 0 : undefined"
    :class="
      cn(
        'relative inline-flex shrink-0 select-none items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        props.class,
      )
    "
    :style="rootStyle"
    @keydown="handleKeyDown"
    @blur="activeIndex = null"
    @pointerleave="activeIndex = null"
  >
    <svg
      ref="svgRef"
      :viewBox="`0 0 ${vbWidth} ${vbHeight}`"
      preserveAspectRatio="none"
      class="size-full overflow-visible"
      @pointermove="(e: PointerEvent) => updateIndexFromClientX(e.clientX)"
      @pointerdown="(e: PointerEvent) => updateIndexFromClientX(e.clientX)"
    >
      <defs v-if="variant === 'area'">
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="token.varColor" :stop-opacity="0.28" />
          <stop offset="100%" :stop-color="token.varColor" :stop-opacity="0.01" />
        </linearGradient>
      </defs>

      <path v-if="variant === 'area' && areaPath" :d="areaPath" :fill="`url(#${gradientId})`" />

      <path
        v-if="(variant === 'line' || variant === 'area') && linePath"
        :d="linePath"
        fill="none"
        :stroke-width="strokeWidth"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
        :class="token.stroke"
      />

      <template v-if="variant === 'bar'">
        <rect
          v-for="(bar, idx) in bars"
          :key="idx"
          :x="bar.x"
          :y="bar.y"
          :width="barW"
          :height="bar.height"
          :rx="Math.min(2, barW / 2)"
          :class="bar.class"
        />
      </template>

      <circle
        v-if="variant !== 'bar' && showEndDot && lastPoint && activeIndex === null"
        :cx="lastPoint.x"
        :cy="lastPoint.y"
        :r="Math.max(2.5, strokeWidth + 1)"
        :class="cn(token.fill, 'stroke-background')"
        :stroke-width="1.5"
      />

      <template v-if="interactive && activePoint && variant !== 'bar'">
        <line
          :x1="activePoint.x"
          :x2="activePoint.x"
          :y1="padY"
          :y2="baselineY"
          stroke-dasharray="2 2"
          class="stroke-border"
          :stroke-width="1"
        />
        <circle
          :cx="activePoint.x"
          :cy="activePoint.y"
          :r="Math.max(3, strokeWidth + 1.25)"
          :class="cn(token.fill, 'stroke-background')"
          :stroke-width="1.75"
        />
      </template>
    </svg>

    <div
      v-if="interactive && activePoint && formattedActive !== null"
      data-slot="sparkline-readout"
      aria-live="polite"
      class="pointer-events-none absolute -top-8 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-md border border-border bg-popover px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-sm tabular-nums"
      :style="readoutStyle"
    >
      <span :class="cn('size-1.5 shrink-0 rounded-full', token.dot)" />
      <span>
        <slot name="value" :value="activeValue!" :index="activeIndex!" :label="activeLabel">
          {{ formattedActive }}
        </slot>
      </span>
      <span v-if="activeLabel" class="font-normal text-muted-foreground">{{ activeLabel }}</span>
    </div>
  </div>
</template>
