"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CalendarClockIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  RefreshCwIcon,
} from "lucide-react"

import { Badge, type BadgeColor } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { CopyButton } from "@/components/ui/CopyButton"
import { cn } from "@/lib/utils"

export type ApiKeyStatus = "active" | "expiring" | "revoked"

export interface ApiKeyFieldProps
  extends Omit<React.ComponentProps<"div">, "onCopy"> {
  /** Human-readable name for the key (e.g. "Production secret"). */
  label?: string
  /** Full secret or API key value. */
  value: string
  /** Visible prefix shown while masked. Defaults to the leading token before `_` or first 8 chars. */
  prefix?: string
  /** Number of trailing characters kept visible when masked. */
  visibleSuffixLength?: number
  /** Lifecycle status badge. */
  status?: ApiKeyStatus
  /** Human-readable last used timestamp (e.g. "2 hours ago"). */
  lastUsed?: string
  /** Human-readable expiration text (e.g. "Expires in 5 days"). */
  expiresAt?: string
  /** Controlled reveal state. */
  revealed?: boolean
  /** Initial reveal state when uncontrolled. */
  defaultRevealed?: boolean
  /** Called when reveal state changes. */
  onRevealedChange?: (revealed: boolean) => void
  /** Called when the user confirms rotating/regenerating the key. */
  onRotate?: () => void | Promise<void>
  /** Called after the key is copied. */
  onCopy?: (value: string) => void
  /** Disables reveal, copy, and rotate actions. */
  disabled?: boolean
}

const STATUS_META: Record<ApiKeyStatus, { label: string; color: BadgeColor }> =
  {
    active: { label: "Active", color: "jade" },
    expiring: { label: "Expiring soon", color: "orange" },
    revoked: { label: "Revoked", color: "crimson" },
  }

function derivePrefix(value: string, explicit?: string): string {
  if (explicit !== undefined) return explicit
  const parts = value.split("_")
  if (parts.length >= 3) {
    return `${parts[0]}_${parts[1]}_`
  }
  return value.slice(0, Math.min(8, Math.max(0, value.length - 4)))
}

function formatMaskedKey(
  value: string,
  prefix: string,
  visibleSuffixLength: number
): string {
  if (!value) return ""
  const safeSuffixLen = Math.max(
    0,
    Math.min(visibleSuffixLength, Math.max(0, value.length - prefix.length))
  )
  const suffix = safeSuffixLen > 0 ? value.slice(-safeSuffixLen) : ""
  const hiddenLength = Math.max(8, Math.min(18, value.length - prefix.length - safeSuffixLen))
  return `${prefix}${"•".repeat(hiddenLength)}${suffix}`
}

function ApiKeyField({
  label,
  value,
  prefix,
  visibleSuffixLength = 4,
  status = "active",
  lastUsed,
  expiresAt,
  revealed: controlledRevealed,
  defaultRevealed = false,
  onRevealedChange,
  onRotate,
  onCopy,
  disabled = false,
  className,
  ...props
}: ApiKeyFieldProps) {
  const [uncontrolledRevealed, setUncontrolledRevealed] =
    React.useState(defaultRevealed)
  const revealed = controlledRevealed ?? uncontrolledRevealed

  const [confirmingRotate, setConfirmingRotate] = React.useState(false)
  const [rotating, setRotating] = React.useState(false)

  const resolvedPrefix = React.useMemo(
    () => derivePrefix(value, prefix),
    [value, prefix]
  )
  const maskedValue = React.useMemo(
    () => formatMaskedKey(value, resolvedPrefix, visibleSuffixLength),
    [value, resolvedPrefix, visibleSuffixLength]
  )

  const statusMeta = STATUS_META[status]
  const isRevoked = status === "revoked"

  const toggleReveal = () => {
    const next = !revealed
    if (controlledRevealed === undefined) {
      setUncontrolledRevealed(next)
    }
    onRevealedChange?.(next)
  }

  const handleConfirmRotate = async () => {
    if (!onRotate) return
    setRotating(true)
    try {
      await onRotate()
      setConfirmingRotate(false)
    } finally {
      setRotating(false)
    }
  }

  return (
    <div
      data-slot="api-key-field"
      data-status={status}
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3.5 text-card-foreground",
        className
      )}
      {...props}
    >
      <div
        data-slot="api-key-header"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2">
          <KeyRoundIcon
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground"
          />
          {label ? (
            <span className="text-xs font-medium text-foreground">{label}</span>
          ) : null}
        </div>
        <Badge color={statusMeta.color}>{statusMeta.label}</Badge>
      </div>

      <div
        data-slot="api-key-value-row"
        className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 py-1.5 pr-1.5 pl-3"
      >
        <code
          data-slot="api-key-secret"
          className={cn(
            "min-w-0 flex-1 truncate font-mono text-xs tracking-tight text-foreground",
            revealed && "select-all",
            isRevoked && "text-muted-foreground line-through"
          )}
          title={revealed ? value : undefined}
        >
          {revealed ? value : maskedValue}
        </code>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            aria-label={revealed ? "Hide API key" : "Reveal API key"}
            aria-pressed={revealed}
            className="text-muted-foreground hover:text-foreground"
            onClick={toggleReveal}
          >
            {revealed ? <EyeOffIcon /> : <EyeIcon />}
          </Button>

          <CopyButton
            value={value}
            label="Copy API key"
            copiedLabel="API key copied"
            disabled={disabled || isRevoked}
            onCopy={onCopy}
          />

          {onRotate && !isRevoked ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled || rotating}
              aria-label="Rotate API key"
              aria-expanded={confirmingRotate}
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setConfirmingRotate((prev) => !prev)}
            >
              <RefreshCwIcon />
            </Button>
          ) : null}
        </div>
      </div>

      {confirmingRotate && onRotate ? (
        <div
          data-slot="api-key-rotate-confirm"
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-line bg-orange-wash px-3 py-2 text-xs"
        >
          <div className="flex items-center gap-2 text-orange-ink">
            <AlertTriangleIcon aria-hidden className="size-3.5 shrink-0" />
            <span>Rotating immediately invalidates the current key.</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={rotating}
              onClick={() => setConfirmingRotate(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="xs"
              loading={rotating}
              onClick={handleConfirmRotate}
            >
              Rotate key
            </Button>
          </div>
        </div>
      ) : null}

      {lastUsed || expiresAt ? (
        <div
          data-slot="api-key-meta"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground"
        >
          {lastUsed ? (
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon aria-hidden className="size-3 shrink-0" />
              <span>Last used {lastUsed}</span>
            </span>
          ) : null}
          {expiresAt ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5",
                status === "expiring" && "text-orange-ink",
                status === "revoked" && "text-crimson-ink"
              )}
            >
              <CalendarClockIcon aria-hidden className="size-3 shrink-0" />
              <span>{expiresAt}</span>
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export { ApiKeyField }
