/**
 * When NEXT_PUBLIC_DEV_MODE is "true" or "1", authentication, pricing, and
 * commercial Pro blocks are hidden and disabled so the site runs in free-only mode.
 */
export const IS_DEV_MODE =
  process.env.NEXT_PUBLIC_DEV_MODE === "true" ||
  process.env.NEXT_PUBLIC_DEV_MODE === "1"

export function isDevMode(): boolean {
  return IS_DEV_MODE
}
