import type { BadgeColor } from "@/components/ui/badge"

export type ApiKeyStatus = "active" | "expiring" | "revoked"

export interface ApiKeyFieldProps {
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
  /** Initial reveal state when uncontrolled (no `v-model:revealed`). */
  defaultRevealed?: boolean
  /** Called when the user confirms rotating the key; bind with `@rotate`. Awaited when async. */
  onRotate?: () => void | Promise<void>
  /** Disables reveal, copy, and rotate actions. */
  disabled?: boolean
  class?: string
}

export const STATUS_META: Record<ApiKeyStatus, { label: string; color: BadgeColor }> = {
  active: { label: "Active", color: "jade" },
  expiring: { label: "Expiring soon", color: "orange" },
  revoked: { label: "Revoked", color: "crimson" },
}

export function derivePrefix(value: string, explicit?: string): string {
  if (explicit !== undefined) return explicit
  const parts = value.split("_")
  if (parts.length >= 3) return `${parts[0]}_${parts[1]}_`
  return value.slice(0, Math.min(8, Math.max(0, value.length - 4)))
}

export function formatMaskedKey(value: string, prefix: string, visibleSuffixLength: number): string {
  if (!value) return ""
  const safeSuffixLen = Math.max(
    0,
    Math.min(visibleSuffixLength, Math.max(0, value.length - prefix.length))
  )
  const suffix = safeSuffixLen > 0 ? value.slice(-safeSuffixLen) : ""
  const hiddenLength = Math.max(8, Math.min(18, value.length - prefix.length - safeSuffixLen))
  return `${prefix}${"•".repeat(hiddenLength)}${suffix}`
}
