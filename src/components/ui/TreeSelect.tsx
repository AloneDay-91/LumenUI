"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, SearchIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/InputGroup"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover"
import { Separator } from "@/components/ui/Separator"
import { cn } from "@/lib/utils"

type TreeSelectNode = {
  id: string
  label: string
  children?: TreeSelectNode[]
  disabled?: boolean
  /** Optional secondary text rendered to the right of the label. */
  meta?: string
}

type TreeSelectProps = {
  nodes: TreeSelectNode[]
  multiple?: boolean
  value?: string | string[] | null
  defaultValue?: string | string[] | null
  onValueChange?: (value: string | string[] | null) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  defaultExpandedIds?: string[]
  maxVisible?: number
  searchable?: boolean
  disabled?: boolean
  align?: "start" | "center" | "end"
  className?: string
  "aria-label"?: string
}

function flattenNodes(nodes: TreeSelectNode[], map = new Map<string, TreeSelectNode>()) {
  for (const node of nodes) {
    map.set(node.id, node)
    if (node.children?.length) {
      flattenNodes(node.children, map)
    }
  }
  return map
}

function collectBranchIds(nodes: TreeSelectNode[], acc: string[] = []): string[] {
  for (const node of nodes) {
    if (node.children?.length) {
      acc.push(node.id)
      collectBranchIds(node.children, acc)
    }
  }
  return acc
}

function filterTree(
  nodes: TreeSelectNode[],
  query: string,
  expandedMatches: Set<string>
): TreeSelectNode[] {
  const result: TreeSelectNode[] = []
  for (const node of nodes) {
    const selfMatches =
      node.label.toLowerCase().includes(query) ||
      Boolean(node.meta?.toLowerCase().includes(query))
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

function normalizeSelectedIds(
  value: string | string[] | null | undefined,
  multiple: boolean
): string[] {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) return multiple ? value : value.slice(0, 1)
  return [value]
}

/**
 * Hierarchical tree selector with collapsible branches, ancestor-preserving search,
 * and single or multiple selection modes.
 */
function TreeSelect({
  nodes,
  multiple = false,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "Select item...",
  searchPlaceholder = "Search tree...",
  emptyText = "No matching items.",
  defaultExpandedIds,
  maxVisible = 3,
  searchable = true,
  disabled = false,
  align = "start",
  className,
  "aria-label": ariaLabel,
}: TreeSelectProps) {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<string | string[] | null>(
    defaultValue ?? (multiple ? [] : null)
  )
  const currentValue = isControlled ? value : internalValue
  const selectedIds = React.useMemo(
    () => normalizeSelectedIds(currentValue, multiple),
    [currentValue, multiple]
  )
  const selectedSet = React.useMemo(() => new Set(selectedIds), [selectedIds])

  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(() => {
    if (defaultExpandedIds) return new Set(defaultExpandedIds)
    return new Set(nodes.filter((n) => n.children?.length).map((n) => n.id))
  })

  const nodeMap = React.useMemo(() => flattenNodes(nodes), [nodes])
  const allBranchIds = React.useMemo(() => collectBranchIds(nodes), [nodes])

  const { visibleNodes, searchExpanded } = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) {
      return { visibleNodes: nodes, searchExpanded: new Set<string>() }
    }
    const expanded = new Set<string>()
    return {
      visibleNodes: filterTree(nodes, trimmed, expanded),
      searchExpanded: expanded,
    }
  }, [nodes, query])

  const updateSelection = React.useCallback(
    (nextIds: string[]) => {
      const nextVal: string | string[] | null = multiple
        ? nextIds
        : (nextIds[0] ?? null)
      if (!isControlled) {
        setInternalValue(nextVal)
      }
      onValueChange?.(nextVal)
    },
    [isControlled, multiple, onValueChange]
  )

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleSelectNode = (node: TreeSelectNode) => {
    if (node.disabled) return
    if (multiple) {
      if (selectedSet.has(node.id)) {
        updateSelection(selectedIds.filter((id) => id !== node.id))
      } else {
        updateSelection([...selectedIds, node.id])
      }
    } else {
      updateSelection([node.id])
      setOpen(false)
    }
  }

  const handleRemoveChip = (id: string, event: React.MouseEvent) => {
    event.stopPropagation()
    updateSelection(selectedIds.filter((item) => item !== id))
  }

  const handleClear = (event?: React.MouseEvent) => {
    event?.stopPropagation()
    updateSelection([])
  }

  const selectedNodes = React.useMemo(
    () =>
      selectedIds
        .map((id) => nodeMap.get(id))
        .filter((node): node is TreeSelectNode => Boolean(node)),
    [selectedIds, nodeMap]
  )

  const renderTree = (items: TreeSelectNode[], depth = 0): React.ReactNode => {
    return items.map((node) => {
      const hasChildren = Boolean(node.children?.length)
      const isExpanded = query.trim()
        ? searchExpanded.has(node.id)
        : expandedIds.has(node.id)
      const isSelected = selectedSet.has(node.id)

      return (
        <div key={node.id} role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined} aria-selected={isSelected}>
          <div
            data-slot="tree-select-node"
            data-selected={isSelected ? "" : undefined}
            className={cn(
              "flex min-h-7 items-center gap-1 rounded-xl pr-2 text-xs transition-colors",
              !node.disabled && "hover:bg-accent hover:text-accent-foreground",
              isSelected && !multiple && "bg-accent/70 font-medium text-accent-foreground",
              node.disabled && "opacity-50"
            )}
            style={{ paddingLeft: `${depth * 14 + 6}px` }}
          >
            {hasChildren ? (
              <button
                type="button"
                aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
                onClick={(e) => {
                  e.stopPropagation()
                  toggleExpand(node.id)
                }}
                className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
              >
                <ChevronRightIcon
                  className={cn(
                    "size-3.5 transition-transform duration-150",
                    isExpanded && "rotate-90"
                  )}
                />
              </button>
            ) : (
              <span className="inline-block size-5 shrink-0" aria-hidden />
            )}

            <button
              type="button"
              disabled={node.disabled}
              onClick={() => handleSelectNode(node)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-1 text-left outline-none disabled:cursor-not-allowed"
            >
              {multiple ? (
                <span
                  aria-hidden
                  className={cn(
                    "flex size-3.5 shrink-0 items-center justify-center rounded border transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background"
                  )}
                >
                  {isSelected ? <CheckIcon className="size-2.5" /> : null}
                </span>
              ) : null}
              <span className="truncate">{node.label}</span>
              {node.meta ? (
                <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                  {node.meta}
                </span>
              ) : null}
              {!multiple && isSelected ? (
                <CheckIcon className="ml-auto size-3.5 shrink-0 text-primary" />
              ) : null}
            </button>
          </div>

          {hasChildren && isExpanded ? (
            <div role="group">{renderTree(node.children!, depth + 1)}</div>
          ) : null}
        </div>
      )
    })
  }

  const treeId = React.useId()
  const visibleChips = selectedNodes.slice(0, maxVisible)
  const overflowCount = Math.max(0, selectedNodes.length - maxVisible)

  return (
    <div data-slot="tree-select" className={cn("w-full max-w-sm", className)}>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          if (disabled) return
          setOpen(nextOpen)
          if (!nextOpen) setQuery("")
        }}
      >
        <PopoverTrigger
          disabled={disabled}
          nativeButton={false}
          render={
            <div
              role="combobox"
              aria-expanded={open}
              aria-controls={treeId}
              aria-haspopup="tree"
              aria-disabled={disabled || undefined}
              aria-label={ariaLabel ?? placeholder}
              tabIndex={disabled ? -1 : 0}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return
                if (!disabled && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
                  e.preventDefault()
                  setOpen(true)
                }
              }}
            />
          }
          data-slot="tree-select-trigger"
          className="flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-border bg-transparent px-2.5 py-1 text-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-disabled:pointer-events-none aria-disabled:opacity-50"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {selectedNodes.length === 0 ? (
              <span className="px-0.5 text-muted-foreground">{placeholder}</span>
            ) : multiple ? (
              <>
                {visibleChips.map((node) => (
                  <Badge key={node.id} variant="secondary" className="gap-1 pr-1 pl-2">
                    <span className="max-w-28 truncate">{node.label}</span>
                    {!disabled ? (
                      <button
                        type="button"
                        aria-label={`Remove ${node.label}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => handleRemoveChip(node.id, e)}
                        className="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                      >
                        <XIcon className="size-2.5" />
                      </button>
                    ) : null}
                  </Badge>
                ))}
                {overflowCount > 0 ? (
                  <Badge variant="outline" className="tabular-nums">
                    +{overflowCount}
                  </Badge>
                ) : null}
              </>
            ) : (
              <span className="truncate px-0.5 font-medium text-foreground">
                {selectedNodes[0].label}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {selectedNodes.length > 0 && !disabled ? (
              <button
                type="button"
                aria-label="Clear selection"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={handleClear}
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <XIcon className="size-3" />
              </button>
            ) : null}
            <ChevronDownIcon
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-150",
                open && "rotate-180"
              )}
            />
          </div>
        </PopoverTrigger>

        <PopoverContent
          align={align}
          data-slot="tree-select-content"
          className="w-(--anchor-width) min-w-64 overflow-hidden p-0"
        >
          {searchable ? (
            <div className="border-b border-border p-1.5">
              <InputGroup className="h-7">
                <InputGroupAddon align="start">
                  <SearchIcon className="size-3.5" />
                </InputGroupAddon>
                <InputGroupInput
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                />
                {query ? (
                  <InputGroupAddon align="end" className="pe-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                    >
                      <XIcon />
                    </Button>
                  </InputGroupAddon>
                ) : null}
              </InputGroup>
            </div>
          ) : null}

          <div
            id={treeId}
            role="tree"
            aria-multiselectable={multiple || undefined}
            className="max-h-60 scroll-fade overflow-y-auto p-1.5"
          >
            {visibleNodes.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                {emptyText}
              </p>
            ) : (
              renderTree(visibleNodes)
            )}
          </div>

          <Separator />
          <div className="flex items-center justify-between gap-2 px-2.5 py-2">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setExpandedIds(new Set(allBranchIds))}
                disabled={allBranchIds.length === 0}
              >
                Expand all
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setExpandedIds(new Set())}
                disabled={expandedIds.size === 0}
              >
                Collapse
              </Button>
            </div>
            {selectedNodes.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => handleClear()}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export { TreeSelect }
export type { TreeSelectNode, TreeSelectProps }
