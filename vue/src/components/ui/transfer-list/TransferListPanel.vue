<script setup lang="ts">
import { computed } from "vue"
import { Search } from "@lucide/vue"

import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { TransferItem } from "./types"

// Internal panel (React's TransferPanel is not exported either).
const props = defineProps<{
  title: string
  items: TransferItem[]
  totalCount: number
  checkedSet: Set<string>
  checkedCount: number
  searchable: boolean
  searchPlaceholder: string
  emptyText: string
  height: number | string
}>()

const emit = defineEmits<{
  toggleItem: [id: string, checked: boolean]
  toggleAll: [checked: boolean]
}>()

const searchQuery = defineModel<string>("searchQuery", { required: true })

const enabledVisible = computed(() => props.items.filter((item) => !item.disabled))
const visibleCheckedCount = computed(
  () => enabledVisible.value.filter((item) => props.checkedSet.has(item.id)).length
)
const allChecked = computed(
  () => enabledVisible.value.length > 0 && visibleCheckedCount.value === enabledVisible.value.length
)
const indeterminate = computed(
  () => visibleCheckedCount.value > 0 && visibleCheckedCount.value < enabledVisible.value.length
)
const headerState = computed(() => (indeterminate.value ? "indeterminate" : allChecked.value))

const scrollStyle = computed(() => ({
  height: typeof props.height === "number" ? `${props.height}px` : props.height,
}))

function itemClass(checked: boolean, disabled?: boolean) {
  return cn(
    "flex cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-colors select-none hover:bg-muted/60",
    checked && "bg-muted/80",
    disabled && "cursor-not-allowed opacity-50 hover:bg-transparent"
  )
}
</script>

<template>
  <div
    data-slot="transfer-list-panel"
    class="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground"
  >
    <div class="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
      <label class="flex cursor-pointer items-center gap-2 text-xs font-medium select-none">
        <Checkbox
          :model-value="headerState"
          :disabled="enabledVisible.length === 0"
          :aria-label="`Select all in ${title}`"
          @update:model-value="(checked) => emit('toggleAll', checked === true)"
        />
        <span class="truncate">{{ title }}</span>
      </label>
      <Badge variant="secondary" class="tabular-nums">
        {{ checkedCount > 0 ? `${checkedCount}/${totalCount}` : totalCount }}
      </Badge>
    </div>

    <div v-if="searchable" class="relative border-b border-border px-2.5 py-2">
      <Search
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-5 size-3.5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        v-model="searchQuery"
        :placeholder="searchPlaceholder"
        :aria-label="`Search ${title}`"
        class="h-7 pl-7"
      />
    </div>

    <ScrollArea :style="scrollStyle" class="w-full">
      <div
        v-if="items.length === 0"
        class="flex h-full min-h-24 items-center justify-center px-3 py-6 text-xs text-muted-foreground"
      >
        {{ emptyText }}
      </div>
      <ul v-else role="listbox" :aria-label="title" class="space-y-0.5 p-1.5">
        <li
          v-for="item in items"
          :key="item.id"
          role="option"
          :aria-selected="checkedSet.has(item.id)"
          :aria-disabled="item.disabled || undefined"
          data-slot="transfer-list-item"
        >
          <label :class="itemClass(checkedSet.has(item.id), item.disabled)">
            <Checkbox
              :model-value="checkedSet.has(item.id)"
              :disabled="item.disabled"
              class="mt-0.5 shrink-0"
              @update:model-value="(next) => emit('toggleItem', item.id, next === true)"
            />
            <span class="min-w-0 flex-1">
              <span class="block truncate font-medium text-foreground">{{ item.label }}</span>
              <span
                v-if="item.description"
                class="block truncate text-[11px] text-muted-foreground"
              >
                {{ item.description }}
              </span>
            </span>
          </label>
        </li>
      </ul>
    </ScrollArea>
  </div>
</template>
