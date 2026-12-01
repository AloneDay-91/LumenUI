<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { AlertCircle, AlertTriangle } from "@lucide/vue"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  BAR_HEIGHTS,
  FALLBACK_PALETTE,
  SEGMENT_COLORS,
  defaultFormat,
  normalizeThreshold,
  type UsageMeterProps,
  type UsageSegment,
} from "."

const props = withDefaults(defineProps<UsageMeterProps & { class?: HTMLAttributes["class"] }>(), {
  warningThreshold: 0.8,
  criticalThreshold: 0.95,
  showLegend: true,
  size: "default",
})

const slots = defineSlots<{
  title?: () => unknown
  description?: () => unknown
  action?: () => unknown
}>()

function fmt(v: number) {
  return props.formatValue ? props.formatValue(v) : defaultFormat(v, props.unit)
}

const total = computed(() =>
  props.segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0),
)
const safeLimit = computed(() => Math.max(0, props.limit))
const ratio = computed(() => (safeLimit.value > 0 ? total.value / safeLimit.value : 0))
const percent = computed(() => Math.round(ratio.value * 100))

const state = computed<"normal" | "warning" | "critical">(() => {
  const warnAt = normalizeThreshold(props.warningThreshold)
  const critAt = normalizeThreshold(props.criticalThreshold)
  return ratio.value >= critAt ? "critical" : ratio.value >= warnAt ? "warning" : "normal"
})

const scaleDenominator = computed(() => Math.max(safeLimit.value, total.value, 1))

function colorClass(segment: UsageSegment, index: number) {
  return SEGMENT_COLORS[segment.color ?? FALLBACK_PALETTE[index % FALLBACK_PALETTE.length]!]
}

const barSegments = computed(() =>
  props.segments
    .map((segment, index) => ({ segment, index, safeValue: Math.max(0, segment.value) }))
    .filter((s) => s.safeValue > 0)
    .map(({ segment, index, safeValue }) => ({
      id: segment.id,
      title: `${segment.label}: ${fmt(safeValue)}`,
      className: colorClass(segment, index),
      width: `${(safeValue / scaleDenominator.value) * 100}%`,
    })),
)
</script>

<template>
  <div
    data-slot="usage-meter"
    :data-state="state"
    :class="
      cn(
        'flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground',
        state === 'critical' && 'border-crimson-line',
        state === 'warning' && 'border-orange-line',
        props.class,
      )
    "
  >
    <div data-slot="usage-meter-header" class="flex flex-wrap items-start justify-between gap-2">
      <div class="flex flex-col gap-0.5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-medium text-foreground">
            <slot name="title">{{ title }}</slot>
          </span>
          <Badge v-if="state === 'warning'" color="orange">
            <AlertTriangle aria-hidden="true" />
            Near limit
          </Badge>
          <Badge v-if="state === 'critical'" color="crimson">
            <AlertCircle aria-hidden="true" />
            {{ ratio > 1 ? "Over limit" : "Critical" }}
          </Badge>
        </div>
        <span v-if="slots.description || description" class="text-xs text-muted-foreground">
          <slot name="description">{{ description }}</slot>
        </span>
      </div>
      <div v-if="slots.action" class="shrink-0">
        <slot name="action" />
      </div>
    </div>

    <div
      data-slot="usage-meter-readout"
      class="flex items-baseline justify-between gap-2 text-xs tabular-nums"
    >
      <div class="flex items-baseline gap-1">
        <span class="text-sm font-semibold text-foreground">{{ fmt(total) }}</span>
        <span class="text-muted-foreground">of {{ fmt(safeLimit) }}</span>
      </div>
      <span
        :class="
          cn(
            'font-medium text-muted-foreground',
            state === 'warning' && 'text-orange-ink',
            state === 'critical' && 'text-crimson-ink',
          )
        "
      >
        {{ percent }}%
      </span>
    </div>

    <div
      data-slot="usage-meter-bar"
      role="meter"
      :aria-label="title && !slots.title ? title : 'Resource usage'"
      :aria-valuenow="Math.round(total * 100) / 100"
      :aria-valuemin="0"
      :aria-valuemax="safeLimit"
      :aria-valuetext="`${fmt(total)} of ${fmt(safeLimit)} (${percent}%)`"
      :class="cn('flex w-full gap-0.5 overflow-hidden rounded-full bg-muted', BAR_HEIGHTS[size])"
    >
      <div
        v-for="segment in barSegments"
        :key="segment.id"
        data-slot="usage-meter-segment"
        :title="segment.title"
        :class="
          cn(
            'h-full transition-[width] duration-300 ease-out first:rounded-l-full last:rounded-r-full motion-reduce:transition-none',
            segment.className,
          )
        "
        :style="{ width: segment.width }"
      />
    </div>

    <div
      v-if="showLegend && segments.length > 0"
      data-slot="usage-meter-legend"
      class="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5"
    >
      <div
        v-for="(segment, index) in segments"
        :key="segment.id"
        class="inline-flex items-center gap-1.5 text-xs"
      >
        <span aria-hidden="true" :class="cn('size-2 shrink-0 rounded-full', colorClass(segment, index))" />
        <span class="text-muted-foreground">{{ segment.label }}</span>
        <span class="font-medium text-foreground tabular-nums">{{ fmt(Math.max(0, segment.value)) }}</span>
      </div>
    </div>
  </div>
</template>
