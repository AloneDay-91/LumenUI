<script setup lang="ts">
import { computed, useSlots, type HTMLAttributes } from "vue"

import { TooltipRoot } from "reka-ui"

import { TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { defaultFormatDate, statusMeta, type UptimeDay, type UptimeStatus } from "./types"

/**
 * 30/60/90-day service status history bar with hover tooltip details
 * and a computed uptime percentage header.
 */
const props = withDefaults(
  defineProps<{
    days: UptimeDay[]
    title?: string
    showHeader?: boolean
    showFooter?: boolean
    showLegend?: boolean
    height?: number
    formatDate?: (date: string | Date) => string
    class?: HTMLAttributes["class"]
  }>(),
  {
    showHeader: true,
    showFooter: true,
    showLegend: false,
    height: 32,
    formatDate: defaultFormatDate,
  },
)

const slots = useSlots()
const hasTitle = computed(() => !!slots.title || !!props.title)

const triggerClassName =
  "min-w-[3px] flex-1 rounded-[3px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-1 focus-visible:ring-offset-background"

const legendStatuses = ["operational", "degraded", "outage", "maintenance"] as const

const summary = computed(() => {
  let sum = 0
  let count = 0
  for (const day of props.days) {
    if (typeof day.uptime === "number") {
      sum += Math.max(0, Math.min(100, day.uptime))
      count++
    } else {
      const w = statusMeta[day.status].weight
      if (w !== null) {
        sum += w
        count++
      }
    }
  }
  const pct = count > 0 ? sum / count : 100
  const latest: UptimeStatus = props.days.length > 0 ? props.days[props.days.length - 1].status : "unknown"
  return { uptimePercent: pct, latestStatus: latest }
})

const formattedPct = computed(() => {
  const pct = summary.value.uptimePercent
  return pct === 100 ? "100%" : `${pct.toFixed(2).replace(/\.00$/, "")}%`
})

const latestMeta = computed(() => statusMeta[summary.value.latestStatus])
const startLabel = computed(() => (props.days.length > 0 ? props.formatDate(props.days[0].date) : ""))
const endLabel = computed(() =>
  props.days.length > 0 ? props.formatDate(props.days[props.days.length - 1].date) : "",
)

const trackLabel = computed(() =>
  props.title
    ? `${props.title}: ${formattedPct.value} uptime over ${props.days.length} days`
    : `${formattedPct.value} uptime over ${props.days.length} days`,
)

const items = computed(() =>
  props.days.map((day, idx) => {
    const meta = statusMeta[day.status]
    const dateStr = props.formatDate(day.date)
    return {
      day,
      meta,
      dateStr,
      key: `${dateStr}-${idx}`,
      ariaLabel: `${dateStr}: ${meta.label}${day.note ? ` — ${day.note}` : ""}`,
    }
  }),
)
</script>

<template>
  <div data-slot="uptime-bar" :class="cn('flex w-full flex-col gap-2', props.class)">
    <div
      v-if="showHeader"
      data-slot="uptime-bar-header"
      class="flex flex-wrap items-center justify-between gap-2 text-xs"
    >
      <div class="flex items-center gap-2">
        <span aria-hidden="true" :class="cn('size-2 shrink-0 rounded-full', latestMeta.dot)" />
        <span v-if="hasTitle" class="font-medium text-foreground">
          <slot name="title">{{ title }}</slot>
        </span>
        <span v-else :class="cn('font-medium', latestMeta.text)">{{ latestMeta.label }}</span>
      </div>
      <div class="flex items-center gap-2 text-muted-foreground tabular-nums">
        <span class="font-medium text-foreground">{{ formattedPct }} uptime</span>
        <span v-if="hasTitle" :class="cn('text-[11px]', latestMeta.text)">{{ latestMeta.label }}</span>
      </div>
    </div>

    <TooltipProvider :delay-duration="60">
      <div
        data-slot="uptime-bar-track"
        role="list"
        :aria-label="trackLabel"
        class="flex w-full items-stretch gap-[2px]"
        :style="{ height: `${height}px` }"
      >
        <!-- Reka TooltipRoot (not Planar's Tooltip, which wraps its own provider) so every bar
             shares this provider: delay 60 and instant switching between neighbouring bars. -->
        <TooltipRoot v-for="item in items" :key="item.key">
          <TooltipTrigger
            role="listitem"
            :aria-label="item.ariaLabel"
            :class="cn(triggerClassName, item.meta.bar)"
          />
          <TooltipContent side="top" :side-offset="8" class="space-y-1">
            <div class="flex items-center justify-between gap-4">
              <span class="font-medium text-popover-foreground">{{ item.dateStr }}</span>
              <span v-if="typeof item.day.uptime === 'number'" class="text-[11px] text-muted-foreground tabular-nums">
                {{ item.day.uptime.toFixed(2) }}%
              </span>
            </div>
            <div class="flex items-center gap-1.5">
              <span :class="cn('size-1.5 shrink-0 rounded-full', item.meta.dot)" />
              <span class="text-popover-foreground">{{ item.meta.label }}</span>
              <span v-if="item.day.duration" class="text-muted-foreground">· {{ item.day.duration }}</span>
            </div>
            <p
              v-if="item.day.note"
              data-slot="uptime-bar-note"
              class="max-w-[220px] text-[11px] leading-snug text-muted-foreground"
            >
              {{ item.day.note }}
            </p>
          </TooltipContent>
        </TooltipRoot>
      </div>
    </TooltipProvider>

    <div
      v-if="showFooter"
      data-slot="uptime-bar-footer"
      class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground"
    >
      <span>{{ days.length > 0 ? `${days.length} days ago (${startLabel})` : "" }}</span>
      <div v-if="showLegend" class="flex flex-wrap items-center gap-3">
        <span v-for="st in legendStatuses" :key="st" class="inline-flex items-center gap-1">
          <span :class="cn('size-1.5 rounded-full', statusMeta[st].dot)" />
          <span class="capitalize">{{ st }}</span>
        </span>
      </div>
      <div v-else class="h-px flex-1 bg-border/70" aria-hidden="true" />
      <span>{{ endLabel ? `Today (${endLabel})` : "" }}</span>
    </div>
  </div>
</template>
