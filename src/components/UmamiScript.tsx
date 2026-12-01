"use client"

import * as React from "react"
import Script from "next/script"

import {
  getAnalyticsConsent,
  subscribeAnalyticsConsent,
} from "@/lib/consent"
import { ANALYTICS_EXCLUDED_PREFIXES } from "@/lib/umami"

/**
 * Subresource Integrity for the Umami tracker script served by the analytics host.
 * Recompute after the host updates script.js:
 * openssl dgst -sha384 -binary FILE | openssl base64 -A
 */
const TRACKER_INTEGRITY =
  "sha384-Ts03XUTV1nsmqXjhMgA3LGXKFnW1NLMAzbKGEaaDFUy7wUETechGFTNIXF7rAuqP"

function filterUmamiPayload(
  _type: string,
  payload: Record<string, unknown>
): Record<string, unknown> | false {
  if (getAnalyticsConsent() !== "granted") {
    return false
  }

  if (!payload || typeof payload.url !== "string") {
    return payload
  }

  const raw = payload.url
  let pathname = raw
  try {
    if (raw.includes("://")) {
      pathname = new URL(raw).pathname
    } else {
      pathname = raw.split("?")[0].split("#")[0]
    }
  } catch {
    pathname = raw.split("?")[0].split("#")[0]
  }

  for (const prefix of ANALYTICS_EXCLUDED_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return false
    }
  }

  payload.url = pathname || "/"
  return payload
}

// Register the callback as soon as the client bundle loads so it is always
// defined before Umami's `afterInteractive` script executes.
if (typeof window !== "undefined") {
  window.__planarUmamiBeforeSend = filterUmamiPayload
}

interface UmamiScriptProps {
  host: string
  websiteId: string
  domain?: string
}

export function UmamiScript({ host, websiteId, domain }: UmamiScriptProps) {
  const consent = React.useSyncExternalStore(
    subscribeAnalyticsConsent,
    getAnalyticsConsent,
    () => null
  )

  React.useEffect(() => {
    window.__planarUmamiBeforeSend = filterUmamiPayload
  }, [])

  if (consent !== "granted") {
    return null
  }

  return (
    <Script
      src={`${host}/script.js`}
      integrity={TRACKER_INTEGRITY}
      crossOrigin="anonymous"
      strategy="afterInteractive"
      data-website-id={websiteId}
      data-domains={domain}
      data-do-not-track="true"
      data-exclude-search="true"
      data-exclude-hash="true"
      data-before-send="__planarUmamiBeforeSend"
    />
  )
}
