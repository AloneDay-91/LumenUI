import { NextResponse } from "next/server"

import { getServerSession } from "@/lib/auth"
import { hasProAccess, validateProLicenseKey } from "@/lib/polar"
import { findProBlock, getProBlockPayload } from "@/lib/pro-registry"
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

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (!header) return null
  const match = /^Bearer\s+(.+)$/i.exec(header.trim())
  return match?.[1]?.trim() || null
}

export async function GET(
  request: Request,
  context: { params: Promise<{ name: string }> }
) {
  const limit = checkRateLimit({
    namespace: "pro-registry",
    identifier: getClientIp(request),
    limit: 60,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit.retryAfterSeconds)
  }

  const { name } = await context.params
  const slug = name.replace(/\.json$/, "")
  const meta = findProBlock(slug)

  if (!meta || (IS_DEV_MODE && meta.tier === "pro")) {
    return NextResponse.json(
      { error: `Unknown block "${slug}".` },
      { status: 404, headers: PRIVATE_HEADERS }
    )
  }

  if (meta.tier === "pro") {
    // 1. CLI / API access via Polar license key (Authorization: Bearer <key>).
    const bearerToken = extractBearerToken(request)
    if (bearerToken) {
      const validation = await validateProLicenseKey(bearerToken)
      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.reason ?? "Invalid Pro license key." },
          { status: 403, headers: PRIVATE_HEADERS }
        )
      }
    } else {
      // 2. Web app access via Better Auth session cookie.
      const session = await getServerSession()
      if (!session?.user) {
        return NextResponse.json(
          {
            error: "Authentication required. Run `planarui login` or sign in.",
          },
          { status: 401, headers: PRIVATE_HEADERS }
        )
      }
      const allowed = await hasProAccess(session.user.id)
      if (!allowed) {
        return NextResponse.json(
          {
            error:
              "An active Planar UI Pro subscription or lifetime license is required.",
          },
          { status: 403, headers: PRIVATE_HEADERS }
        )
      }
    }
  }

  const payload = await getProBlockPayload(slug)
  if (!payload) {
    return NextResponse.json(
      { error: `Unknown Pro block "${slug}".` },
      { status: 404, headers: PRIVATE_HEADERS }
    )
  }

  return NextResponse.json(payload, { headers: PRIVATE_HEADERS })
}
