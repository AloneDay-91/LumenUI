import { CookieBanner } from "@/components/CookieBanner"
import { UmamiScript } from "@/components/UmamiScript"
import { SITE_URL } from "@/lib/site"

/**
 * Privacy-restricted Umami analytics:
 * - Opt-in via CookieBanner: `script.js` is not loaded until consent is granted.
 * - No session replay (`recorder.js` is intentionally omitted).
 * - Private/authenticated routes (`/account`, `/api`, `/login`) are excluded
 *   via `data-before-send` even across client-side SPA navigations.
 * - Query strings and URL hashes are stripped (`data-exclude-search`,
 *   `data-exclude-hash`) and browser Do Not Track is respected.
 * - Skipped in development unless NEXT_PUBLIC_ANALYTICS_IN_DEV="true".
 */
export function Analytics() {
  const isProd = process.env.NODE_ENV === "production"
  const allowInDev = process.env.NEXT_PUBLIC_ANALYTICS_IN_DEV === "true"
  if (!isProd && !allowInDev) return null

  const host = process.env.NEXT_PUBLIC_ANALYTICS_HOST?.replace(/\/$/, "")
  const websiteId = process.env.NEXT_PUBLIC_ANALYTICS_WEBSITE_ID
  if (!host || !websiteId) return null

  const domain = isProd ? new URL(SITE_URL).hostname : undefined

  return (
    <>
      <UmamiScript host={host} websiteId={websiteId} domain={domain} />
      <CookieBanner />
    </>
  )
}
