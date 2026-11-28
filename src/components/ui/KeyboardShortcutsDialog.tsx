"use client"

import * as React from "react"
import { KeyboardIcon, SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog"
import { Input } from "@/components/ui/Input"
import { Kbd, KbdGroup } from "@/components/ui/Kbd"
import { Separator } from "@/components/ui/Separator"
import { cn } from "@/lib/utils"

export interface ShortcutEntry {
  id?: string
  label: string
  description?: string
  /** Keys in the shortcut combination or sequence (e.g. `["⌘", "K"]`). */
  keys: string[]
  /** Optional separator rendered between keys (e.g. `"then"`). */
  separator?: string
  /** Extra search terms matched by the filter input. */
  keywords?: string[]
}

export interface ShortcutGroup {
  title: string
  shortcuts: ShortcutEntry[]
}

export interface KeyboardShortcutsDialogProps {
  /** Grouped keyboard shortcuts to display. */
  groups: ShortcutGroup[]
  /** Controlled open state. */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Modal title. */
  title?: string
  /** Optional modal description. */
  description?: string
  /** Search input placeholder. */
  searchPlaceholder?: string
  /** Listen globally for `?` to toggle the dialog. Defaults to true. */
  enableHotkey?: boolean
  /** Optional trigger element rendered inside `DialogTrigger`. */
  trigger?: React.ReactElement
  /** Extra className applied to `DialogContent`. */
  className?: string
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true
  if (target.isContentEditable) return true
  return Boolean(target.closest("[contenteditable='true']"))
}

function KeyboardShortcutsDialog({
  groups,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  title = "Keyboard shortcuts",
  description = "Navigate faster with keyboard commands.",
  searchPlaceholder = "Search shortcuts…",
  enableHotkey = true,
  trigger,
  className,
}: KeyboardShortcutsDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? uncontrolledOpen

  const [query, setQuery] = React.useState("")

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
      if (!next) {
        setQuery("")
      }
    },
    [controlledOpen, onOpenChange]
  )

  React.useEffect(() => {
    if (!enableHotkey) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "?") return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isEditableElement(event.target)) return

      event.preventDefault()
      setOpen(!open)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enableHotkey, open, setOpen])

  const filteredGroups = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return groups

    return groups
      .map((group) => {
        const groupMatches = group.title.toLowerCase().includes(q)
        const shortcuts = groupMatches
          ? group.shortcuts
          : group.shortcuts.filter((shortcut) => {
              const haystack = [
                shortcut.label,
                shortcut.description ?? "",
                shortcut.keys.join(" "),
                ...(shortcut.keywords ?? []),
              ]
                .join(" ")
                .toLowerCase()
              return haystack.includes(q)
            })
        return { ...group, shortcuts }
      })
      .filter((group) => group.shortcuts.length > 0)
  }, [groups, query])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        data-slot="keyboard-shortcuts-dialog"
        className={cn("gap-3 sm:max-w-lg", className)}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyboardIcon
              aria-hidden
              className="size-4 text-muted-foreground"
            />
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>

        <div
          data-slot="keyboard-shortcuts-search"
          className="relative flex items-center"
        >
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="pr-8 pl-8"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Clear search"
              className="absolute right-1.5 text-muted-foreground"
              onClick={() => setQuery("")}
            >
              <XIcon />
            </Button>
          ) : null}
        </div>

        <div
          data-slot="keyboard-shortcuts-list"
          className="flex max-h-[55vh] flex-col gap-4 overflow-y-auto pr-1"
        >
          {filteredGroups.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No shortcuts match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredGroups.map((group, groupIndex) => (
              <div
                key={group.title}
                data-slot="keyboard-shortcuts-group"
                className="flex flex-col gap-2"
              >
                {groupIndex > 0 ? <Separator className="mb-1" /> : null}
                <h3 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-1">
                  {group.shortcuts.map((shortcut, index) => (
                    <li
                      key={shortcut.id ?? `${group.title}-${shortcut.label}-${index}`}
                      data-slot="keyboard-shortcut-row"
                      className="flex items-center justify-between gap-4 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted/60"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="text-xs font-medium text-foreground">
                          {shortcut.label}
                        </span>
                        {shortcut.description ? (
                          <span className="text-[11px] text-muted-foreground">
                            {shortcut.description}
                          </span>
                        ) : null}
                      </div>
                      <KbdGroup size="sm" className="shrink-0">
                        {shortcut.keys.map((key, keyIndex) => (
                          <React.Fragment key={`${key}-${keyIndex}`}>
                            {keyIndex > 0 && shortcut.separator ? (
                              <span className="text-[10px] text-muted-foreground">
                                {shortcut.separator}
                              </span>
                            ) : null}
                            <Kbd variant="outline">{key}</Kbd>
                          </React.Fragment>
                        ))}
                      </KbdGroup>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

        {enableHotkey ? (
          <div
            data-slot="keyboard-shortcuts-footer"
            className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              Press <Kbd size="sm">?</Kbd> anytime to toggle
            </span>
            <span className="tabular-nums">
              {filteredGroups.reduce((acc, g) => acc + g.shortcuts.length, 0)}{" "}
              shortcuts
            </span>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export { KeyboardShortcutsDialog }
