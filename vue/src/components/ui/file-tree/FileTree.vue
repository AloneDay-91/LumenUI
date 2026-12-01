<script setup lang="ts">
import { computed, h, type FunctionalComponent, type HTMLAttributes } from "vue"
import { File, Folder } from "@lucide/vue"

import { TreeView, type TreeItem } from "@/components/ui/tree-view"
import { cn } from "@/lib/utils"
import type { FileChange, FileNode } from "."

/**
 * The files an agent changed, as a folder tree on Tree View, with A / M / D
 * marks in the hues. Every folder starts open; the full path is the item id.
 */
const props = withDefaults(
  defineProps<{
    files: FileNode[]
    ariaLabel?: string
    class?: HTMLAttributes["class"]
  }>(),
  { ariaLabel: "Changed files" },
)

const emit = defineEmits<{
  /** Fires with the path of the picked file (not on folders). */
  select: [path: string]
}>()

const changeMark: Record<FileChange, { letter: string; className: string; label: string }> = {
  added: { letter: "A", className: "text-jade-ink", label: "added" },
  modified: { letter: "M", className: "text-orange-ink", label: "modified" },
  deleted: { letter: "D", className: "text-crimson-ink", label: "deleted" },
}

/**
 * Tree View labels are plain text, so the icon slot carries the change: the
 * icon plus a mark pinned to the row's end, and a data-change hook the root
 * classes use to style the label (mono, struck through when deleted).
 */
function iconFor(isFolder: boolean, change?: FileChange): FunctionalComponent {
  const Icon = isFolder ? Folder : File
  const mark = change ? changeMark[change] : null
  return () => [
    h(Icon),
    mark
      ? h(
          "span",
          {
            "data-change": change,
            class: cn("absolute end-2 top-1/2 -translate-y-1/2 font-mono text-[10px] font-medium", mark.className),
          },
          mark.letter,
        )
      : null,
  ]
}

function toItems(nodes: FileNode[], parent = ""): TreeItem[] {
  return nodes.map((node) => {
    const path = parent ? `${parent}/${node.name}` : node.name
    const isFolder = Boolean(node.children)
    return {
      id: path,
      textValue: node.name,
      // Tree View labels are plain text: the A / M / D mark is visual only.
      label: node.name,
      icon: iconFor(isFolder, node.change),
      children: node.children ? toItems(node.children, path) : undefined,
    }
  })
}

function allFolders(nodes: FileNode[], parent = ""): string[] {
  return nodes.flatMap((node) => {
    const path = parent ? `${parent}/${node.name}` : node.name
    return node.children ? [path, ...allFolders(node.children, path)] : []
  })
}

const items = computed(() => toItems(props.files))
const folders = computed(() => allFolders(props.files))

const rootClass = cn(
  "[&_[data-slot=tree-view-row]>span:last-child]:flex-1",
  "[&_[data-slot=tree-view-row]]:relative [&_[data-slot=tree-view-row]>span:last-child]:font-mono",
  "[&_[data-slot=tree-view-row]:has([data-change])]:pe-6",
  "[&_[data-slot=tree-view-row]:has([data-change=deleted])>span:last-child]:line-through",
  "[&_[data-slot=tree-view-row]:has([data-change=deleted])>span:last-child]:opacity-60",
)

function onSelect(id: string, item: TreeItem) {
  if (!item.children) emit("select", id)
}
</script>

<template>
  <TreeView
    data-slot="file-tree"
    :aria-label="ariaLabel"
    :items="items"
    :default-expanded="folders"
    :class="cn(rootClass, props.class)"
    @select="onSelect"
  />
</template>
