import type { ComputedRef, InjectionKey } from "vue"

export type TreeSelectNode = {
  id: string
  label: string
  children?: TreeSelectNode[]
  disabled?: boolean
  /** Optional secondary text rendered to the right of the label. */
  meta?: string
}

export type TreeSelectProps = {
  nodes: TreeSelectNode[]
  multiple?: boolean
  /** Bound with `v-model`; leave unbound for uncontrolled use with `defaultValue`. */
  modelValue?: string | string[] | null
  defaultValue?: string | string[] | null
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  defaultExpandedIds?: string[]
  maxVisible?: number
  searchable?: boolean
  disabled?: boolean
  align?: "start" | "center" | "end"
  ariaLabel?: string
}

export type TreeSelectContext = {
  multiple: ComputedRef<boolean>
  searching: ComputedRef<boolean>
  isExpanded: (id: string) => boolean
  isSelected: (id: string) => boolean
  toggleExpand: (id: string) => void
  selectNode: (node: TreeSelectNode) => void
}

export const TREE_SELECT_CONTEXT: InjectionKey<TreeSelectContext> = Symbol("TreeSelectContext")

export function flattenNodes(nodes: TreeSelectNode[], map = new Map<string, TreeSelectNode>()) {
  for (const node of nodes) {
    map.set(node.id, node)
    if (node.children?.length) {
      flattenNodes(node.children, map)
    }
  }
  return map
}

export function collectBranchIds(nodes: TreeSelectNode[], acc: string[] = []): string[] {
  for (const node of nodes) {
    if (node.children?.length) {
      acc.push(node.id)
      collectBranchIds(node.children, acc)
    }
  }
  return acc
}

export function filterTree(
  nodes: TreeSelectNode[],
  query: string,
  expandedMatches: Set<string>
): TreeSelectNode[] {
  const result: TreeSelectNode[] = []
  for (const node of nodes) {
    const selfMatches =
      node.label.toLowerCase().includes(query) || Boolean(node.meta?.toLowerCase().includes(query))
    const filteredChildren = node.children?.length
      ? filterTree(node.children, query, expandedMatches)
      : []

    if (selfMatches || filteredChildren.length > 0) {
      if (filteredChildren.length > 0) {
        expandedMatches.add(node.id)
      }
      result.push({
        ...node,
        children: filteredChildren.length > 0 ? filteredChildren : node.children,
      })
    }
  }
  return result
}

export function normalizeSelectedIds(
  value: string | string[] | null | undefined,
  multiple: boolean
): string[] {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) return multiple ? value : value.slice(0, 1)
  return [value]
}
