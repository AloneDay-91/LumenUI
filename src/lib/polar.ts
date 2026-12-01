import { eq } from "drizzle-orm"
import {
  createPolar,
  createPolarCore,
  type Environment,
  type Polar,
  type PolarCore,
} from "@polar-sh/sdk/2026-10"

import { getDb, isDatabaseConfigured } from "@/db"
import { proEntitlement, user as userTable, type ProEntitlement } from "@/db/schema"
import { PRO_SLUGS, type ProPlanSlug } from "@/lib/pro-plans"

export { PRO_SLUGS, type ProPlanSlug }

export function getPolarEnvironment(): Environment {
  return process.env.POLAR_SERVER === "production" ? "production" : "sandbox"
}

export function isPolarConfigured() {
  return Boolean(process.env.POLAR_ACCESS_TOKEN?.trim())
}

export function getPolarCheckoutProducts() {
  const products: Array<{ productId: string; slug: ProPlanSlug }> = []
  const subscriptionId = process.env.POLAR_PRO_SUBSCRIPTION_PRODUCT_ID?.trim()
  const lifetimeId = process.env.POLAR_PRO_LIFETIME_PRODUCT_ID?.trim()

  if (subscriptionId) {
    products.push({ productId: subscriptionId, slug: PRO_SLUGS.subscription })
  }
  if (lifetimeId) {
    products.push({ productId: lifetimeId, slug: PRO_SLUGS.lifetime })
  }
  return products
}

let cachedPolar: Polar | null = null
let cachedPolarKey = ""
let cachedPolarCore: PolarCore | null = null
let cachedPolarCoreKey = ""

export function getPolarClient(): Polar | null {
  const accessToken = process.env.POLAR_ACCESS_TOKEN?.trim()
  if (!accessToken) {
    return null
  }
  const environment = getPolarEnvironment()
  const key = `${environment}:${accessToken}`
  if (!cachedPolar || cachedPolarKey !== key) {
    if (process.env.NODE_ENV === "production" && environment === "sandbox") {
      console.warn(
        "[polar] POLAR_SERVER is not \"production\": checkout and license keys use the Polar sandbox."
      )
    }
    cachedPolar = createPolar({
      accessToken,
      environment,
    })
    cachedPolarKey = key
  }
  return cachedPolar
}

export function getPolarCoreClient(): PolarCore | null {
  const accessToken = process.env.POLAR_ACCESS_TOKEN?.trim()
  if (!accessToken) {
    return null
  }
  const environment = getPolarEnvironment()
  const key = `${environment}:${accessToken}`
  if (!cachedPolarCore || cachedPolarCoreKey !== key) {
    cachedPolarCore = createPolarCore({
      accessToken,
      environment,
    })
    cachedPolarCoreKey = key
  }
  return cachedPolarCore
}

export interface EntitlementUpsertInput {
  userId: string
  plan: "subscription" | "lifetime"
  /** Omit to keep the stored status (e.g. a license key refresh must not undo a cancellation). */
  status?: "active" | "canceled" | "revoked"
  polarCustomerId?: string | null
  polarSubscriptionId?: string | null
  polarOrderId?: string | null
  licenseKey?: string | null
  currentPeriodEnd?: Date | null
}

export async function upsertProEntitlement(input: EntitlementUpsertInput) {
  if (!isDatabaseConfigured()) {
    return
  }
  const db = getDb()
  const owner = await db.query.user.findFirst({
    columns: { id: true },
    where: eq(userTable.id, input.userId),
  })
  if (!owner) {
    // User was already deleted (e.g. Polar fires revocation webhooks right
    // after customer deletion): return cleanly so Polar gets 200 instead of 500.
    return
  }

  const existing = await db.query.proEntitlement.findFirst({
    where: eq(proEntitlement.userId, input.userId),
  })

  // An active lifetime license always wins over a recurring subscription: never
  // overwrite it with subscription data, otherwise the subscription ending
  // later would wipe out the lifetime access.
  if (
    existing?.plan === "lifetime" &&
    existing.status === "active" &&
    input.plan === "subscription"
  ) {
    return
  }

  const status =
    input.status ??
    (existing && existing.plan === input.plan ? existing.status : "active")

  await db
    .insert(proEntitlement)
    .values({
      userId: input.userId,
      plan: input.plan,
      status,
      polarCustomerId: input.polarCustomerId ?? existing?.polarCustomerId ?? null,
      polarSubscriptionId:
        input.polarSubscriptionId ?? existing?.polarSubscriptionId ?? null,
      polarOrderId: input.polarOrderId ?? existing?.polarOrderId ?? null,
      licenseKey: input.licenseKey ?? existing?.licenseKey ?? null,
      currentPeriodEnd:
        input.currentPeriodEnd !== undefined
          ? input.currentPeriodEnd
          : (existing?.currentPeriodEnd ?? null),
    })
    .onConflictDoUpdate({
      target: proEntitlement.userId,
      set: {
        plan: input.plan,
        status,
        polarCustomerId: input.polarCustomerId ?? existing?.polarCustomerId ?? null,
        polarSubscriptionId:
          input.polarSubscriptionId ?? existing?.polarSubscriptionId ?? null,
        polarOrderId: input.polarOrderId ?? existing?.polarOrderId ?? null,
        licenseKey: input.licenseKey ?? existing?.licenseKey ?? null,
        currentPeriodEnd:
          input.currentPeriodEnd !== undefined
            ? input.currentPeriodEnd
            : (existing?.currentPeriodEnd ?? null),
        updatedAt: new Date(),
      },
    })
}

export function isEntitlementActive(entitlement: ProEntitlement | null | undefined) {
  if (!entitlement) {
    return false
  }
  if (entitlement.status === "active") {
    return true
  }
  // Canceled subscriptions retain access until the end of the paid period.
  if (
    entitlement.status === "canceled" &&
    entitlement.currentPeriodEnd &&
    entitlement.currentPeriodEnd.getTime() > Date.now()
  ) {
    return true
  }
  return false
}

function isMaskedLicenseKey(key: string | null | undefined) {
  return !key || key.includes("****")
}

/**
 * Polar benefit grants expose `license_key_id` plus a masked `display_key`
 * (e.g. `****-E9AF2A`). Resolve the full unmasked key via `licenseKeys.get()`.
 */
export async function resolveLicenseKeyFromProperties(
  props: Record<string, unknown> | undefined
): Promise<string | null> {
  if (!props) {
    return null
  }
  const polar = getPolarClient()
  const licenseKeyId =
    typeof props.license_key_id === "string" ? props.license_key_id.trim() : ""

  if (polar && licenseKeyId) {
    try {
      const fullKey = await polar.licenseKeys.get(licenseKeyId)
      if (fullKey.key) {
        return fullKey.key
      }
    } catch {
      // Fall through to any unmasked key present on the payload.
    }
  }

  if (
    typeof props.user_provided_key === "string" &&
    props.user_provided_key.trim()
  ) {
    return props.user_provided_key.trim()
  }

  return null
}

/**
 * Reads the user's Pro entitlement from Postgres, and falls back to Polar's
 * Customer State API if no active record is cached yet (e.g. immediately after
 * checkout redirect before the webhook lands).
 */
export async function getProEntitlement(
  userId: string,
  options: { syncFromPolar?: boolean } = {}
): Promise<ProEntitlement | null> {
  if (!isDatabaseConfigured()) {
    return null
  }
  const db = getDb()
  const cached = await db.query.proEntitlement.findFirst({
    where: eq(proEntitlement.userId, userId),
  })

  if (
    cached &&
    isEntitlementActive(cached) &&
    !isMaskedLicenseKey(cached.licenseKey) &&
    !options.syncFromPolar
  ) {
    return cached
  }

  const polar = getPolarClient()
  if (!polar) {
    return cached ?? null
  }

  try {
    const state = await polar.customers.getStateExternal(userId)
    const activeSubscription = state.active_subscriptions[0]
    const grantedBenefit = state.granted_benefits[0]

    let licenseKey: string | null = isMaskedLicenseKey(cached?.licenseKey)
      ? null
      : (cached?.licenseKey ?? null)

    for (const grant of state.granted_benefits) {
      const resolved = await resolveLicenseKeyFromProperties(
        grant.properties as Record<string, unknown> | undefined
      )
      if (resolved) {
        licenseKey = resolved
        break
      }
    }

    const hasActiveLifetime = cached?.plan === "lifetime" && cached.status === "active"

    if (activeSubscription && !hasActiveLifetime) {
      // A subscription canceled "at period end" stays in `active_subscriptions`
      // until the period ends: keep it flagged as canceled so the UI shows
      // "Access until" instead of "Renews on".
      const endsAt = activeSubscription.ends_at ?? activeSubscription.current_period_end
      await upsertProEntitlement({
        userId,
        plan: "subscription",
        status: activeSubscription.cancel_at_period_end ? "canceled" : "active",
        polarCustomerId: state.id,
        polarSubscriptionId: activeSubscription.id,
        licenseKey,
        currentPeriodEnd: endsAt ? new Date(endsAt) : null,
      })
    } else if (grantedBenefit) {
      await upsertProEntitlement({
        userId,
        plan: "lifetime",
        status: "active",
        polarCustomerId: state.id,
        licenseKey,
        currentPeriodEnd: null,
      })
    } else if (cached?.plan === "subscription" && cached.status !== "revoked") {
      // Polar no longer reports any subscription or benefit: the paid period is
      // over (or the subscription was revoked) and the webhook was missed.
      await upsertProEntitlement({
        userId,
        plan: "subscription",
        status: "revoked",
        polarCustomerId: state.id,
      })
    }

    return (
      (await db.query.proEntitlement.findFirst({
        where: eq(proEntitlement.userId, userId),
      })) ?? null
    )
  } catch {
    return cached ?? null
  }
}

export async function hasProAccess(userId: string): Promise<boolean> {
  const entitlement = await getProEntitlement(userId)
  return isEntitlementActive(entitlement)
}

/**
 * Rotates the user's Polar license key via Polar's API and updates Postgres
 * immediately so both Polar and Planar UI stay in sync.
 */
export async function rotateProLicenseKey(
  userId: string
): Promise<{ licenseKey: string }> {
  const polar = getPolarClient()
  if (!polar) {
    throw new Error("Polar is not configured.")
  }

  const state = await polar.customers.getStateExternal(userId)
  let licenseKeyId: string | null = null

  for (const grant of state.granted_benefits) {
    const props = grant.properties as Record<string, unknown> | undefined
    if (typeof props?.license_key_id === "string" && props.license_key_id.trim()) {
      licenseKeyId = props.license_key_id.trim()
      break
    }
  }

  if (!licenseKeyId) {
    throw new Error("No Polar license key found for this account.")
  }

  const rotated = await polar.licenseKeys.rotate(licenseKeyId)
  const existing = isDatabaseConfigured()
    ? await getDb().query.proEntitlement.findFirst({
        where: eq(proEntitlement.userId, userId),
      })
    : null

  await upsertProEntitlement({
    userId,
    plan: existing?.plan ?? (state.active_subscriptions[0] ? "subscription" : "lifetime"),
    status: existing?.status ?? "active",
    polarCustomerId: state.id,
    licenseKey: rotated.key,
  })

  return { licenseKey: rotated.key }
}

export interface LicenseValidationResult {
  valid: boolean
  plan?: "subscription" | "lifetime"
  reason?: string
}

/**
 * Validates a CLI license key. Checks Polar's License Keys validation API when
 * POLAR_ORGANIZATION_ID is configured, and falls back to the local Postgres
 * entitlement table.
 */
export async function validateProLicenseKey(
  rawKey: string
): Promise<LicenseValidationResult> {
  const key = rawKey.trim()
  if (!key) {
    return { valid: false, reason: "Missing license key." }
  }

  const polar = getPolarClient()
  const organizationId = process.env.POLAR_ORGANIZATION_ID?.trim()

  if (polar && organizationId) {
    try {
      const validated = await polar.licenseKeys.validate({
        key,
        organization_id: organizationId,
      })
      if (validated.status === "granted") {
        return { valid: true }
      }
      return { valid: false, reason: `License key is ${validated.status}.` }
    } catch {
      return { valid: false, reason: "Invalid or expired license key." }
    }
  }

  if (isDatabaseConfigured()) {
    const db = getDb()
    const record = await db.query.proEntitlement.findFirst({
      where: eq(proEntitlement.licenseKey, key),
    })
    if (isEntitlementActive(record)) {
      return { valid: true, plan: record?.plan }
    }
  }

  return { valid: false, reason: "Invalid or inactive license key." }
}
