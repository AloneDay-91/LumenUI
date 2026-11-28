"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  SearchIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Checkbox } from "@/components/ui/Checkbox"
import { Input } from "@/components/ui/Input"
import { ScrollArea } from "@/components/ui/ScrollArea"
import { cn } from "@/lib/utils"

export type TransferItem = {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export type TransferListProps = Omit<React.ComponentProps<"div">, "defaultValue"> & {
  items: TransferItem[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  titles?: [string, string]
  searchable?: boolean
  searchPlaceholder?: string
  emptyText?: string
  height?: number | string
}

function TransferList({
  items,
  value,
  defaultValue = [],
  onValueChange,
  titles = ["Available", "Selected"],
  searchable = true,
  searchPlaceholder = "Search...",
  emptyText = "No items",
  height = 240,
  className,
  ...props
}: TransferListProps) {
  const [internalSelected, setInternalSelected] = React.useState<string[]>(defaultValue)
  const selectedIds = value ?? internalSelected
  const selectedSet = React.useMemo(() => new Set(selectedIds), [selectedIds])

  const [leftChecked, setLeftChecked] = React.useState<Set<string>>(() => new Set())
  const [rightChecked, setRightChecked] = React.useState<Set<string>>(() => new Set())
  const [leftQuery, setLeftQuery] = React.useState("")
  const [rightQuery, setRightQuery] = React.useState("")

  const updateSelected = React.useCallback(
    (next: string[]) => {
      if (value === undefined) {
        setInternalSelected(next)
      }
      onValueChange?.(next)
    },
    [value, onValueChange]
  )

  const availableItems = React.useMemo(
    () => items.filter((item) => !selectedSet.has(item.id)),
    [items, selectedSet]
  )
  const selectedItems = React.useMemo(
    () => items.filter((item) => selectedSet.has(item.id)),
    [items, selectedSet]
  )

  const filterItems = React.useCallback((list: TransferItem[], query: string) => {
    const q = query.trim().toLowerCase()
    if (!q) return list
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    )
  }, [])

  const visibleAvailable = React.useMemo(
    () => filterItems(availableItems, leftQuery),
    [availableItems, leftQuery, filterItems]
  )
  const visibleSelected = React.useMemo(
    () => filterItems(selectedItems, rightQuery),
    [selectedItems, rightQuery, filterItems]
  )

  const leftCheckedActive = React.useMemo(() => {
    const availEnabled = new Set(
      availableItems.filter((item) => !item.disabled).map((item) => item.id)
    )
    return Array.from(leftChecked).filter((id) => availEnabled.has(id))
  }, [availableItems, leftChecked])

  const rightCheckedActive = React.useMemo(() => {
    const selEnabled = new Set(
      selectedItems.filter((item) => !item.disabled).map((item) => item.id)
    )
    return Array.from(rightChecked).filter((id) => selEnabled.has(id))
  }, [selectedItems, rightChecked])

  const moveRight = () => {
    if (leftCheckedActive.length === 0) return
    const next = [...selectedIds, ...leftCheckedActive]
    updateSelected(next)
    setLeftChecked(new Set())
  }

  const moveLeft = () => {
    if (rightCheckedActive.length === 0) return
    const toRemove = new Set(rightCheckedActive)
    const next = selectedIds.filter((id) => !toRemove.has(id))
    updateSelected(next)
    setRightChecked(new Set())
  }

  const moveAllRight = () => {
    const movable = availableItems
      .filter((item) => !item.disabled)
      .map((item) => item.id)
    if (movable.length === 0) return
    updateSelected([...selectedIds, ...movable])
    setLeftChecked(new Set())
  }

  const moveAllLeft = () => {
    const removable = new Set(
      selectedItems.filter((item) => !item.disabled).map((item) => item.id)
    )
    if (removable.size === 0) return
    updateSelected(selectedIds.filter((id) => !removable.has(id)))
    setRightChecked(new Set())
  }

  const toggleItem = (side: "left" | "right", id: string, checked: boolean) => {
    const setter = side === "left" ? setLeftChecked : setRightChecked
    setter((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleAllVisible = (
    side: "left" | "right",
    visible: TransferItem[],
    checked: boolean
  ) => {
    const setter = side === "left" ? setLeftChecked : setRightChecked
    const enabledIds = visible.filter((item) => !item.disabled).map((item) => item.id)
    setter((prev) => {
      const next = new Set(prev)
      for (const id of enabledIds) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  const canMoveAllRight = availableItems.some((item) => !item.disabled)
  const canMoveAllLeft = selectedItems.some((item) => !item.disabled)

  return (
    <div
      data-slot="transfer-list"
      className={cn(
        "grid w-full grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]",
        className
      )}
      {...props}
    >
      <TransferPanel
        title={titles[0]}
        items={visibleAvailable}
        totalCount={availableItems.length}
        checkedSet={leftChecked}
        checkedCount={leftCheckedActive.length}
        searchable={searchable}
        searchQuery={leftQuery}
        onSearchChange={setLeftQuery}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        height={height}
        onToggleItem={(id, checked) => toggleItem("left", id, checked)}
        onToggleAll={(checked) => toggleAllVisible("left", visibleAvailable, checked)}
      />

      <div
        data-slot="transfer-list-controls"
        className="flex flex-row items-center justify-center gap-1.5 md:flex-col"
      >
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={moveAllRight}
          disabled={!canMoveAllRight}
          aria-label={`Move all to ${titles[1]}`}
          title={`Move all to ${titles[1]}`}
        >
          <ChevronsRightIcon className="rotate-90 md:rotate-0" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={moveRight}
          disabled={leftCheckedActive.length === 0}
          aria-label={`Move selected to ${titles[1]}`}
          title={`Move selected to ${titles[1]}`}
        >
          <ChevronRightIcon className="rotate-90 md:rotate-0" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={moveLeft}
          disabled={rightCheckedActive.length === 0}
          aria-label={`Move selected to ${titles[0]}`}
          title={`Move selected to ${titles[0]}`}
        >
          <ChevronLeftIcon className="rotate-90 md:rotate-0" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={moveAllLeft}
          disabled={!canMoveAllLeft}
          aria-label={`Move all to ${titles[0]}`}
          title={`Move all to ${titles[0]}`}
        >
          <ChevronsLeftIcon className="rotate-90 md:rotate-0" />
        </Button>
      </div>

      <TransferPanel
        title={titles[1]}
        items={visibleSelected}
        totalCount={selectedItems.length}
        checkedSet={rightChecked}
        checkedCount={rightCheckedActive.length}
        searchable={searchable}
        searchQuery={rightQuery}
        onSearchChange={setRightQuery}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        height={height}
        onToggleItem={(id, checked) => toggleItem("right", id, checked)}
        onToggleAll={(checked) => toggleAllVisible("right", visibleSelected, checked)}
      />
    </div>
  )
}

type TransferPanelProps = {
  title: string
  items: TransferItem[]
  totalCount: number
  checkedSet: Set<string>
  checkedCount: number
  searchable: boolean
  searchQuery: string
  onSearchChange: (value: string) => void
  searchPlaceholder: string
  emptyText: string
  height: number | string
  onToggleItem: (id: string, checked: boolean) => void
  onToggleAll: (checked: boolean) => void
}

function TransferPanel({
  title,
  items,
  totalCount,
  checkedSet,
  checkedCount,
  searchable,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  emptyText,
  height,
  onToggleItem,
  onToggleAll,
}: TransferPanelProps) {
  const enabledVisible = items.filter((item) => !item.disabled)
  const visibleCheckedCount = enabledVisible.filter((item) =>
    checkedSet.has(item.id)
  ).length
  const allChecked =
    enabledVisible.length > 0 && visibleCheckedCount === enabledVisible.length
  const indeterminate =
    visibleCheckedCount > 0 && visibleCheckedCount < enabledVisible.length

  return (
    <div
      data-slot="transfer-list-panel"
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium select-none">
          <Checkbox
            checked={allChecked}
            indeterminate={indeterminate}
            disabled={enabledVisible.length === 0}
            onCheckedChange={(checked) => onToggleAll(Boolean(checked))}
            aria-label={`Select all in ${title}`}
          />
          <span className="truncate">{title}</span>
        </label>
        <Badge variant="secondary" className="tabular-nums">
          {checkedCount > 0 ? `${checkedCount}/${totalCount}` : totalCount}
        </Badge>
      </div>

      {searchable ? (
        <div className="relative border-b border-border px-2.5 py-2">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-5 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={`Search ${title}`}
            className="h-7 pl-7"
          />
        </div>
      ) : null}

      <ScrollArea
        style={{ height: typeof height === "number" ? `${height}px` : height }}
        className="w-full"
      >
        {items.length === 0 ? (
          <div className="flex h-full min-h-24 items-center justify-center px-3 py-6 text-xs text-muted-foreground">
            {emptyText}
          </div>
        ) : (
          <ul role="listbox" aria-label={title} className="space-y-0.5 p-1.5">
            {items.map((item) => {
              const checked = checkedSet.has(item.id)
              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={checked}
                  aria-disabled={item.disabled || undefined}
                  data-slot="transfer-list-item"
                >
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-colors select-none hover:bg-muted/60",
                      checked && "bg-muted/80",
                      item.disabled &&
                        "cursor-not-allowed opacity-50 hover:bg-transparent"
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={item.disabled}
                      onCheckedChange={(next) =>
                        onToggleItem(item.id, Boolean(next))
                      }
                      className="mt-0.5 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">
                        {item.label}
                      </span>
                      {item.description ? (
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </ScrollArea>
    </div>
  )
}

export { TransferList }
