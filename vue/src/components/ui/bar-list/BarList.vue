<script setup lang="ts">
import { computed, getCurrentInstance, type HTMLAttributes } from "vue"
import { ArrowUpRight } from "@lucide/vue"

import { cn } from "@/lib/utils"
import { barTones, type BarListItem, type BarListProps } from "./types"

const props = withDefaults(defineProps<BarListProps & { class?: HTMLAttributes["class"] }>(), {
  color: "primary",
  sortOrder: "descending",
  valueFormatter: (v: number) => v.toLocaleString(),
  max: undefined,
  showAnimation: true,
  emptyLabel: "No data available",
})

const emit = defineEmits<{
  /** Fired when a row without `href` is clicked or activated with Enter/Space. */
  itemClick: [item: BarListItem, index: number]
}>()

defineSlots<{
  name?: (props: { item: BarListItem; index: number }) => unknown
  icon?: (props: { item: BarListItem; index: number }) => unknown
  meta?: (props: { item: BarListItem; index: number }) => unknown
  value?: (props: { item: BarListItem; index: number; formatted: string }) => unknown
  empty?: () => unknown
}>()

// Rows are interactive only when a listener is attached, like React's onItemClick.
const instance = getCurrentInstance()
// Read at render time so adding or removing the listener is picked up on the next render.
function isClickable(item: BarListItem) {
  return Boolean(instance?.vnode.props?.onItemClick) && !item.href
}

const sorted = computed(() => {
  if (props.sortOrder === "none") return props.data
  return [...props.data].sort((a, b) =>
    props.sortOrder === "descending" ? b.value - a.value : a.value - b.value
  )
})

const maxVal = computed(() => {
  if (props.max !== undefined) return Math.max(0, props.max)
  return sorted.value.reduce((acc, item) => Math.max(acc, item.value), 0)
})

const rows = computed(() =>
  sorted.value.map((item, idx) => {
    const ratio = maxVal.value > 0 ? Math.max(0, Math.min(1, item.value / maxVal.value)) : 0
    const widthPct = item.value > 0 ? Math.max(2, ratio * 100) : 0
    return {
      item,
      idx,
      widthPct,
      tone: barTones[item.color ?? props.color],
      key: item.key ?? item.name ?? String(idx),
    }
  })
)

function onKeydown(e: KeyboardEvent, item: BarListItem, idx: number) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault()
    emit("itemClick", item, idx)
  }
}
</script>

<template>
  <div
    v-if="sorted.length === 0"
    data-slot="bar-list"
    :class="
      cn(
        'flex items-center justify-center rounded-xl border border-dashed border-border px-4 py-6 text-xs text-muted-foreground',
        props.class,
      )
    "
  >
    <slot name="empty">{{ emptyLabel }}</slot>
  </div>

  <ul v-else data-slot="bar-list" :class="cn('flex w-full flex-col gap-1.5', props.class)">
    <li
      v-for="row in rows"
      :key="row.key"
      data-slot="bar-list-item"
      :class="
        cn(
          'group/bar relative flex min-h-8 items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs',
          isClickable(row.item) && 'cursor-pointer focus-within:ring-2 focus-within:ring-ring/50',
        )
      "
      :tabindex="isClickable(row.item) ? 0 : undefined"
      :role="isClickable(row.item) ? 'button' : undefined"
      @click="isClickable(row.item) ? emit('itemClick', row.item, row.idx) : undefined"
      @keydown="isClickable(row.item) ? onKeydown($event, row.item, row.idx) : undefined"
    >
      <div
        aria-hidden="true"
        data-slot="bar-list-fill"
        :class="
          cn(
            'pointer-events-none absolute inset-y-0 left-0 rounded-lg',
            row.tone.fill,
            showAnimation &&
              'transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none',
          )
        "
        :style="{ width: `${row.widthPct}%` }"
      >
        <span
          v-if="row.widthPct > 0"
          :class="cn('absolute inset-y-1.5 left-0 w-0.5 rounded-full opacity-70', row.tone.accent)"
        />
      </div>

      <div class="relative z-10 flex min-w-0 items-center gap-2">
        <span
          v-if="row.item.icon || $slots.icon"
          data-slot="bar-list-icon"
          class="flex shrink-0 items-center text-muted-foreground [&>svg]:size-3.5"
        >
          <slot name="icon" :item="row.item" :index="row.idx">
            <component :is="row.item.icon" />
          </slot>
        </span>

        <a
          v-if="row.item.href"
          data-slot="bar-list-link"
          :href="row.item.href"
          :target="row.item.target"
          :rel="row.item.target === '_blank' ? 'noopener noreferrer' : undefined"
          class="inline-flex min-w-0 items-center gap-1 text-foreground underline-offset-4 hover:underline"
        >
          <span class="truncate">
            <slot name="name" :item="row.item" :index="row.idx">{{ row.item.name }}</slot>
          </span>
          <ArrowUpRight
            class="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/bar:opacity-100"
          />
        </a>
        <span v-else class="truncate text-foreground">
          <slot name="name" :item="row.item" :index="row.idx">{{ row.item.name }}</slot>
        </span>

        <span v-if="row.item.meta || $slots.meta" class="shrink-0 text-[11px] text-muted-foreground">
          <slot name="meta" :item="row.item" :index="row.idx">{{ row.item.meta }}</slot>
        </span>
      </div>

      <span data-slot="bar-list-value" class="relative z-10 shrink-0 font-medium text-foreground tabular-nums">
        <slot name="value" :item="row.item" :index="row.idx" :formatted="valueFormatter(row.item.value)">
          {{ valueFormatter(row.item.value) }}
        </slot>
      </span>
    </li>
  </ul>
</template>
