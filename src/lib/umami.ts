import { SITE_URL } from "@/lib/site"

/**
 * Route prefixes that must never be tracked by Umami (authenticated account
 * settings, billing/license key screens, auth endpoints, and API routes).
 */
export const ANALYTICS_EXCLUDED_PREFIXES = [
  "/account",
  "/api",
  "/login",
  "/sign-in",
] as const

export type UmamiEventData = Record<
  string,
  string | number | boolean | null | undefined
>

interface UmamiTracker {
  track: (eventName: string, eventData?: UmamiEventData) => void
}

declare global {
  interface Window {
    umami?: UmamiTracker
    __planarUmamiBeforeSend?: (
      type: string,
      payload: Record<string, unknown>
    ) => Record<string, unknown> | false
  }
}

/**
 * Sends a privacy-safe custom event from the browser when Umami is loaded.
 * Never throws and never sends PII.
 */
export function trackUmamiEvent(
  eventName: string,
  data?: UmamiEventData
): void {
  if (typeof window === "undefined") return
  try {
    window.umami?.track(eventName, data)
  } catch {
    // Analytics must never break user interactions.
  }
}

export interface ServerUmamiEventInput {
  name: string
  url?: string
  data?: UmamiEventData
}

const SERVER_UMAMI_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

/**
 * Converts a minor-unit integer amount (e.g. 1900 cents) into a decimal value
 * suitable for Umami's Revenue report (`revenue` + ISO 4217 `currency`).
 */
export function minorUnitsToRevenue(amountMinorUnits: number): number {
  return Math.round(amountMinorUnits) / 100
}

/**
 * Sends an anonymous server-side event to Umami's `/api/send` endpoint
 * (used by Polar payment webhooks so revenue tracking is reliable even with
 * ad blockers and contains zero PII).
 */
export async function trackUmamiServerEvent(
  input: ServerUmamiEventInput
): Promise<void> {
  const isProd = process.env.NODE_ENV === "production"
  const allowInDev =
    process.env.UMAMI_TRACK_IN_DEV === "true" ||
    process.env.NEXT_PUBLIC_ANALYTICS_IN_DEV === "true"
  if (!isProd && !allowInDev) return

  const host = (
    process.env.UMAMI_HOST?.trim() ||
    process.env.NEXT_PUBLIC_ANALYTICS_HOST?.trim()
  )?.replace(/\/+$/, "")
  const websiteId =
    process.env.UMAMI_WEBSITE_ID?.trim() ||
    process.env.NEXT_PUBLIC_ANALYTICS_WEBSITE_ID?.trim()

  if (!host || !websiteId) return

  const appOrigin = (
    isProd ? SITE_URL : process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
  ).replace(/\/+$/, "")
  const hostname = new URL(appOrigin).hostname

  const cleanData: Record<string, string | number | boolean> = {}
  if (input.data) {
    for (const [key, value] of Object.entries(input.data)) {
      if (value !== null && value !== undefined) {
        cleanData[key] = value
      }
    }
  }

  try {
    const response = await fetch(`${host}/api/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Umami drops requests without a standard browser User-Agent as bot traffic.
        "User-Agent": SERVER_UMAMI_USER_AGENT,
        Origin: appOrigin,
        "x-umami-website-id": websiteId,
        "x-umami-hostname": hostname,
      },
      body: JSON.stringify({
        type: "event",
        payload: {
          website: websiteId,
          hostname,
          url: input.url ?? "/pricing",
          name: input.name,
          ...(Object.keys(cleanData).length > 0 ? { data: cleanData } : {}),
        },
      }),
      signal: AbortSignal.timeout(3000),
    })

    if (!response.ok) {
      console.warn(
        `[umami] Server event "${input.name}" rejected with status ${response.status}`
      )
    }
  } catch (error) {
    console.warn(
      `[umami] Failed to send server event "${input.name}":`,
      error instanceof Error ? error.message : String(error)
    )
  }
}
