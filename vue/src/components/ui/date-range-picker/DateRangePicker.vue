<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from "vue"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import { Calendar, ChevronLeft, ChevronRight, X } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import {
  WEEKDAYS,
  defaultPresets,
  normalizeRange,
  type DateRange,
  type DateRangePickerProps,
  type DateRangePreset,
} from "."

const props = withDefaults(
  defineProps<DateRangePickerProps & { class?: HTMLAttributes["class"] }>(),
  {
    modelValue: undefined,
    defaultValue: () => ({ from: null, to: null }),
    presets: undefined,
    placeholder: "Select date range",
    numberOfMonths: 2,
    disabled: false,
    clearable: true,
    formatString: "MMM d, yyyy",
    align: "start",
  },
)

const emit = defineEmits<{
  "update:modelValue": [range: DateRange]
}>()

const internalRange = ref<DateRange>(props.defaultValue)
const range = computed<DateRange>(() => props.modelValue ?? internalRange.value)

const open = ref(false)
const hoveredDate = ref<Date | null>(null)
const leftMonth = ref<Date>(startOfMonth(range.value.from ?? new Date()))

const resolvedPresets = computed(() =>
  props.presets !== undefined ? props.presets : defaultPresets(),
)

function updateRange(next: DateRange) {
  if (props.modelValue === undefined) internalRange.value = next
  emit("update:modelValue", next)
}

function isDateDisabled(day: Date) {
  const normalized = startOfDay(day)
  if (props.minDate && isBefore(normalized, startOfDay(props.minDate))) return true
  if (props.maxDate && isAfter(normalized, startOfDay(props.maxDate))) return true
  return false
}

function setOpen(next: boolean) {
  if (!props.disabled) open.value = next
}

function handleDayClick(day: Date) {
  if (isDateDisabled(day)) return
  const clicked = startOfDay(day)
  const current = range.value

  if (!current.from || (current.from && current.to)) {
    updateRange({ from: clicked, to: null })
    return
  }

  updateRange(normalizeRange(current.from, clicked))
  hoveredDate.value = null
  open.value = false
}

function handlePresetClick(preset: DateRangePreset) {
  const next = preset.range()
  updateRange(next)
  if (next.from) leftMonth.value = startOfMonth(next.from)
  hoveredDate.value = null
  open.value = false
}

function handleClear(event?: MouseEvent) {
  event?.stopPropagation()
  updateRange({ from: null, to: null })
  hoveredDate.value = null
}

const previewRange = computed<DateRange>(() => {
  const current = range.value
  if (current.from && !current.to && hoveredDate.value) {
    return normalizeRange(current.from, hoveredDate.value)
  }
  return current
})

const months = computed(() =>
  props.numberOfMonths === 2
    ? [leftMonth.value, addMonths(leftMonth.value, 1)]
    : [leftMonth.value],
)

const displayLabel = computed(() => {
  const { from, to } = range.value
  if (from && to) return `${format(from, props.formatString)} – ${format(to, props.formatString)}`
  if (from) return `${format(from, props.formatString)} – …`
  return props.placeholder
})

const hasValue = computed(() => Boolean(range.value.from || range.value.to))

function isPresetActive(preset: DateRangePreset) {
  const presetRange = preset.range()
  const { from, to } = range.value
  return (
    Boolean(from && to && presetRange.from && presetRange.to) &&
    isSameDay(from!, presetRange.from!) &&
    isSameDay(to!, presetRange.to!)
  )
}

type DayCell = {
  date: Date
  key: string
  label: string
  outside: boolean
  disabled: boolean
  isStart: boolean
  isEnd: boolean
  className: string
}

const monthGrids = computed(() => {
  const preview = previewRange.value
  const today = new Date()
  return months.value.map((month) => {
    const days = eachDayOfInterval({
      start: startOfWeek(startOfMonth(month)),
      end: endOfWeek(endOfMonth(month)),
    })
    const cells: DayCell[] = days.map((day) => {
      const outside = !isSameMonth(day, month)
      const dayDisabled = outside || isDateDisabled(day)
      const isStart = Boolean(preview.from) && isSameDay(day, preview.from!)
      const isEnd = Boolean(preview.to) && isSameDay(day, preview.to!)
      const inRange =
        Boolean(preview.from && preview.to) &&
        isWithinInterval(day, { start: preview.from!, end: preview.to! })
      const isToday = isSameDay(day, today)
      return {
        date: day,
        key: day.toISOString(),
        label: format(day, "d"),
        outside,
        disabled: dayDisabled,
        isStart,
        isEnd,
        className: cn(
          "relative flex h-7 w-full cursor-pointer items-center justify-center text-xs tabular-nums transition-colors outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring/50",
          outside && "invisible pointer-events-none",
          dayDisabled && !outside && "pointer-events-none text-muted-foreground/40",
          !isStart && !isEnd && !inRange && !dayDisabled &&
            "rounded-lg hover:bg-accent hover:text-accent-foreground",
          inRange && !isStart && !isEnd && "bg-primary/12 text-foreground",
          (isStart || isEnd) && "rounded-lg bg-primary font-medium text-primary-foreground",
          isStart && preview.to && !isEnd && "rounded-r-none",
          isEnd && preview.from && !isStart && "rounded-l-none",
          isToday && !isStart && !isEnd && "font-semibold text-primary",
        ),
      }
    })
    return { key: month.toISOString(), title: format(month, "MMMM yyyy"), cells }
  })
})

function onDayEnter(cell: DayCell) {
  if (!cell.disabled) hoveredDate.value = cell.date
}

const statusLabel = computed(() => {
  if (range.value.from && !range.value.to) return "Select an end date"
  return hasValue.value ? displayLabel.value : "Pick start and end dates"
})
</script>

<template>
  <div data-slot="date-range-picker" :class="cn('inline-flex items-center', props.class)">
    <Popover :open="open" @update:open="setOpen">
      <div class="relative inline-flex w-full items-center">
        <PopoverTrigger
          :disabled="disabled"
          :aria-label="ariaLabel ?? placeholder"
          data-slot="date-range-picker-trigger"
          :class="
            cn(
              'inline-flex h-8 w-full min-w-60 cursor-pointer items-center justify-between gap-2 rounded-2xl border border-border bg-transparent px-3 text-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50',
              clearable && hasValue && 'pr-8',
              !hasValue && 'text-muted-foreground',
            )
          "
        >
          <span class="inline-flex min-w-0 items-center gap-2 truncate">
            <Calendar class="size-3.5 shrink-0 text-muted-foreground" />
            <span class="truncate tabular-nums">{{ displayLabel }}</span>
          </span>
        </PopoverTrigger>
        <button
          v-if="clearable && hasValue && !disabled"
          type="button"
          aria-label="Clear date range"
          data-slot="date-range-picker-clear"
          class="absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          @click="handleClear"
        >
          <X class="size-3" />
        </button>
      </div>

      <PopoverContent
        :align="align"
        data-slot="date-range-picker-content"
        class="w-auto max-w-[calc(100vw-2rem)] p-0"
      >
        <div class="flex flex-col sm:flex-row">
          <div
            v-if="resolvedPresets.length > 0"
            data-slot="date-range-picker-presets"
            class="flex flex-row flex-wrap gap-1 border-b border-border p-2.5 sm:w-36 sm:flex-col sm:border-r sm:border-b-0"
          >
            <span class="hidden px-2 pb-1 text-[11px] font-medium text-muted-foreground sm:block">
              Presets
            </span>
            <button
              v-for="preset in resolvedPresets"
              :key="preset.label"
              type="button"
              :data-active="isPresetActive(preset) ? '' : undefined"
              :class="
                cn(
                  'cursor-pointer rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/40',
                  isPresetActive(preset)
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                    : 'text-foreground',
                )
              "
              @click="handlePresetClick(preset)"
            >
              {{ preset.label }}
            </button>
          </div>

          <div class="flex flex-col p-3">
            <div class="flex items-center justify-between pb-2">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Previous month"
                @click="leftMonth = subMonths(leftMonth, 1)"
              >
                <ChevronLeft class="size-3.5" />
              </Button>
              <div class="flex flex-1 items-center justify-around gap-4 text-xs font-medium">
                <span v-for="grid in monthGrids" :key="grid.key" class="tabular-nums">
                  {{ grid.title }}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Next month"
                @click="leftMonth = addMonths(leftMonth, 1)"
              >
                <ChevronRight class="size-3.5" />
              </Button>
            </div>

            <div
              data-slot="date-range-picker-grid"
              :class="cn('grid gap-4', numberOfMonths === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1')"
              @mouseleave="hoveredDate = null"
            >
              <div v-for="grid in monthGrids" :key="grid.key" class="w-56">
                <div class="mb-1 grid grid-cols-7 text-center">
                  <span
                    v-for="day in WEEKDAYS"
                    :key="day"
                    class="py-1 text-[11px] font-medium text-muted-foreground"
                  >
                    {{ day }}
                  </span>
                </div>
                <div class="grid grid-cols-7 gap-y-0.5">
                  <button
                    v-for="cell in grid.cells"
                    :key="cell.key"
                    type="button"
                    :disabled="cell.disabled"
                    :aria-label="format(cell.date, 'PPPP')"
                    :aria-pressed="cell.isStart || cell.isEnd"
                    :class="cell.className"
                    @click="handleDayClick(cell.date)"
                    @mouseenter="onDayEnter(cell)"
                  >
                    {{ cell.label }}
                  </button>
                </div>
              </div>
            </div>

            <Separator class="my-2.5" />
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="text-muted-foreground tabular-nums">{{ statusLabel }}</span>
              <div class="flex items-center gap-1.5">
                <Button
                  v-if="clearable && hasValue"
                  type="button"
                  variant="ghost"
                  size="xs"
                  @click="handleClear()"
                >
                  Clear
                </Button>
                <Button type="button" variant="outline" size="xs" @click="open = false">
                  Done
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
