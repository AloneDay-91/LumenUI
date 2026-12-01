"use client"

import * as React from "react"
import Link from "next/link"
import { CookieIcon } from "lucide-react"

import { Button } from "@/components/ui/Button"
import {
  getAnalyticsConsent,
  openCookieBanner,
  setAnalyticsConsent,
  subscribeAnalyticsConsent,
  subscribeOpenCookieBanner,
} from "@/lib/consent"
import { cn } from "@/lib/utils"

const subscribeToNothing = () => () => {}

export function CookieBanner() {
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
  const [manuallyOpened, setManuallyOpened] = React.useState(false)
  const consent = React.useSyncExternalStore(
    subscribeAnalyticsConsent,
    getAnalyticsConsent,
    () => null
  )

  React.useEffect(() => {
    return subscribeOpenCookieBanner(() => setManuallyOpened(true))
  }, [])

  if (!mounted) return null
  if (consent !== null && !manuallyOpened) return null

  const handleChoice = (choice: "granted" | "denied") => {
    setAnalyticsConsent(choice)
    setManuallyOpened(false)
  }

  return (
    <aside
      role="dialog"
      aria-label="Analytics and cookie preferences"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl border border-border bg-card/95 p-4 text-card-foreground shadow-lg backdrop-blur-md sm:inset-x-auto sm:right-4 sm:mx-0"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 text-foreground">
          <CookieIcon className="size-4" aria-hidden />
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-heading text-sm font-medium text-foreground">
            Privacy &amp; analytics
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            We use cookieless Umami analytics on public pages only (never on
            your account). Essential session cookies remain active for sign-in.{" "}
            <Link
              href="/privacy"
              className="text-foreground underline underline-offset-4 hover:opacity-80"
            >
              Privacy policy
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleChoice("denied")}
        >
          Decline
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => handleChoice("granted")}
        >
          Accept analytics
        </Button>
      </div>
    </aside>
  )
}

export function CookiePreferencesButton({
  className,
}: {
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={openCookieBanner}
      className={cn(
        "w-fit cursor-pointer text-left text-foreground transition-colors hover:text-muted-foreground",
        className
      )}
    >
      Cookie preferences
    </button>
  )
}
