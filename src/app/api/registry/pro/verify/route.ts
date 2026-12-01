import { NextResponse } from "next/server"

import { validateProLicenseKey } from "@/lib/polar"
import { PRO_BLOCKS } from "@/lib/pro-registry"
import { IS_DEV_MODE } from "@/lib/site-mode"
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit"

export const dynamic = "force-dynamic"

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
}

export async function POST(request: Request) {
  if (IS_DEV_MODE) {
    return NextResponse.json(
      { valid: false, error: "Pro verification is disabled in dev mode." },
      { status: 403, headers: PRIVATE_HEADERS }
    )
  }

  const limit = checkRateLimit({
    namespace: "pro-verify",
    identifier: getClientIp(request),
    limit: 20,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit.retryAfterSeconds)
  }

  let key = ""
  const authHeader = request.headers.get("authorization")
  const bearer = authHeader ? /^Bearer\s+(.+)$/i.exec(authHeader.trim()) : null
  if (bearer?.[1]) {
    key = bearer[1].trim()
  } else {
    try {
      const body = (await request.json()) as { licenseKey?: unknown }
      if (typeof body.licenseKey === "string") {
        key = body.licenseKey.trim()
      }
    } catch {
      // Fall through to validation error.
    }
  }

  const result = await validateProLicenseKey(key)
  if (!result.valid) {
    return NextResponse.json(
      { valid: false, error: result.reason ?? "Invalid license key." },
      { status: 401, headers: PRIVATE_HEADERS }
    )
  }

  return NextResponse.json(
    {
      valid: true,
      plan: result.plan ?? "pro",
      blocks: PRO_BLOCKS.map((block) => block.name),
    },
    { headers: PRIVATE_HEADERS }
  )
}
