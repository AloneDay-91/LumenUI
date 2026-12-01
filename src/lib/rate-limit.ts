import { NextResponse } from "next/server"

interface RateLimitBucket {
  count: number
  resetAt: number
}

const MAX_BUCKETS = 10_000

const globalForRateLimit = globalThis as unknown as {
  lumenRateLimit?: Map<string, RateLimitBucket>
}

function getStore() {
  if (!globalForRateLimit.lumenRateLimit) {
    globalForRateLimit.lumenRateLimit = new Map()
  }
  return globalForRateLimit.lumenRateLimit
}

function pruneExpired(store: Map<string, RateLimitBucket>, now: number) {
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) {
      store.delete(key)
    }
  }
  // Hard cap to prevent unbounded memory growth under IP-spoofing floods.
  if (store.size > MAX_BUCKETS) {
    const excess = store.size - MAX_BUCKETS
    let removed = 0
    for (const key of store.keys()) {
      store.delete(key)
      removed += 1
      if (removed >= excess) break
    }
  }
}

export interface RateLimitConfig {
  /** Logical bucket namespace (e.g. "pro-verify", "license-rotate"). */
  namespace: string
  /** Identifier to throttle (e.g. client IP or user ID). */
  identifier: string
  /** Maximum number of requests allowed per window. */
  limit: number
  /** Window duration in milliseconds. */
  windowMs: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

/**
 * Fixed-window in-memory rate limiter for Next.js API routes.
 * Suitable for single-instance deployments (e.g. Dokploy container).
 */
export function checkRateLimit(config: RateLimitConfig): RateLimitResult {
  const store = getStore()
  const now = Date.now()

  if (store.size >= MAX_BUCKETS) {
    pruneExpired(store, now)
  }

  const key = `${config.namespace}:${config.identifier}`
  const existing = store.get(key)

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + config.windowMs })
    return {
      allowed: true,
      remaining: Math.max(0, config.limit - 1),
      retryAfterSeconds: Math.ceil(config.windowMs / 1000),
    }
  }

  existing.count += 1
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.resetAt - now) / 1000)
  )

  if (existing.count > config.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, config.limit - existing.count),
    retryAfterSeconds,
  }
}

/**
 * Extracts the best-effort client IP behind Cloudflare / Traefik / Dokploy.
 */
export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim()
  if (cfIp) return cfIp

  const realIp = request.headers.get("x-real-ip")?.trim()
  if (realIp) return realIp

  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first
  }

  return "unknown"
}

export function rateLimitExceededResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "private, no-store",
      },
    }
  )
}
