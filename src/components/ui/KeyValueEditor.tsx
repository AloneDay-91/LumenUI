"use client"

import * as React from "react"
import {
  ClipboardPasteIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  PlusIcon,
  Trash2Icon,
  UnlockIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { cn } from "@/lib/utils"

type KeyValuePair = {
  id: string
  key: string
  value: string
  secret?: boolean
}

type KeyValueEditorProps = {
  value?: KeyValuePair[]
  defaultValue?: KeyValuePair[]
  onValueChange?: (pairs: KeyValuePair[]) => void
  keyPlaceholder?: string
  valuePlaceholder?: string
  allowSecret?: boolean
  allowBulkPaste?: boolean
  addLabel?: string
  disabled?: boolean
  className?: string
}

let pairCounter = 0
function createPairId() {
  pairCounter += 1
  return `kv-${Date.now().toString(36)}-${pairCounter}`
}

function parseEnvText(text: string): Omit<KeyValuePair, "id">[] {
  const results: Omit<KeyValuePair, "id">[] = []
  const lines = text.split(/\r?\n/)

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith("#")) continue

    const cleaned = trimmed.startsWith("export ") ? trimmed.slice(7).trim() : trimmed
    const eqIndex = cleaned.indexOf("=")
    if (eqIndex <= 0) continue

    const key = cleaned.slice(0, eqIndex).trim()
    let val = cleaned.slice(eqIndex + 1).trim()

    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }

    const looksSecret = /secret|token|key|password|passwd|auth/i.test(key)
    results.push({ key, value: val, secret: looksSecret })
  }

  return results
}

/**
 * Editable key/value list with per-row secret masking and bulk `.env` paste import.
 */
function KeyValueEditor({
  value,
  defaultValue = [],
  onValueChange,
  keyPlaceholder = "KEY",
  valuePlaceholder = "value",
  allowSecret = true,
  allowBulkPaste = true,
  addLabel = "Add variable",
  disabled = false,
  className,
}: KeyValueEditorProps) {
  const isControlled = value !== undefined
  const [internalPairs, setInternalPairs] = React.useState<KeyValuePair[]>(defaultValue)
  const pairs = isControlled ? value : internalPairs

  const [revealedIds, setRevealedIds] = React.useState<Set<string>>(() => new Set())
  const [bulkOpen, setBulkOpen] = React.useState(false)
  const [bulkText, setBulkText] = React.useState("")

  const updatePairs = React.useCallback(
    (next: KeyValuePair[]) => {
      if (!isControlled) {
        setInternalPairs(next)
      }
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  const duplicateKeys = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const pair of pairs) {
      const k = pair.key.trim()
      if (!k) continue
      counts.set(k, (counts.get(k) ?? 0) + 1)
    }
    const dupes = new Set<string>()
    for (const [k, count] of counts) {
      if (count > 1) dupes.add(k)
    }
    return dupes
  }, [pairs])

  const handleFieldChange = (
    id: string,
    field: "key" | "value",
    nextVal: string
  ) => {
    updatePairs(
      pairs.map((pair) => (pair.id === id ? { ...pair, [field]: nextVal } : pair))
    )
  }

  const handleToggleSecret = (id: string) => {
    updatePairs(
      pairs.map((pair) =>
        pair.id === id ? { ...pair, secret: !pair.secret } : pair
      )
    )
  }

  const handleToggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleAddRow = () => {
    updatePairs([
      ...pairs,
      { id: createPairId(), key: "", value: "", secret: false },
    ])
  }

  const handleRemoveRow = (id: string) => {
    updatePairs(pairs.filter((pair) => pair.id !== id))
  }

  const mergeParsedPairs = (parsed: Omit<KeyValuePair, "id">[], replaceEmptyId?: string) => {
    if (parsed.length === 0) return

    const base = replaceEmptyId
      ? pairs.filter((p) => p.id !== replaceEmptyId)
      : [...pairs]

    const existingIndexByKey = new Map<string, number>()
    base.forEach((p, idx) => {
      if (p.key.trim()) existingIndexByKey.set(p.key.trim(), idx)
    })

    for (const item of parsed) {
      const existingIdx = existingIndexByKey.get(item.key)
      if (existingIdx !== undefined) {
        base[existingIdx] = {
          ...base[existingIdx],
          value: item.value,
          secret: allowSecret ? (item.secret ?? base[existingIdx].secret) : false,
        }
      } else {
        existingIndexByKey.set(item.key, base.length)
        base.push({
          id: createPairId(),
          key: item.key,
          value: item.value,
          secret: allowSecret ? item.secret : false,
        })
      }
    }

    updatePairs(base)
  }

  const handleKeyPaste = (
    id: string,
    event: React.ClipboardEvent<HTMLInputElement>
  ) => {
    if (!allowBulkPaste || disabled) return
    const text = event.clipboardData.getData("text")
    if (!text.includes("=")) return

    const parsed = parseEnvText(text)
    if (parsed.length === 0) return

    // Only intercept if multiple lines or a clear KEY=VALUE assignment is pasted into an empty key cell.
    const current = pairs.find((p) => p.id === id)
    if (parsed.length > 1 || (current && !current.key && !current.value)) {
      event.preventDefault()
      mergeParsedPairs(parsed, current && !current.key && !current.value ? id : undefined)
    }
  }

  const handleBulkImport = () => {
    const parsed = parseEnvText(bulkText)
    mergeParsedPairs(parsed)
    setBulkText("")
    setBulkOpen(false)
  }

  return (
    <div
      data-slot="key-value-editor"
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-3.5",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">
            Key / Value Pairs
          </span>
          <Badge variant="secondary" className="tabular-nums">
            {pairs.length}
          </Badge>
          {duplicateKeys.size > 0 ? (
            <Badge color="orange">Duplicate key</Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          {allowBulkPaste ? (
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={disabled}
              onClick={() => setBulkOpen((v) => !v)}
            >
              <ClipboardPasteIcon data-icon="inline-start" />
              {bulkOpen ? "Close .env" : "Paste .env"}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="default"
            size="xs"
            disabled={disabled}
            onClick={handleAddRow}
          >
            <PlusIcon data-icon="inline-start" />
            {addLabel}
          </Button>
        </div>
      </div>

      {bulkOpen ? (
        <div
          data-slot="key-value-editor-bulk"
          className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-2.5"
        >
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            rows={4}
            placeholder={"API_URL=https://api.example.com\nAPI_SECRET=sk_live_12345"}
            className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2 font-mono text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">
              Supports <code>KEY=VALUE</code> lines, quotes, and <code>#</code> comments.
            </span>
            <Button
              type="button"
              size="xs"
              onClick={handleBulkImport}
              disabled={!bulkText.trim()}
            >
              Import lines
            </Button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        {pairs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border py-6 text-center">
            <p className="text-xs text-muted-foreground">No entries yet.</p>
            <p className="text-[11px] text-muted-foreground">
              Add a variable or paste a <code>.env</code> block.
            </p>
          </div>
        ) : (
          pairs.map((pair) => {
            const isDuplicate = duplicateKeys.has(pair.key.trim())
            const isMasked = Boolean(pair.secret) && !revealedIds.has(pair.id)

            return (
              <div
                key={pair.id}
                data-slot="key-value-editor-row"
                className="flex items-center gap-1.5"
              >
                <Input
                  value={pair.key}
                  onChange={(e) => handleFieldChange(pair.id, "key", e.target.value)}
                  onPaste={(e) => handleKeyPaste(pair.id, e)}
                  placeholder={keyPlaceholder}
                  disabled={disabled}
                  aria-label="Key"
                  aria-invalid={isDuplicate || undefined}
                  className="flex-1 font-mono"
                />
                <div className="relative flex flex-[1.4] items-center">
                  <Input
                    type={isMasked ? "password" : "text"}
                    value={pair.value}
                    onChange={(e) =>
                      handleFieldChange(pair.id, "value", e.target.value)
                    }
                    placeholder={valuePlaceholder}
                    disabled={disabled}
                    aria-label="Value"
                    className={cn(
                      "w-full font-mono",
                      pair.secret && "pr-8"
                    )}
                  />
                  {pair.secret ? (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleToggleReveal(pair.id)}
                      aria-label={isMasked ? "Reveal value" : "Hide value"}
                      className="absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none"
                    >
                      {isMasked ? (
                        <EyeIcon className="size-3.5" />
                      ) : (
                        <EyeOffIcon className="size-3.5" />
                      )}
                    </button>
                  ) : null}
                </div>

                {allowSecret ? (
                  <Button
                    type="button"
                    variant={pair.secret ? "secondary" : "ghost"}
                    size="icon-sm"
                    disabled={disabled}
                    aria-label={pair.secret ? "Unmark as secret" : "Mark as secret"}
                    aria-pressed={Boolean(pair.secret)}
                    onClick={() => handleToggleSecret(pair.id)}
                  >
                    {pair.secret ? (
                      <LockIcon className="size-3.5 text-indigo-ink" />
                    ) : (
                      <UnlockIcon className="size-3.5 text-muted-foreground" />
                    )}
                  </Button>
                ) : null}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled}
                  aria-label={`Remove ${pair.key || "row"}`}
                  onClick={() => handleRemoveRow(pair.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2Icon className="size-3.5" />
                </Button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export { KeyValueEditor }
export type { KeyValuePair, KeyValueEditorProps }
