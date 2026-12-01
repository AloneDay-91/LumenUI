import { NextResponse } from "next/server"

import { getServerSession } from "@/lib/auth"
import { hasProAccess, rotateProLicenseKey } from "@/lib/polar"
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

function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return true
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host")
  if (!host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (IS_DEV_MODE) {
    return NextResponse.json(
      { error: "Account features are disabled in dev mode." },
      { status: 403, headers: PRIVATE_HEADERS }
    )
  }

  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_HEADERS }
    )
  }

  const session = await getServerSession()
  if (!session?.user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: PRIVATE_HEADERS }
    )
  }

  const limit = checkRateLimit({
    namespace: "license-rotate",
    identifier: `${session.user.id}:${getClientIp(request)}`,
    limit: 5,
    windowMs: 10 * 60_000,
  })
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit.retryAfterSeconds)
  }

  const active = await hasProAccess(session.user.id)
  if (!active) {
    return NextResponse.json(
      { error: "An active Pro license is required." },
      { status: 403, headers: PRIVATE_HEADERS }
    )
  }

  try {
    const result = await rotateProLicenseKey(session.user.id)
    return NextResponse.json(result, { headers: PRIVATE_HEADERS })
  } catch (error) {
    console.error("[license-rotate] Failed to rotate Polar license key:", error)
    return NextResponse.json(
      { error: "Could not rotate license key right now. Please try again later." },
      { status: 500, headers: PRIVATE_HEADERS }
    )
  }
}
