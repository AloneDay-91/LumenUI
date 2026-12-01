<script setup lang="ts">
import { computed, ref, useId, type HTMLAttributes } from "vue"
import { Clock } from "@lucide/vue"
import type { AcceptableValue } from "reka-ui"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import {
  DOM_OPTIONS,
  FIELD_NAMES,
  HOUR_OPTIONS,
  MINUTE_INTERVALS,
  MINUTE_OPTIONS,
  MODE_LABELS,
  WEEKDAY_ITEMS,
  describeCron,
  inferMode,
  isValidCron,
  parseWeekdaysField,
  type CronMode,
} from "./cron"

const props = withDefaults(
  defineProps<{
    /** Initial expression when no v-model is bound. */
    defaultValue?: string
    disabled?: boolean
    class?: HTMLAttributes["class"]
  }>(),
  { defaultValue: "0 9 * * 1-5", disabled: false }
)

/** The 5-field cron expression (React `value` / `onValueChange`). */
const model = defineModel<string>()

const internalExpr = ref(props.defaultValue)
const expression = computed(() => model.value ?? internalExpr.value)

function fieldAt(index: number): string {
  return expression.value.trim().split(/\s+/)[index] ?? ""
}

const mode = ref<CronMode>(inferMode(expression.value))
const minuteStep = ref<number>(fieldAt(0).startsWith("*/") ? Number(fieldAt(0).slice(2)) || 5 : 1)
const minute = ref<number>(/^\d+$/.test(fieldAt(0)) ? Number(fieldAt(0)) : 0)
const hour = ref<number>(/^\d+$/.test(fieldAt(1)) ? Number(fieldAt(1)) : 9)
const weekdays = ref<number[]>(parseWeekdaysField(fieldAt(4)) ?? [1, 2, 3, 4, 5])
const dayOfMonth = ref<number>(/^\d+$/.test(fieldAt(2)) ? Number(fieldAt(2)) : 1)

// Values bound to the toggle groups. Reassigned (new array) when an update is
// rejected so the group snaps back to the current selection.
const stepModel = ref<string[]>([String(minuteStep.value)])
const weekdaysModel = ref<string[]>(weekdays.value.map(String))

function updateExpression(next: string) {
  internalExpr.value = next
  model.value = next
}

function buildExpression(
  nextMode: CronMode,
  params: { step?: number; min?: number; hr?: number; days?: number[]; dom?: number } = {}
): string {
  const s = params.step ?? minuteStep.value
  const m = params.min ?? minute.value
  const h = params.hr ?? hour.value
  const d = params.days ?? weekdays.value
  const domVal = params.dom ?? dayOfMonth.value

  switch (nextMode) {
    case "minute":
      return s <= 1 ? "* * * * *" : `*/${s} * * * *`
    case "hourly":
      return `${m} * * * *`
    case "daily":
      return `${m} ${h} * * *`
    case "weekly": {
      const sorted = d.length > 0 ? [...d].sort((a, b) => a - b) : [1]
      const dowPart = sorted.join(",") === "1,2,3,4,5" ? "1-5" : sorted.join(",")
      return `${m} ${h} * * ${dowPart}`
    }
    case "monthly":
      return `${m} ${h} ${domVal} * *`
    case "custom":
      return expression.value
  }
}

function setMinuteStep(step: number) {
  minuteStep.value = step
  stepModel.value = [String(step)]
}

function setWeekdays(days: number[]) {
  weekdays.value = days
  weekdaysModel.value = days.map(String)
}

function handleModeChange(next: AcceptableValue) {
  if (props.disabled) return
  const matched = MODE_LABELS.find((item) => item.id === next)?.id
  if (!matched) return
  mode.value = matched
  if (matched !== "custom") updateExpression(buildExpression(matched))
}

function handleManualInput(value: string | number | undefined) {
  const nextExpr = String(value ?? "")
  updateExpression(nextExpr)
  mode.value = inferMode(nextExpr)
  const parts = nextExpr.trim().split(/\s+/)
  if (parts.length === 5) {
    if (/^\*\/\d+$/.test(parts[0])) setMinuteStep(Number(parts[0].slice(2)))
    else if (parts[0] === "*") setMinuteStep(1)
    else if (/^\d+$/.test(parts[0])) minute.value = Number(parts[0])

    if (/^\d+$/.test(parts[1])) hour.value = Number(parts[1])
    if (/^\d+$/.test(parts[2])) dayOfMonth.value = Number(parts[2])
    const parsedDays = parseWeekdaysField(parts[4])
    if (parsedDays) setWeekdays(parsedDays)
  }
}

function onStepChange(next: AcceptableValue[]) {
  const step = Number(next[0])
  if (!Number.isNaN(step) && step > 0) {
    setMinuteStep(step)
    updateExpression(buildExpression("minute", { step }))
  } else {
    stepModel.value = [String(minuteStep.value)]
  }
}

function onWeekdaysChange(next: AcceptableValue[]) {
  const parsed = next
    .map(Number)
    .filter((d) => !Number.isNaN(d))
    .sort((a, b) => a - b)
  if (parsed.length === 0) {
    weekdaysModel.value = weekdays.value.map(String)
    return
  }
  setWeekdays(parsed)
  updateExpression(buildExpression("weekly", { days: parsed }))
}

function onMinuteChange(next: AcceptableValue, forMode: CronMode) {
  if (next === undefined || next === null || next === "") return
  const nextMin = Number(next)
  minute.value = nextMin
  updateExpression(buildExpression(forMode, { min: nextMin }))
}

function onHourChange(next: AcceptableValue) {
  if (next === undefined || next === null || next === "") return
  const nextHr = Number(next)
  hour.value = nextHr
  updateExpression(buildExpression(mode.value, { hr: nextHr }))
}

function onDomChange(next: AcceptableValue) {
  if (next === undefined || next === null || next === "") return
  const nextDom = Number(next)
  dayOfMonth.value = nextDom
  updateExpression(buildExpression("monthly", { dom: nextDom }))
}

const valid = computed(() => isValidCron(expression.value))
const summary = computed(() => describeCron(expression.value))
const exprFields = computed(() => expression.value.trim().split(/\s+/))
const exprInputId = useId()

const selectContentClass = "max-h-56"
</script>

<template>
  <div
    data-slot="cron-picker"
    :class="cn('flex w-full max-w-lg flex-col gap-3.5 rounded-2xl border border-border bg-card p-4', props.class)"
  >
    <Tabs :model-value="mode" @update:model-value="handleModeChange">
      <TabsList data-slot="cron-picker-modes" class="w-full">
        <TabsIndicator />
        <TabsTab
          v-for="item in MODE_LABELS"
          :key="item.id"
          :value="item.id"
          :disabled="disabled"
          class="flex-1 px-2"
        >
          {{ item.label }}
        </TabsTab>
      </TabsList>
    </Tabs>

    <div v-if="mode === 'minute'" class="flex flex-col gap-2">
      <Label class="text-xs font-normal text-muted-foreground">Run interval</Label>
      <ToggleGroup
        aria-label="Minute interval"
        :disabled="disabled"
        :model-value="stepModel"
        class="flex flex-wrap"
        @update:model-value="onStepChange"
      >
        <ToggleGroupItem v-for="step in MINUTE_INTERVALS" :key="step" :value="String(step)">
          {{ step === 1 ? "1 min" : `${step} min` }}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>

    <div v-if="mode === 'hourly'" class="flex items-center gap-3">
      <Label :for="`${exprInputId}-hourly-min`">At minute</Label>
      <Select
        :model-value="String(minute)"
        :disabled="disabled"
        @update:model-value="(next) => onMinuteChange(next, 'hourly')"
      >
        <SelectTrigger :id="`${exprInputId}-hourly-min`" size="sm" class="w-24 font-mono tabular-nums">
          <SelectValue />
        </SelectTrigger>
        <SelectContent :class="selectContentClass">
          <SelectItem v-for="item in MINUTE_OPTIONS" :key="item.value" :value="item.value">
            {{ item.hourlyLabel }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="mode === 'daily' || mode === 'weekly' || mode === 'monthly'" class="flex flex-col gap-3">
      <div v-if="mode === 'weekly'" class="flex flex-col gap-2">
        <Label class="text-xs font-normal text-muted-foreground">Days of week</Label>
        <ToggleGroup
          multiple
          aria-label="Days of week"
          :disabled="disabled"
          :model-value="weekdaysModel"
          class="flex flex-wrap"
          @update:model-value="onWeekdaysChange"
        >
          <ToggleGroupItem v-for="day in WEEKDAY_ITEMS" :key="day.value" :value="String(day.value)">
            {{ day.short }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div v-if="mode === 'monthly'" class="flex items-center gap-3">
        <Label :for="`${exprInputId}-dom`">Day of month</Label>
        <Select :model-value="String(dayOfMonth)" :disabled="disabled" @update:model-value="onDomChange">
          <SelectTrigger :id="`${exprInputId}-dom`" size="sm" class="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent :class="selectContentClass">
            <SelectItem v-for="item in DOM_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Label :for="`${exprInputId}-hour`">Time</Label>
        <Select :model-value="String(hour)" :disabled="disabled" @update:model-value="onHourChange">
          <SelectTrigger :id="`${exprInputId}-hour`" size="sm" class="w-20 font-mono tabular-nums">
            <SelectValue />
          </SelectTrigger>
          <SelectContent :class="selectContentClass">
            <SelectItem v-for="item in HOUR_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <span class="text-xs text-muted-foreground">:</span>
        <Select
          :model-value="String(minute)"
          :disabled="disabled"
          @update:model-value="(next) => onMinuteChange(next, mode)"
        >
          <SelectTrigger aria-label="Minute" size="sm" class="w-20 font-mono tabular-nums">
            <SelectValue />
          </SelectTrigger>
          <SelectContent :class="selectContentClass">
            <SelectItem v-for="item in MINUTE_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <div v-if="mode === 'custom'" class="grid grid-cols-5 gap-1.5 text-center">
      <div
        v-for="(label, idx) in FIELD_NAMES"
        :key="label"
        class="flex flex-col gap-0.5 rounded-xl bg-muted/40 px-2 py-1.5"
      >
        <span class="font-mono text-xs font-medium text-foreground">{{ exprFields[idx] ?? "—" }}</span>
        <span class="text-[10px] text-muted-foreground">{{ label }}</span>
      </div>
    </div>

    <Separator />

    <div class="flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <Label :for="exprInputId">Cron expression</Label>
        <Badge :color="valid ? 'jade' : 'crimson'">{{ valid ? "Valid" : "Invalid" }}</Badge>
      </div>
      <Input
        :id="exprInputId"
        data-slot="cron-picker-input"
        :model-value="expression"
        :disabled="disabled"
        :aria-invalid="!valid || undefined"
        placeholder="0 9 * * 1-5"
        class="font-mono tracking-wide tabular-nums"
        @update:model-value="handleManualInput"
      />
      <div data-slot="cron-picker-summary" class="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock class="size-3.5 shrink-0" />
        <span>{{ summary }}</span>
      </div>
    </div>
  </div>
</template>
