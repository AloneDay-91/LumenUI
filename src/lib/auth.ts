import { headers } from "next/headers"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { lastLoginMethod } from "better-auth/plugins"
import { magicLink } from "better-auth/plugins/magic-link"
import { checkout, polar, portal, webhooks } from "@polar-sh/better-auth"

import { getDb, isDatabaseConfigured } from "@/db"
import * as schema from "@/db/schema"
import { sendMagicLinkEmail } from "@/lib/email"
import {
  getPolarCheckoutProducts,
  getPolarCoreClient,
  getProEntitlement,
  resolveLicenseKeyFromProperties,
  upsertProEntitlement,
} from "@/lib/polar"
import { SITE_URL } from "@/lib/site"
import { IS_DEV_MODE } from "@/lib/site-mode"
import { minorUnitsToRevenue, trackUmamiServerEvent } from "@/lib/umami"

function resolveBaseUrl() {
  return (
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : SITE_URL)
  )
}

function buildPolarPlugin() {
  const client = getPolarCoreClient()
  if (!client) {
    return null
  }

  const baseUrl = resolveBaseUrl().replace(/\/+$/, "")
  const webhookSecret = process.env.POLAR_WEBHOOK_SECRET?.trim()
  const lifetimeProductId = process.env.POLAR_PRO_LIFETIME_PRODUCT_ID?.trim()

  const polarSubPlugins: Parameters<typeof polar>[0]["use"] = [
    checkout({
      products: getPolarCheckoutProducts(),
      successUrl: `${baseUrl}/account?checkout=success`,
      returnUrl: `${baseUrl}/pricing`,
      authenticatedUsersOnly: true,
    }),
    portal({
      returnUrl: `${baseUrl}/account`,
    }),
  ]

  if (webhookSecret) {
    polarSubPlugins.push(
      webhooks({
        secret: webhookSecret,
        onSubscriptionActive: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          await upsertProEntitlement({
            userId,
            plan: "subscription",
            status: "active",
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.id,
            currentPeriodEnd: payload.data.current_period_end
              ? new Date(payload.data.current_period_end)
              : null,
          })
          await trackUmamiServerEvent({
            name: "subscription_active",
            url: "/pricing",
            data: { plan: "subscription" },
          })
        },
        onSubscriptionCanceled: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          await upsertProEntitlement({
            userId,
            plan: "subscription",
            status: "canceled",
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.id,
            currentPeriodEnd: payload.data.current_period_end
              ? new Date(payload.data.current_period_end)
              : null,
          })
          await trackUmamiServerEvent({
            name: "subscription_canceled",
            url: "/pricing",
            data: { plan: "subscription" },
          })
        },
        // The customer re-enabled auto-renewal before the period ended.
        onSubscriptionUncanceled: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          await upsertProEntitlement({
            userId,
            plan: "subscription",
            status: "active",
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.id,
            currentPeriodEnd: payload.data.current_period_end
              ? new Date(payload.data.current_period_end)
              : null,
          })
        },
        // Monthly renewal: move the period end forward.
        onSubscriptionCycled: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          await upsertProEntitlement({
            userId,
            plan: "subscription",
            status: payload.data.cancel_at_period_end ? "canceled" : "active",
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.id,
            currentPeriodEnd: payload.data.current_period_end
              ? new Date(payload.data.current_period_end)
              : null,
          })
        },
        onSubscriptionRevoked: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          await upsertProEntitlement({
            userId,
            plan: "subscription",
            status: "revoked",
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.id,
            currentPeriodEnd: null,
          })
        },
        onOrderPaid: async (payload) => {
          const isLifetime =
            !payload.data.subscription_id &&
            (!lifetimeProductId || payload.data.product_id === lifetimeProductId)
          const plan = isLifetime ? "lifetime" : "subscription"

          // Track anonymous revenue in Umami for every paid order (initial
          // subscription, renewal, or one-time lifetime) with zero PII.
          await trackUmamiServerEvent({
            name: "payment_completed",
            url: "/pricing",
            data: {
              revenue: minorUnitsToRevenue(payload.data.net_amount),
              currency: payload.data.currency.toUpperCase(),
              plan,
              billing_reason: payload.data.billing_reason,
            },
          })

          const userId = payload.data.customer.external_id
          if (!userId || !isLifetime) return
          await upsertProEntitlement({
            userId,
            plan: "lifetime",
            status: "active",
            polarCustomerId: payload.data.customer_id,
            polarOrderId: payload.data.id,
            currentPeriodEnd: null,
          })
        },
        onBenefitGrantCreated: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          const licenseKey = await resolveLicenseKeyFromProperties(
            payload.data.properties as Record<string, unknown> | undefined
          )
          if (!licenseKey) return
          await upsertProEntitlement({
            userId,
            plan: payload.data.subscription_id ? "subscription" : "lifetime",
            // No status: refreshing the key must not undo a pending cancellation.
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.subscription_id ?? null,
            polarOrderId: payload.data.order_id ?? null,
            licenseKey,
          })
        },
        onBenefitGrantUpdated: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          const licenseKey = await resolveLicenseKeyFromProperties(
            payload.data.properties as Record<string, unknown> | undefined
          )
          if (!licenseKey) return
          await upsertProEntitlement({
            userId,
            plan: payload.data.subscription_id ? "subscription" : "lifetime",
            // No status: refreshing the key must not undo a pending cancellation.
            polarCustomerId: payload.data.customer_id,
            polarSubscriptionId: payload.data.subscription_id ?? null,
            polarOrderId: payload.data.order_id ?? null,
            licenseKey,
          })
        },
        onBenefitGrantRevoked: async (payload) => {
          const userId = payload.data.customer.external_id
          if (!userId) return
          await upsertProEntitlement({
            userId,
            plan: payload.data.subscription_id ? "subscription" : "lifetime",
            status: "revoked",
            polarCustomerId: payload.data.customer_id,
          })
        },
      })
    )
  }

  return polar({
    client,
    createCustomerOnSignUp: true,
    use: polarSubPlugins,
  })
}

function createAuth() {
  const polarPlugin = buildPolarPlugin()
  const githubClientId = process.env.GITHUB_CLIENT_ID?.trim()
  const githubClientSecret = process.env.GITHUB_CLIENT_SECRET?.trim()
  const isProd = process.env.NODE_ENV === "production"

  return betterAuth({
    baseURL: resolveBaseUrl(),
    secret: process.env.BETTER_AUTH_SECRET,
    database: isDatabaseConfigured()
      ? drizzleAdapter(getDb(), {
          provider: "pg",
          schema,
        })
      : undefined,
    account: {
      // Encrypt GitHub OAuth tokens at rest in Postgres using BETTER_AUTH_SECRET.
      encryptOAuthTokens: true,
    },
    user: {
      deleteUser: {
        enabled: true,
        beforeDelete: async (user) => {
          const entitlement = await getProEntitlement(user.id, {
            syncFromPolar: true,
          })
          if (
            entitlement?.plan === "subscription" &&
            entitlement.status === "active"
          ) {
            throw new APIError("BAD_REQUEST", {
              message:
                "Please cancel your active subscription in the billing portal before deleting your account.",
            })
          }
        },
      },
    },
    rateLimit: {
      enabled: isProd,
      window: 60,
      max: 100,
      customRules: {
        // Prevent email bombing (protects Resend quota) and token brute force.
        "/sign-in/magic-link": { window: 60, max: 5 },
        "/magic-link/verify": { window: 60, max: 10 },
        "/delete-user": { window: 60, max: 3 },
        // Prevent checkout / billing portal session spam against Polar API.
        "/checkout": { window: 60, max: 10 },
        "/customer/portal": { window: 60, max: 10 },
        // Never rate-limit Polar webhooks (authenticated via HMAC signature).
        "/polar/webhooks": false,
      },
    },
    advanced: {
      useSecureCookies: isProd,
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip", "x-real-ip", "x-forwarded-for"],
      },
    },
    socialProviders:
      githubClientId && githubClientSecret
        ? {
            github: {
              clientId: githubClientId,
              clientSecret: githubClientSecret,
            },
          }
        : undefined,
    plugins: [
      magicLink({
        expiresIn: 60 * 5,
        storeToken: "hashed",
        rateLimit: { window: 60, max: 5 },
        sendMagicLink: async ({ email, url }) => {
          await sendMagicLinkEmail({ email, url })
        },
      }),
      lastLoginMethod(),
      ...(polarPlugin ? [polarPlugin] : []),
      nextCookies(),
    ],
  })
}

type AuthInstance = ReturnType<typeof createAuth>

const globalForAuth = globalThis as unknown as {
  planarAuth?: AuthInstance
  planarAuthEnvKey?: string
}

function authEnvFingerprint() {
  return [
    process.env.DATABASE_URL ?? "",
    process.env.BETTER_AUTH_URL ?? "",
    process.env.GITHUB_CLIENT_ID ?? "",
    process.env.POLAR_SERVER ?? "",
    process.env.POLAR_ACCESS_TOKEN ?? "",
    process.env.POLAR_WEBHOOK_SECRET ?? "",
    process.env.POLAR_PRO_SUBSCRIPTION_PRODUCT_ID ?? "",
    process.env.POLAR_PRO_LIFETIME_PRODUCT_ID ?? "",
  ].join("|")
}

let devAuth: AuthInstance | undefined
let devAuthEnvKey = ""

export function getAuth(): AuthInstance {
  const key = authEnvFingerprint()
  // In development, keep cache module-scoped so HMR edits to auth.ts take effect immediately.
  if (process.env.NODE_ENV !== "production") {
    if (!devAuth || devAuthEnvKey !== key) {
      devAuth = createAuth()
      devAuthEnvKey = key
    }
    return devAuth
  }
  if (!globalForAuth.planarAuth || globalForAuth.planarAuthEnvKey !== key) {
    globalForAuth.planarAuth = createAuth()
    globalForAuth.planarAuthEnvKey = key
  }
  return globalForAuth.planarAuth
}

export async function getServerSession() {
  if (IS_DEV_MODE || !isDatabaseConfigured()) {
    return null
  }
  try {
    const requestHeaders = await headers()
    return await getAuth().api.getSession({
      headers: requestHeaders,
    })
  } catch {
    return null
  }
}
