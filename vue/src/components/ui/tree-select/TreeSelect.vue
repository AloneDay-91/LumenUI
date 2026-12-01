<script setup lang="ts">
import { computed, provide, ref, useId, type HTMLAttributes, type Ref } from "vue"
import { useVModel } from "@vueuse/core"
import { ChevronDown, Search, X } from "@lucide/vue"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import TreeSelectBranch from "./TreeSelectBranch.vue"
import {
  TREE_SELECT_CONTEXT,
  collectBranchIds,
  filterTree,
  flattenNodes,
  normalizeSelectedIds,
  type TreeSelectNode,
  type TreeSelectProps,
} from "./types"

const props = withDefaults(defineProps<TreeSelectProps & { class?: HTMLAttributes["class"] }>(), {
  multiple: false,
  modelValue: undefined,
  defaultValue: null,
  placeholder: "Select item...",
  searchPlaceholder: "Search tree...",
  emptyText: "No matching items.",
  defaultExpandedIds: undefined,
  maxVisible: 3,
  searchable: true,
  disabled: false,
  align: "start",
  ariaLabel: undefined,
})

const emits = defineEmits<{
  "update:modelValue": [value: string | string[] | null]
}>()

const currentValue = useVModel(props, "modelValue", emits, {
  passive: true,
  defaultValue: props.defaultValue ?? (props.multiple ? [] : null),
}) as Ref<string | string[] | null | undefined>

const selectedIds = computed(() => normalizeSelectedIds(currentValue.value, props.multiple))
const selectedSet = computed(() => new Set(selectedIds.value))

const open = ref(false)
const query = ref("")
const expandedIds = ref<Set<string>>(
  props.defaultExpandedIds
    ? new Set(props.defaultExpandedIds)
    : new Set(props.nodes.filter((n) => n.children?.length).map((n) => n.id))
)

const nodeMap = computed(() => flattenNodes(props.nodes))
const allBranchIds = computed(() => collectBranchIds(props.nodes))

const filtered = computed(() => {
  const trimmed = query.value.trim().toLowerCase()
  if (!trimmed) return { visibleNodes: props.nodes, searchExpanded: new Set<string>() }
  const expanded = new Set<string>()
  return { visibleNodes: filterTree(props.nodes, trimmed, expanded), searchExpanded: expanded }
})

function updateSelection(nextIds: string[]) {
  currentValue.value = props.multiple ? nextIds : (nextIds[0] ?? null)
}

function toggleExpand(id: string) {
  const next = new Set(expandedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expandedIds.value = next
}

function selectNode(node: TreeSelectNode) {
  if (node.disabled) return
  if (props.multiple) {
    if (selectedSet.value.has(node.id)) {
      updateSelection(selectedIds.value.filter((id) => id !== node.id))
    } else {
      updateSelection([...selectedIds.value, node.id])
    }
  } else {
    updateSelection([node.id])
    setOpen(false)
  }
}

function removeChip(id: string) {
  updateSelection(selectedIds.value.filter((item) => item !== id))
}

function clear() {
  updateSelection([])
}

function setOpen(next: boolean) {
  if (props.disabled) return
  open.value = next
  if (!next) query.value = ""
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (e.target !== e.currentTarget) return
  if (!props.disabled && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
    e.preventDefault()
    setOpen(true)
  }
}

provide(TREE_SELECT_CONTEXT, {
  multiple: computed(() => props.multiple),
  searching: computed(() => Boolean(query.value.trim())),
  isExpanded: (id) =>
    query.value.trim() ? filtered.value.searchExpanded.has(id) : expandedIds.value.has(id),
  isSelected: (id) => selectedSet.value.has(id),
  toggleExpand,
  selectNode,
})

const selectedNodes = computed(() =>
  selectedIds.value
    .map((id) => nodeMap.value.get(id))
    .filter((node): node is TreeSelectNode => Boolean(node))
)

const treeId = useId()
const visibleChips = computed(() => selectedNodes.value.slice(0, props.maxVisible))
const overflowCount = computed(() => Math.max(0, selectedNodes.value.length - props.maxVisible))

const triggerClassName =
  "flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-border bg-transparent px-2.5 py-1 text-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-disabled:pointer-events-none aria-disabled:opacity-50"
</script>

<template>
  <div data-slot="tree-select" :class="cn('w-full max-w-sm', props.class)">
    <Popover :open="open" @update:open="setOpen">
      <PopoverTrigger as-child>
        <div
          data-slot="tree-select-trigger"
          role="combobox"
          :aria-expanded="open"
          :aria-controls="treeId"
          aria-haspopup="tree"
          :aria-disabled="disabled || undefined"
          :aria-label="ariaLabel ?? placeholder"
          :tabindex="disabled ? -1 : 0"
          :class="triggerClassName"
          @keydown="onTriggerKeydown"
        >
          <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            <span v-if="selectedNodes.length === 0" class="px-0.5 text-muted-foreground">{{ placeholder }}</span>
            <template v-else-if="multiple">
              <Badge v-for="node in visibleChips" :key="node.id" variant="secondary" class="gap-1 pr-1 pl-2">
                <span class="max-w-28 truncate">{{ node.label }}</span>
                <button
                  v-if="!disabled"
                  type="button"
                  :aria-label="`Remove ${node.label}`"
                  class="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                  @pointerdown.stop
                  @mousedown.stop
                  @click.stop="removeChip(node.id)"
                >
                  <X class="size-2.5" />
                </button>
              </Badge>
              <Badge v-if="overflowCount > 0" variant="outline" class="tabular-nums">+{{ overflowCount }}</Badge>
            </template>
            <span v-else class="truncate px-0.5 font-medium text-foreground">{{ selectedNodes[0]?.label }}</span>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <button
              v-if="selectedNodes.length > 0 && !disabled"
              type="button"
              aria-label="Clear selection"
              class="inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              @pointerdown.stop
              @mousedown.stop
              @click.stop="clear"
            >
              <X class="size-3" />
            </button>
            <ChevronDown
              :class="cn('size-4 text-muted-foreground transition-transform duration-150', open && 'rotate-180')"
            />
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent
        :align="align"
        data-slot="tree-select-content"
        class="w-(--reka-popper-anchor-width) min-w-64 overflow-hidden p-0"
      >
        <div v-if="searchable" class="border-b border-border p-1.5">
          <InputGroup class="h-7">
            <InputGroupAddon align="start">
              <Search class="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput v-model="query" type="text" :placeholder="searchPlaceholder" />
            <InputGroupAddon v-if="query" align="end" class="pe-1">
              <Button type="button" variant="ghost" size="icon-xs" aria-label="Clear search" @click="query = ''">
                <X />
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div
          :id="treeId"
          role="tree"
          :aria-multiselectable="multiple || undefined"
          class="max-h-60 scroll-fade overflow-y-auto p-1.5"
        >
          <p v-if="filtered.visibleNodes.length === 0" class="py-6 text-center text-xs text-muted-foreground">
            {{ emptyText }}
          </p>
          <TreeSelectBranch v-else :items="filtered.visibleNodes" />
        </div>

        <Separator />
        <div class="flex items-center justify-between gap-2 px-2.5 py-2">
          <div class="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              :disabled="allBranchIds.length === 0"
              @click="expandedIds = new Set(allBranchIds)"
            >
              Expand all
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              :disabled="expandedIds.size === 0"
              @click="expandedIds = new Set()"
            >
              Collapse
            </Button>
          </div>
          <Button v-if="selectedNodes.length > 0" type="button" variant="ghost" size="xs" @click="clear">
            Clear
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
