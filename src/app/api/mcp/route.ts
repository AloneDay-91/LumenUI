import { NextResponse } from "next/server"

import { getServerSession } from "@/lib/auth"
import {
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_INFO,
  MCP_TOOLS,
  handleMcpMessage,
  type JsonRpcRequest,
} from "@/lib/mcp-server"
import { hasProAccess, validateProLicenseKey } from "@/lib/polar"
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit"
import { SITE_URL } from "@/lib/site"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, Accept, Mcp-Session-Id",
  "Cache-Control": "private, no-store",
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (!header) return null
  const match = /^Bearer\s+(.+)$/i.exec(header.trim())
  return match?.[1]?.trim() || null
}

function authErrorResponse(status: 401 | 403, message: string) {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32001, message },
    },
    { status, headers: CORS_HEADERS }
  )
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET() {
  return NextResponse.json(
    {
      name: MCP_SERVER_INFO.name,
      version: MCP_SERVER_INFO.version,
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: "streamable-http",
      endpoint: `${SITE_URL}/api/mcp`,
      docs: `${SITE_URL}/docs/mcp`,
      auth: {
        required: true,
        tier: "pro",
        scheme: "Bearer",
        header: "Authorization: Bearer <POLAR_LICENSE_KEY>",
        pricing: `${SITE_URL}/pricing`,
        account: `${SITE_URL}/account`,
      },
      tools: MCP_TOOLS.map((tool) => ({
        name: tool.name,
        description: tool.description,
      })),
    },
    { headers: CORS_HEADERS }
  )
}

export async function POST(request: Request) {
  const limit = checkRateLimit({
    namespace: "mcp-api",
    identifier: getClientIp(request),
    limit: 120,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit.retryAfterSeconds)
  }

  // Require an active Pro license key (Bearer token) or an authenticated Pro session.
  const bearerToken = extractBearerToken(request)
  if (bearerToken) {
    const validation = await validateProLicenseKey(bearerToken)
    if (!validation.valid) {
      return authErrorResponse(
        403,
        validation.reason ??
          `Invalid or inactive Pro license key. Manage your key at ${SITE_URL}/account.`
      )
    }
  } else {
    const session = await getServerSession()
    if (!session?.user) {
      return authErrorResponse(
        401,
        `Planar UI MCP requires a Pro license key. Pass "Authorization: Bearer <POLAR_LICENSE_KEY>" (get your key at ${SITE_URL}/account or upgrade at ${SITE_URL}/pricing).`
      )
    }
    const allowed = await hasProAccess(session.user.id)
    if (!allowed) {
      return authErrorResponse(
        403,
        `An active Pro subscription or Lifetime license is required to use the MCP server (${SITE_URL}/pricing).`
      )
    }
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON body" },
      },
      { status: 400, headers: CORS_HEADERS }
    )
  }

  if (Array.isArray(payload)) {
    const responses = payload
      .map((item) => handleMcpMessage(item as JsonRpcRequest))
      .filter((res): res is NonNullable<typeof res> => res !== null)

    if (responses.length === 0) {
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS })
    }
    return NextResponse.json(responses, { headers: CORS_HEADERS })
  }

  const response = handleMcpMessage(payload as JsonRpcRequest)
  if (response === null) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS })
  }
  return NextResponse.json(response, { headers: CORS_HEADERS })
}
