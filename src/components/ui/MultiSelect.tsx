"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react"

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

type MultiSelectOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

type MultiSelectProps = {
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  /** Maximum number of selected chips shown before collapsing into a +N badge. */
  maxVisible?: number
  searchable?: boolean
  disabled?: boolean
  align?: "start" | "center" | "end"
  className?: string
  "aria-label"?: string
}

/**
 * Multi-value dropdown selector with removable badge chips, search filtering,
 * select-all/clear actions, and keyboard navigation.
 */
function MultiSelect({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "Select options...",
  searchPlaceholder = "Search options...",
  emptyText = "No matching options.",
  maxVisible = 3,
  searchable = true,
  disabled = false,
  align = "start",
  className,
  "aria-label": ariaLabel,
}: MultiSelectProps) {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<string[]>(defaultValue)
  const selected = isControlled ? value : internalValue

  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [highlightedIndex, setHighlightedIndex] = React.useState(0)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const updateSelected = React.useCallback(
    (next: string[]) => {
      if (!isControlled) {
        setInternalValue(next)
      }
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  const selectedSet = React.useMemo(() => new Set(selected), [selected])

  const selectedOptions = React.useMemo(() => {
    const byValue = new Map(options.map((opt) => [opt.value, opt]))
    return selected
      .map((val) => byValue.get(val))
      .filter((opt): opt is MultiSelectOption => Boolean(opt))
  }, [options, selected])

  const filteredOptions = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return options
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(trimmed) ||
        opt.description?.toLowerCase().includes(trimmed)
    )
  }, [options, query])

  const listboxId = React.useId()

  React.useEffect(() => {
    if (open && searchable) {
      const frame = window.requestAnimationFrame(() => {
        searchInputRef.current?.focus()
      })
      return () => window.cancelAnimationFrame(frame)
    }
  }, [open, searchable])

  const toggleOption = React.useCallback(
    (optValue: string) => {
      if (selectedSet.has(optValue)) {
        updateSelected(selected.filter((v) => v !== optValue))
      } else {
        updateSelected([...selected, optValue])
      }
    },
    [selected, selectedSet, updateSelected]
  )

  const handleRemoveChip = (optValue: string, event: React.MouseEvent) => {
    event.stopPropagation()
    updateSelected(selected.filter((v) => v !== optValue))
  }

  const handleSelectAll = () => {
    const enabledFiltered = filteredOptions
      .filter((opt) => !opt.disabled)
      .map((opt) => opt.value)
    const merged = Array.from(new Set([...selected, ...enabledFiltered]))
    updateSelected(merged)
  }

  const handleClear = (event?: React.MouseEvent) => {
    event?.stopPropagation()
    updateSelected([])
  }

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.target !== event.currentTarget) return
    if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
      event.preventDefault()
      setOpen(true)
    } else if (event.key === "Backspace" && selected.length > 0 && !open) {
      event.preventDefault()
      updateSelected(selected.slice(0, -1))
    }
  }

  const handleListKeyDown = (event: React.KeyboardEvent) => {
    if (filteredOptions.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setHighlightedIndex((i) => (i + 1) % filteredOptions.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setHighlightedIndex((i) => (i - 1 + filteredOptions.length) % filteredOptions.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      const target = filteredOptions[highlightedIndex]
      if (target && !target.disabled) {
        toggleOption(target.value)
      }
    } else if (event.key === "Escape") {
      event.preventDefault()
      setOpen(false)
    }
  }

  const visibleChips = selectedOptions.slice(0, maxVisible)
  const overflowCount = Math.max(0, selectedOptions.length - maxVisible)

  return (
    <div data-slot="multi-select" className={cn("w-full max-w-sm", className)}>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          if (disabled) return
          setOpen(nextOpen)
          setHighlightedIndex(0)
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
              aria-controls={listboxId}
              aria-haspopup="listbox"
              aria-disabled={disabled || undefined}
              aria-label={ariaLabel ?? placeholder}
              tabIndex={disabled ? -1 : 0}
              onKeyDown={handleTriggerKeyDown}
            />
          }
          data-slot="multi-select-trigger"
          className={cn(
            "flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-border bg-transparent px-2.5 py-1 text-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          )}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {selectedOptions.length === 0 ? (
              <span className="px-0.5 text-muted-foreground">{placeholder}</span>
            ) : (
              <>
                {visibleChips.map((opt) => (
                  <Badge
                    key={opt.value}
                    variant="secondary"
                    className="gap-1 pr-1 pl-2"
                  >
                    <span className="max-w-28 truncate">{opt.label}</span>
                    {!disabled ? (
                      <button
                        type="button"
                        aria-label={`Remove ${opt.label}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => handleRemoveChip(opt.value, e)}
                        className="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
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
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {selected.length > 0 && !disabled ? (
              <button
                type="button"
                aria-label="Clear selection"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={handleClear}
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
          data-slot="multi-select-content"
          className="w-(--anchor-width) min-w-64 overflow-hidden p-0"
          onKeyDown={handleListKeyDown}
        >
          {searchable ? (
            <div className="border-b border-border p-1.5">
              <InputGroup className="h-7">
                <InputGroupAddon align="start">
                  <SearchIcon className="size-3.5" />
                </InputGroupAddon>
                <InputGroupInput
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setHighlightedIndex(0)
                  }}
                  placeholder={searchPlaceholder}
                />
                {query ? (
                  <InputGroupAddon align="end" className="pe-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => {
                        setQuery("")
                        setHighlightedIndex(0)
                      }}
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
            id={listboxId}
            role="listbox"
            aria-multiselectable="true"
            className="max-h-56 scroll-fade overflow-y-auto p-1"
          >
            {filteredOptions.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                {emptyText}
              </p>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = selectedSet.has(opt.value)
                const isHighlighted = index === highlightedIndex

                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    data-slot="multi-select-item"
                    data-highlighted={isHighlighted ? "" : undefined}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => toggleOption(opt.value)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-left text-xs transition-colors outline-none disabled:pointer-events-none disabled:opacity-50",
                      isHighlighted && "bg-accent text-accent-foreground"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-md border transition-colors",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background"
                      )}
                    >
                      {isSelected ? <CheckIcon className="size-3" /> : null}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">{opt.label}</span>
                      {opt.description ? (
                        <span className="truncate text-[11px] text-muted-foreground">
                          {opt.description}
                        </span>
                      ) : null}
                    </span>
                  </button>
                )
              })
            )}
          </div>

          <Separator />
          <div className="flex items-center justify-between gap-2 px-2.5 py-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleSelectAll}
              disabled={filteredOptions.every((opt) => opt.disabled)}
            >
              Select all
            </Button>
            <div className="flex items-center gap-1">
              {selected.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleClear()}
                >
                  Clear
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export { MultiSelect }
export type { MultiSelectOption, MultiSelectProps }
