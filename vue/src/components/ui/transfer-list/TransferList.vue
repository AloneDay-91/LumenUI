<script setup lang="ts">
import { computed, ref } from "vue"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import TransferListPanel from "./TransferListPanel.vue"
import type { TransferItem, TransferListProps } from "./types"

const props = withDefaults(defineProps<TransferListProps>(), {
  defaultValue: () => [],
  titles: () => ["Available", "Selected"],
  searchable: true,
  searchPlaceholder: "Search...",
  emptyText: "No items",
  height: 240,
})

// Controlled through v-model; falls back to internal state seeded by defaultValue.
const model = defineModel<string[] | undefined>({ default: undefined })
const internalSelected = ref<string[]>([...props.defaultValue])
const selectedIds = computed(() => model.value ?? internalSelected.value)
const selectedSet = computed(() => new Set(selectedIds.value))

const leftChecked = ref<Set<string>>(new Set())
const rightChecked = ref<Set<string>>(new Set())
const leftQuery = ref("")
const rightQuery = ref("")

function updateSelected(next: string[]) {
  internalSelected.value = next
  model.value = next
}

const availableItems = computed(() => props.items.filter((item) => !selectedSet.value.has(item.id)))
const selectedItems = computed(() => props.items.filter((item) => selectedSet.value.has(item.id)))

function filterItems(list: TransferItem[], query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (item) => item.label.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q)
  )
}

const visibleAvailable = computed(() => filterItems(availableItems.value, leftQuery.value))
const visibleSelected = computed(() => filterItems(selectedItems.value, rightQuery.value))

const leftCheckedActive = computed(() => {
  const enabled = new Set(availableItems.value.filter((i) => !i.disabled).map((i) => i.id))
  return Array.from(leftChecked.value).filter((id) => enabled.has(id))
})
const rightCheckedActive = computed(() => {
  const enabled = new Set(selectedItems.value.filter((i) => !i.disabled).map((i) => i.id))
  return Array.from(rightChecked.value).filter((id) => enabled.has(id))
})

function moveRight() {
  if (leftCheckedActive.value.length === 0) return
  updateSelected([...selectedIds.value, ...leftCheckedActive.value])
  leftChecked.value = new Set()
}

function moveLeft() {
  if (rightCheckedActive.value.length === 0) return
  const toRemove = new Set(rightCheckedActive.value)
  updateSelected(selectedIds.value.filter((id) => !toRemove.has(id)))
  rightChecked.value = new Set()
}

function moveAllRight() {
  const movable = availableItems.value.filter((i) => !i.disabled).map((i) => i.id)
  if (movable.length === 0) return
  updateSelected([...selectedIds.value, ...movable])
  leftChecked.value = new Set()
}

function moveAllLeft() {
  const removable = new Set(selectedItems.value.filter((i) => !i.disabled).map((i) => i.id))
  if (removable.size === 0) return
  updateSelected(selectedIds.value.filter((id) => !removable.has(id)))
  rightChecked.value = new Set()
}

function toggleItem(side: "left" | "right", id: string, checked: boolean) {
  const target = side === "left" ? leftChecked : rightChecked
  const next = new Set(target.value)
  if (checked) next.add(id)
  else next.delete(id)
  target.value = next
}

function toggleAllVisible(side: "left" | "right", visible: TransferItem[], checked: boolean) {
  const target = side === "left" ? leftChecked : rightChecked
  const next = new Set(target.value)
  for (const item of visible) {
    if (item.disabled) continue
    if (checked) next.add(item.id)
    else next.delete(item.id)
  }
  target.value = next
}

const canMoveAllRight = computed(() => availableItems.value.some((i) => !i.disabled))
const canMoveAllLeft = computed(() => selectedItems.value.some((i) => !i.disabled))
</script>

<template>
  <div
    data-slot="transfer-list"
    :class="
      cn(
        'grid w-full grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]',
        props.class,
      )
    "
  >
    <TransferListPanel
      v-model:search-query="leftQuery"
      :title="titles[0]"
      :items="visibleAvailable"
      :total-count="availableItems.length"
      :checked-set="leftChecked"
      :checked-count="leftCheckedActive.length"
      :searchable="searchable"
      :search-placeholder="searchPlaceholder"
      :empty-text="emptyText"
      :height="height"
      @toggle-item="(id, checked) => toggleItem('left', id, checked)"
      @toggle-all="(checked) => toggleAllVisible('left', visibleAvailable, checked)"
    />

    <div
      data-slot="transfer-list-controls"
      class="flex flex-row items-center justify-center gap-1.5 md:flex-col"
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        :disabled="!canMoveAllRight"
        :aria-label="`Move all to ${titles[1]}`"
        :title="`Move all to ${titles[1]}`"
        @click="moveAllRight"
      >
        <ChevronsRight class="rotate-90 md:rotate-0" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        :disabled="leftCheckedActive.length === 0"
        :aria-label="`Move selected to ${titles[1]}`"
        :title="`Move selected to ${titles[1]}`"
        @click="moveRight"
      >
        <ChevronRight class="rotate-90 md:rotate-0" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        :disabled="rightCheckedActive.length === 0"
        :aria-label="`Move selected to ${titles[0]}`"
        :title="`Move selected to ${titles[0]}`"
        @click="moveLeft"
      >
        <ChevronLeft class="rotate-90 md:rotate-0" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        :disabled="!canMoveAllLeft"
        :aria-label="`Move all to ${titles[0]}`"
        :title="`Move all to ${titles[0]}`"
        @click="moveAllLeft"
      >
        <ChevronsLeft class="rotate-90 md:rotate-0" />
      </Button>
    </div>

    <TransferListPanel
      v-model:search-query="rightQuery"
      :title="titles[1]"
      :items="visibleSelected"
      :total-count="selectedItems.length"
      :checked-set="rightChecked"
      :checked-count="rightCheckedActive.length"
      :searchable="searchable"
      :search-placeholder="searchPlaceholder"
      :empty-text="emptyText"
      :height="height"
      @toggle-item="(id, checked) => toggleItem('right', id, checked)"
      @toggle-all="(checked) => toggleAllVisible('right', visibleSelected, checked)"
    />
  </div>
</template>
