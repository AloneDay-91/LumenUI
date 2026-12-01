import { NextResponse } from "next/server"
import { toNextJsHandler } from "better-auth/next-js"

import { getAuth } from "@/lib/auth"
import { IS_DEV_MODE } from "@/lib/site-mode"

export const dynamic = "force-dynamic"

function devModeResponse() {
  return NextResponse.json(
    { error: "Authentication is disabled in dev mode." },
    { status: 403 }
  )
}

export async function GET(request: Request) {
  if (IS_DEV_MODE) return devModeResponse()
  return toNextJsHandler(getAuth()).GET(request)
}

export async function POST(request: Request) {
  if (IS_DEV_MODE) return devModeResponse()
  return toNextJsHandler(getAuth()).POST(request)
}
